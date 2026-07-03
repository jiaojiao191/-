const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const pool = require('../db');

const router = express.Router();

// JWT 密钥（生产环境应该使用环境变量）
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // Token 有效期 7 天

// JWT 中间件 - 验证 Token
const authenticateToken = (req, res, next) => {
  const token = req.headers.jwt;
  
  if (!token) {
    return res.json({
      errno: 2,
      errmsg: '请先登录',
      data: null
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.adminId = decoded.id;
    req.adminUsername = decoded.username;
    next();
  } catch (error) {
    return res.json({
      errno: 2,
      errmsg: 'Token 无效或已过期',
      data: null
    });
  }
};

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 限制 2MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('只支持图片文件'));
    }
  }
});

// ==================== 管理员认证接口 ====================

// 管理员登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.json({
        errno: 1,
        errmsg: '用户名和密码不能为空',
        data: null
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, username, password, avatar FROM admin WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '用户名或密码错误',
        data: null
      });
    }

    const admin = rows[0];
    
    // 验证密码
    const isValidPassword = await bcrypt.compare(password, admin.password);
    
    if (!isValidPassword) {
      return res.json({
        errno: 1,
        errmsg: '用户名或密码错误',
        data: null
      });
    }

    // 生成 JWT Token
    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      errno: 0,
      errmsg: '登录成功',
      data: {
        token,
        username: admin.username,
        avatar: admin.avatar
      }
    });
  } catch (error) {
    console.error('管理员登录失败:', error);
    res.json({
      errno: 1,
      errmsg: '登录失败，请稍后重试',
      data: null
    });
  }
});

// 获取管理员信息
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, username, avatar FROM admin WHERE id = ?',
      [req.adminId]
    );

    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '管理员不存在',
        data: null
      });
    }

    res.json({
      errno: 0,
      errmsg: '',
      data: rows[0]
    });
  } catch (error) {
    console.error('获取管理员信息失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取信息失败',
      data: null
    });
  }
});

// 修改管理员密码
router.post('/admin/changePassword', authenticateToken, async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.json({
        errno: 1,
        errmsg: '新密码不能为空',
        data: null
      });
    }

    if (password.length < 6 || password.length > 24) {
      return res.json({
        errno: 1,
        errmsg: '密码长度为6~24个字符',
        data: null
      });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.execute(
      'UPDATE admin SET password = ? WHERE id = ?',
      [hashedPassword, req.adminId]
    );

    res.json({
      errno: 0,
      errmsg: '密码修改成功，请重新登录',
      data: true
    });
  } catch (error) {
    console.error('修改密码失败:', error);
    res.json({
      errno: 1,
      errmsg: '修改密码失败',
      data: null
    });
  }
});

// 修改管理员头像
router.post('/admin/changeAvatar', authenticateToken, async (req, res) => {
  try {
    const { avatar } = req.body;
    
    if (!avatar) {
      return res.json({
        errno: 1,
        errmsg: '头像地址不能为空',
        data: null
      });
    }

    await pool.execute(
      'UPDATE admin SET avatar = ? WHERE id = ?',
      [avatar, req.adminId]
    );

    res.json({
      errno: 0,
      errmsg: '头像修改成功',
      data: true
    });
  } catch (error) {
    console.error('修改头像失败:', error);
    res.json({
      errno: 1,
      errmsg: '修改头像失败',
      data: null
    });
  }
});

// 上传图片
router.post('/upload/picture', authenticateToken, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        errno: 1,
        errmsg: '请选择要上传的文件',
        data: null
      });
    }

    const type = req.body.type || 'common';
    const relativePath = `/uploads/${req.file.filename}`;
    const fullUrl = `http://127.0.0.1:8360${relativePath}`;

    res.json({
      errno: 0,
      errmsg: '上传成功',
      data: {
        url: fullUrl,
        savepath: relativePath,
        type
      }
    });
  } catch (error) {
    console.error('上传失败:', error);
    res.json({
      errno: 1,
      errmsg: error.message || '上传失败',
      data: null
    });
  }
});

// ==================== 分类管理接口 ====================

// 获取分类列表
router.get('/category/list', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, picture, level, pid, sort FROM category ORDER BY sort ASC, id ASC'
    );

    res.json({
      errno: 0,
      errmsg: '',
      data: rows
    });
  } catch (error) {
    console.error('获取分类列表失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取分类列表失败',
      data: null
    });
  }
});

// 查询单个分类
router.get('/category', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;
    
    if (!id) {
      return res.json({
        errno: 1,
        errmsg: '分类ID不能为空',
        data: null
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, picture, level, pid, sort FROM category WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '分类不存在',
        data: null
      });
    }

    res.json({
      errno: 0,
      errmsg: '',
      data: rows[0]
    });
  } catch (error) {
    console.error('查询分类失败:', error);
    res.json({
      errno: 1,
      errmsg: '查询分类失败',
      data: null
    });
  }
});

// 新增分类
router.post('/category/add', authenticateToken, async (req, res) => {
  try {
    const { name, pid, picture } = req.body;
    
    if (!name) {
      return res.json({
        errno: 1,
        errmsg: '分类名称不能为空',
        data: null
      });
    }

    const level = pid === 0 ? 1 : 2;

    // 查询同级分类的最大 sort 值
    const [maxSortRows] = await pool.execute(
      'SELECT MAX(sort) as maxSort FROM category WHERE pid = ?',
      [pid || 0]
    );
    const nextSort = (maxSortRows[0].maxSort || 0) + 1;

    const [result] = await pool.execute(
      'INSERT INTO category (name, picture, level, pid, sort) VALUES (?, ?, ?, ?, ?)',
      [name, picture || '', level, pid || 0, nextSort]
    );

    res.json({
      errno: 0,
      errmsg: '添加成功',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('添加分类失败:', error);
    res.json({
      errno: 1,
      errmsg: '添加分类失败',
      data: null
    });
  }
});

// 修改分类
router.post('/category/save', authenticateToken, async (req, res) => {
  try {
    const { id, name, pid, picture } = req.body;
    
    if (!id || !name) {
      return res.json({
        errno: 1,
        errmsg: '参数不完整',
        data: null
      });
    }

    if (Number(id) === Number(pid)) {
      return res.json({
        errno: 1,
        errmsg: '上级分类不能与当前分类相同',
        data: null
      });
    }

    const [parentRows] = await pool.execute(
      'SELECT id FROM category WHERE id = ?',
      [pid || 0]
    );

    if (pid && parentRows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '上级分类不存在',
        data: null
      });
    }

    const level = pid === 0 ? 1 : 2;

    await pool.execute(
      'UPDATE category SET name = ?, picture = ?, level = ?, pid = ? WHERE id = ?',
      [name, picture || '', level, pid || 0, id]
    );

    res.json({
      errno: 0,
      errmsg: '修改成功',
      data: true
    });
  } catch (error) {
    console.error('修改分类失败:', error);
    res.json({
      errno: 1,
      errmsg: '修改分类失败',
      data: null
    });
  }
});

// 删除分类
router.post('/category/del', authenticateToken, async (req, res) => {
  try {
    const { id } = req.body;
    
    if (!id) {
      return res.json({
        errno: 1,
        errmsg: '分类ID不能为空',
        data: null
      });
    }

    const [childRows] = await pool.execute(
      'SELECT COUNT(*) as count FROM category WHERE pid = ?',
      [id]
    );

    if (childRows[0].count > 0) {
      return res.json({
        errno: 1,
        errmsg: '该分类存在子分类，无法删除',
        data: null
      });
    }

    await pool.execute('DELETE FROM category WHERE id = ?', [id]);

    res.json({
      errno: 0,
      errmsg: '删除成功',
      data: true
    });
  } catch (error) {
    console.error('删除分类失败:', error);
    res.json({
      errno: 1,
      errmsg: '删除分类失败',
      data: null
    });
  }
});

// ==================== 商品管理接口 ====================

// 获取商品列表（分页）
router.get('/goods/list', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pagesize = parseInt(req.query.pagesize) || 10;
    const offset = (page - 1) * pagesize;
    
    // 查询总数
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM goods');
    const total = countRows[0].total;

    // 查询数据
    const sql = `SELECT id, name, price, stock, picture, category_id, description FROM goods ORDER BY id DESC LIMIT ${offset}, ${pagesize}`;
    const [rows] = await pool.execute(sql);

    res.json({
      errno: 0,
      errmsg: '',
      data: {
        list: rows,
        total,
        page: page,
        pagesize: pagesize
      }
    });
  } catch (error) {
    console.error('获取商品列表失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取商品列表失败',
      data: null
    });
  }
});

// 查询单个商品
router.get('/goods', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;
    
    if (!id) {
      return res.json({
        errno: 1,
        errmsg: '商品ID不能为空',
        data: null
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, price, stock, picture, category_id, description FROM goods WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '商品不存在',
        data: null
      });
    }

    res.json({
      errno: 0,
      errmsg: '',
      data: rows[0]
    });
  } catch (error) {
    console.error('查询商品失败:', error);
    res.json({
      errno: 1,
      errmsg: '查询商品失败',
      data: null
    });
  }
});

// 新增商品
router.post('/goods/add', authenticateToken, async (req, res) => {
  try {
    const { name, price, stock, picture, category_id, description } = req.body;
    
    if (!name || price === undefined || !category_id) {
      return res.json({
        errno: 1,
        errmsg: '商品名称、价格和分类不能为空',
        data: null
      });
    }

    const categoryId = parseInt(category_id)
    if (isNaN(categoryId) || categoryId <= 0) {
      return res.json({
        errno: 1,
        errmsg: '所属分类不合法',
        data: null
      });
    }

    const [categoryRows] = await pool.execute(
      'SELECT id FROM category WHERE id = ?',
      [categoryId]
    );

    if (categoryRows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '所属分类不存在',
        data: null
      });
    }

    const [result] = await pool.execute(
      'INSERT INTO goods (name, price, stock, picture, category_id, description) VALUES (?, ?, ?, ?, ?, ?)',
      [name, parseFloat(price), parseInt(stock) || 0, picture || '', categoryId, description || '']
    );

    res.json({
      errno: 0,
      errmsg: '添加成功',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('添加商品失败:', error);
    res.json({
      errno: 1,
      errmsg: '添加商品失败',
      data: null
    });
  }
});

// 修改商品
router.post('/goods/save', authenticateToken, async (req, res) => {
  try {
    const { id, name, price, stock, picture, category_id, description } = req.body;
    
    if (!id || !name || price === undefined || !category_id) {
      return res.json({
        errno: 1,
        errmsg: '参数不完整',
        data: null
      });
    }

    const categoryId = parseInt(category_id)
    if (isNaN(categoryId) || categoryId <= 0) {
      return res.json({
        errno: 1,
        errmsg: '所属分类不合法',
        data: null
      });
    }

    const [categoryRows] = await pool.execute(
      'SELECT id FROM category WHERE id = ?',
      [categoryId]
    );

    if (categoryRows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '所属分类不存在',
        data: null
      });
    }

    const [goodsRows] = await pool.execute(
      'SELECT id FROM goods WHERE id = ?',
      [id]
    );

    if (goodsRows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '商品不存在',
        data: null
      });
    }

    await pool.execute(
      'UPDATE goods SET name = ?, price = ?, stock = ?, picture = ?, category_id = ?, description = ? WHERE id = ?',
      [name, parseFloat(price), parseInt(stock) || 0, picture || '', categoryId, description || '', id]
    );

    res.json({
      errno: 0,
      errmsg: '修改成功',
      data: true
    });
  } catch (error) {
    console.error('修改商品失败:', error);
    res.json({
      errno: 1,
      errmsg: '修改商品失败',
      data: null
    });
  }
});

// 删除商品
router.post('/goods/del', authenticateToken, async (req, res) => {
  try {
    const { id } = req.body;
    
    if (!id) {
      return res.json({
        errno: 1,
        errmsg: '商品ID不能为空',
        data: null
      });
    }

    const [goodsRows] = await pool.execute('SELECT id FROM goods WHERE id = ?', [id]);
    if (goodsRows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '商品不存在',
        data: null
      });
    }

    await pool.execute('DELETE FROM goods WHERE id = ?', [id]);

    res.json({
      errno: 0,
      errmsg: '删除成功',
      data: true
    });
  } catch (error) {
    console.error('删除商品失败:', error);
    res.json({
      errno: 1,
      errmsg: '删除商品失败',
      data: null
    });
  }
});

// ==================== 订单管理接口 ====================

// 获取订单列表（分页）
router.get('/order/list', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pagesize = parseInt(req.query.pagesize) || 10;
    const status = req.query.status !== undefined ? parseInt(req.query.status) : null;
    const offset = (page - 1) * pagesize;
    
    let countSql = 'SELECT COUNT(*) as total FROM `order` WHERE 1=1';
    let listSql = 'SELECT * FROM `order` WHERE 1=1';
    let params = [];

    if (status !== null && !isNaN(status)) {
      countSql += ' AND status = ?';
      listSql += ' AND status = ?';
      params.push(status);
    }

    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    listSql += ` ORDER BY id DESC LIMIT ${offset}, ${pagesize}`;
    const [rows] = await pool.execute(listSql, params);

    // 查询每个订单的商品
    for (let order of rows) {
      const [goods] = await pool.execute(
        'SELECT id, goods_id, goods_name, goods_picture, price, quantity FROM order_goods WHERE order_id = ?',
        [order.id]
      );
      order.goods_list = goods;
    }

    res.json({
      errno: 0,
      errmsg: '',
      data: {
        list: rows,
        total,
        page,
        pagesize
      }
    });
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取订单列表失败',
      data: null
    });
  }
});

// 查询单个订单
router.get('/order', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;
    
    if (!id) {
      return res.json({
        errno: 1,
        errmsg: '订单ID不能为空',
        data: null
      });
    }

    const [rows] = await pool.execute('SELECT * FROM `order` WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '订单不存在',
        data: null
      });
    }

    const [goods] = await pool.execute(
      'SELECT id, goods_id, goods_name, goods_picture, price, quantity FROM order_goods WHERE order_id = ?',
      [id]
    );

    // 查询状态历史（如果表不存在则给出空数组）
    let history = [];
    try {
      const [historyRows] = await pool.execute(
        'SELECT status, note, operator, source, create_time as time FROM order_status_history WHERE order_id = ? ORDER BY id ASC',
        [id]
      );
      history = historyRows;
    } catch (err) {
      console.warn('查询订单状态历史失败（表可能不存在）:', err.message);
      history = [];
    }

    res.json({
      errno: 0,
      errmsg: '',
      data: { ...rows[0], goods_list: goods, status_history: history }
    });
  } catch (error) {
    console.error('查询订单失败:', error);
    res.json({
      errno: 1,
      errmsg: '查询订单失败',
      data: null
    });
  }
});

// 修改订单状态
router.post('/order/status', authenticateToken, async (req, res) => {
  try {
    const { id, status } = req.body;

    if (!id || status === undefined) {
      return res.json({
        errno: 1,
        errmsg: '参数不完整',
        data: null
      });
    }

    const validStatus = [0, 1, 2, 3, 4];
    if (!validStatus.includes(parseInt(status))) {
      return res.json({
        errno: 1,
        errmsg: '无效的订单状态',
        data: null
      });
    }

    await pool.execute('UPDATE `order` SET status = ? WHERE id = ?', [parseInt(status), id]);

    // 记录状态变更历史
    try {
      await pool.execute(
        'INSERT INTO order_status_history (order_id, status, note, operator, source) VALUES (?, ?, ?, ?, ?)',
        [id, parseInt(status), `后台管理员 ${req.adminUsername} 修改状态为 ${parseInt(status)}`, req.adminUsername || '', 'admin']
      );
    } catch (err) {
      console.error('记录订单状态历史失败:', err);
    }

    res.json({
      errno: 0,
      errmsg: '更新成功',
      data: true
    });
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.json({
      errno: 1,
      errmsg: '更新订单状态失败',
      data: null
    });
  }
});

// ==================== 首页仪表盘统计接口 ====================

// 获取首页统计数据
router.get('/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    // 商品总数
    const [goodsRows] = await pool.execute('SELECT COUNT(*) as total FROM goods');
    const goodsTotal = goodsRows[0].total;

    // 分类总数
    const [categoryRows] = await pool.execute('SELECT COUNT(*) as total FROM category');
    const categoryTotal = categoryRows[0].total;

    // 订单总数
    const [orderRows] = await pool.execute('SELECT COUNT(*) as total FROM `order`');
    const orderTotal = orderRows[0].total;

    // 月销售额统计（当年1-12月）
    const [monthlySales] = await pool.execute(
      `SELECT 
        DATE_FORMAT(create_time, '%Y-%m') as month,
        SUM(total_price) as total_sales
      FROM \`order\` 
      WHERE status >= 1 AND YEAR(create_time) = YEAR(CURDATE())
      GROUP BY DATE_FORMAT(create_time, '%Y-%m')
      ORDER BY month`
    );

    // 月订单数量统计（当年1-12月）
    const [monthlyOrders] = await pool.execute(
      `SELECT 
        DATE_FORMAT(create_time, '%Y-%m') as month,
        COUNT(*) as order_count
      FROM \`order\` 
      WHERE YEAR(create_time) = YEAR(CURDATE())
      GROUP BY DATE_FORMAT(create_time, '%Y-%m')
      ORDER BY month`
    );

    // 初始化12个月份的数据（补全没有数据的月份）
    const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    const currentYear = new Date().getFullYear();
    
    const salesData = months.map(m => {
      const key = `${currentYear}-${m}`;
      const found = monthlySales.find(item => item.month === key);
      return found ? parseFloat(found.total_sales) : 0;
    });

    const orderCountData = months.map(m => {
      const key = `${currentYear}-${m}`;
      const found = monthlyOrders.find(item => item.month === key);
      return found ? parseInt(found.order_count) : 0;
    });

    // 待处理订单数量（状态为0的待支付订单）
    const [pendingRows] = await pool.execute(
      "SELECT COUNT(*) as total FROM `order` WHERE status = 0"
    );

    res.json({
      errno: 0,
      errmsg: '',
      data: {
        goodsTotal,
        categoryTotal,
        orderTotal,
        pendingOrderCount: pendingRows[0].total,
        currentYear,
        salesData,
        orderCountData
      }
    });
  } catch (error) {
    console.error('获取首页统计数据失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取统计数据失败',
      data: null
    });
  }
});

module.exports = router;
