const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const pool = require('../db');

const router = express.Router();

// JWT 密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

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
    req.userId = decoded.id;
    req.username = decoded.username;
    next();
  } catch (error) {
    return res.json({
      errno: 2,
      errmsg: 'Token 无效或已过期',
      data: null
    });
  }
};

// MD5 加密函数（用于密码加密，与 data.sql 中的测试数据保持一致）
function md5(str) {
  return crypto.createHash('md5').update(str).digest('hex');
}

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../public/uploads/avatars');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `avatar_${uuidv4()}${path.extname(file.originalname)}`;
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

// ==================== 用户认证接口 ====================

// 用户登录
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

    // MD5 加密密码（与数据库中的密码格式一致）
    const encryptedPassword = md5(password);

    const [rows] = await pool.execute(
      'SELECT id, username, avatar FROM user WHERE username = ? AND password = ?',
      [username, encryptedPassword]
    );

    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '用户名或密码错误',
        data: null
      });
    }

    const user = rows[0];

    // 生成 JWT Token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      errno: 0,
      errmsg: '登录成功',
      data: {
        token,
        username: user.username,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('用户登录失败:', error);
    res.json({
      errno: 1,
      errmsg: '登录失败，请稍后重试',
      data: null
    });
  }
});

// 用户注册
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.json({
        errno: 1,
        errmsg: '用户名和密码不能为空',
        data: null
      });
    }

    if (username.length < 3 || username.length > 20) {
      return res.json({
        errno: 1,
        errmsg: '用户名长度为3~20个字符',
        data: null
      });
    }

    if (password.length < 6 || password.length > 20) {
      return res.json({
        errno: 1,
        errmsg: '密码长度为6~20个字符',
        data: null
      });
    }

    // 检查用户名是否已存在
    const [existingUsers] = await pool.execute(
      'SELECT id FROM user WHERE username = ?',
      [username]
    );

    if (existingUsers.length > 0) {
      return res.json({
        errno: 1,
        errmsg: '用户名已存在',
        data: null
      });
    }

    // MD5 加密密码
    const encryptedPassword = md5(password);

    // 插入新用户
    const [result] = await pool.execute(
      'INSERT INTO user (username, password) VALUES (?, ?)',
      [username, encryptedPassword]
    );

    // 生成JWT Token
    const token = jwt.sign(
      { id: result.insertId, username: username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      errno: 0,
      errmsg: '注册成功',
      data: {
        token,
        id: result.insertId,
        username
      }
    });
  } catch (error) {
    console.error('用户注册失败:', error);
    res.json({
      errno: 1,
      errmsg: '注册失败，请稍后重试',
      data: null
    });
  }
});

// 获取用户信息
router.get('/userinfo', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, username, avatar FROM user WHERE id = ?',
      [req.userId]
    );

    if (rows.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '用户不存在',
        data: null
      });
    }

    res.json({
      errno: 0,
      errmsg: '',
      data: rows[0]
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取信息失败',
      data: null
    });
  }
});

// ==================== 分类接口 ====================

// 获取分类列表
router.get('/category/list', async (req, res) => {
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

// ==================== 商品接口 ====================

// 获取商品列表（游标分页）
router.get('/goods/list', async (req, res) => {
  try {
    const lastId = parseInt(req.query.last_id) || 0;
    const pagesize = parseInt(req.query.pagesize) || 10;
    const categoryId = req.query.category_id ? parseInt(req.query.category_id) : null;
    const keyword = req.query.keyword ? req.query.keyword.trim() : '';
    
    let sql = 'SELECT id, name, price, stock as st, picture, category_id FROM goods WHERE 1=1';
    let params = [];

    if (categoryId && !isNaN(categoryId)) {
      sql += ' AND category_id = ?';
      params.push(parseInt(categoryId));
    }

    // 关键词搜索
    if (keyword) {
      sql += ' AND name LIKE ?';
      params.push(`%${keyword}%`);
    }

    // 游标分页：查询 ID 大于 last_id 的商品
    if (lastId > 0) {
      sql += ' AND id > ?';
      params.push(lastId);
    }

    // 限制返回数量
    sql += ` ORDER BY id ASC LIMIT ${pagesize}`;

    const [rows] = await pool.execute(sql, params);

    res.json({
      errno: 0,
      errmsg: '',
      data: rows  // 直接返回数组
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

// 获取商品详情
router.get('/goods/detail', async (req, res) => {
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
    console.error('获取商品详情失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取商品详情失败',
      data: null
    });
  }
});


// 获取商品相册
router.get('/goods/album', async (req, res) => {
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
      'SELECT id, image, sort FROM goods_album WHERE goods_id = ? ORDER BY sort ASC',
      [id]
    );

    res.json({
      errno: 0,
      errmsg: '',
      data: rows
    });
  } catch (error) {
    console.error('获取商品相册失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取商品相册失败',
      data: null
    });
  }
});

// ==================== 购物车接口 ====================

// 获取购物车列表
router.get('/goods/cart', authenticateToken, async (req, res) => {
  try {
    const { ids } = req.query;

    let sql = `SELECT c.id, c.goods_id as id, c.quantity as num, g.name, g.price, g.picture, g.stock 
               FROM cart c 
               LEFT JOIN goods g ON c.goods_id = g.id 
               WHERE c.user_id = ?`;
    let params = [req.userId];

    // 如果传入了 ids 参数，按指定商品ID筛选
    if (ids) {
      const idArr = ids.split(',').map(Number).filter(Boolean);
      if (idArr.length > 0) {
        sql += ` AND c.goods_id IN (${idArr.map(() => '?').join(',')})`;
        params.push(...idArr);
      }
    }

    const [rows] = await pool.execute(sql, params);

    res.json({
      errno: 0,
      errmsg: '',
      data: rows
    });
  } catch (error) {
    console.error('获取购物车失败:', error);
    res.json({
      errno: 1,
      errmsg: '获取购物车失败',
      data: null
    });
  }
});

// 添加购物车
router.post('/goods/cart/add', authenticateToken, async (req, res) => {
  try {
    const { goods_id, quantity } = req.body;
    
    if (!goods_id) {
      return res.json({
        errno: 1,
        errmsg: '商品ID不能为空',
        data: null
      });
    }

    const qty = parseInt(quantity) || 1;

    // 检查是否已存在
    const [existing] = await pool.execute(
      'SELECT id, quantity FROM cart WHERE user_id = ? AND goods_id = ?',
      [req.userId, goods_id]
    );

    if (existing.length > 0) {
      // 更新数量
      await pool.execute(
        'UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND goods_id = ?',
        [qty, req.userId, goods_id]
      );
      return res.json({
        errno: 0,
        errmsg: '添加成功',
        data: { id: existing[0].id, quantity: existing[0].quantity + qty }
      });
    }

    // 新增
    const [result] = await pool.execute(
      'INSERT INTO cart (user_id, goods_id, quantity) VALUES (?, ?, ?)',
      [req.userId, goods_id, qty]
    );

    res.json({
      errno: 0,
      errmsg: '添加成功',
      data: { id: result.insertId, quantity: qty }
    });
  } catch (error) {
    console.error('添加购物车失败:', error);
    res.json({
      errno: 1,
      errmsg: '添加购物车失败',
      data: null
    });
  }
});

// 更新购物车商品数量
router.post('/goods/cart/update', authenticateToken, async (req, res) => {
  try {
    const { goods_id, quantity } = req.body;

    if (!goods_id || quantity === undefined) {
      return res.json({
        errno: 1,
        errmsg: '参数不完整',
        data: null
      });
    }

    await pool.execute(
      'UPDATE cart SET quantity = ? WHERE user_id = ? AND goods_id = ?',
      [parseInt(quantity), req.userId, goods_id]
    );

    res.json({
      errno: 0,
      errmsg: '更新成功',
      data: true
    });
  } catch (error) {
    console.error('更新购物车失败:', error);
    res.json({
      errno: 1,
      errmsg: '更新购物车失败',
      data: null
    });
  }
});

// 删除购物车商品
router.post('/goods/cart/del', authenticateToken, async (req, res) => {
  try {
    const { goods_id } = req.body;

    if (!goods_id) {
      return res.json({
        errno: 1,
        errmsg: '商品ID不能为空',
        data: null
      });
    }

    await pool.execute(
      'DELETE FROM cart WHERE user_id = ? AND goods_id = ?',
      [req.userId, goods_id]
    );

    res.json({
      errno: 0,
      errmsg: '删除成功',
      data: true
    });
  } catch (error) {
    console.error('删除购物车失败:', error);
    res.json({
      errno: 1,
      errmsg: '删除购物车失败',
      data: null
    });
  }
});

// ==================== 订单接口 ====================

// 创建订单
router.post('/order/create', authenticateToken, async (req, res) => {
  try {
    const { items, address, phone, consignee, remark } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '订单商品不能为空',
        data: null
      });
    }

    // 生成订单号
    const orderNo = 'NO' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
    
    // 计算总价
    let totalPrice = 0;
    for (const item of items) {
      totalPrice += (item.price || 0) * (item.num || 1);
    }

    // 插入订单
    const [orderResult] = await pool.execute(
      'INSERT INTO `order` (order_no, user_id, total_price, status, address, phone, consignee, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [orderNo, req.userId, totalPrice, 1, address || '', phone || '', consignee || '', remark || '']
    );

    const orderId = orderResult.insertId;

    // 插入订单商品
    for (const item of items) {
      await pool.execute(
        'INSERT INTO order_goods (order_id, goods_id, goods_name, goods_picture, price, quantity) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.id, item.name || '', item.picture || '', item.price || 0, item.num || 1]
      );
    }

    // 从购物车删除已购买的商品
    for (const item of items) {
      await pool.execute(
        'DELETE FROM cart WHERE user_id = ? AND goods_id = ?',
        [req.userId, item.id]
      );
    }

    // 插入订单创建的状态历史（来源：user）
    try {
      await pool.execute(
        'INSERT INTO order_status_history (order_id, status, note, operator, source) VALUES (?, ?, ?, ?, ?)',
        [orderId, 1, '用户下单，待支付', req.username || '', 'user']
      );
    } catch (err) {
      console.error('记录订单状态历史失败:', err);
    }

    res.json({
      errno: 0,
      errmsg: '下单成功',
      data: {
        id: orderId,
        orderNo,
        totalPrice
      }
    });
  } catch (error) {
    console.error('创建订单失败:', error);
    res.json({
      errno: 1,
      errmsg: '创建订单失败',
      data: null
    });
  }
});

// 获取用户订单列表
router.get('/order/list', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pagesize = parseInt(req.query.pagesize) || 20;
    const status = req.query.status !== undefined ? parseInt(req.query.status) : null;
    const offset = (page - 1) * pagesize;

    let countSql = 'SELECT COUNT(*) as total FROM `order` WHERE user_id = ?';
    let listSql = 'SELECT * FROM `order` WHERE user_id = ?';
    let params = [req.userId];

    if (status !== null && !isNaN(status)) {
      countSql += ' AND status = ?';
      listSql += ' AND status = ?';
      params.push(status);
    }

    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    listSql += ' ORDER BY id DESC LIMIT ' + offset + ', ' + pagesize;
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

// 删除订单
router.post('/order/delete', authenticateToken, async (req, res) => {
  try {
    const { orderNo } = req.body;

    if (!orderNo) {
      return res.json({
        errno: 1,
        errmsg: '订单号不能为空',
        data: null
      });
    }

    // 先查询订单是否属于当前用户
    const [orders] = await pool.execute(
      'SELECT id FROM `order` WHERE order_no = ? AND user_id = ?',
      [orderNo, req.userId]
    );

    if (orders.length === 0) {
      return res.json({
        errno: 1,
        errmsg: '订单不存在或无权操作',
        data: null
      });
    }

    const orderId = orders[0].id;

    // 删除订单商品关联
    await pool.execute('DELETE FROM order_goods WHERE order_id = ?', [orderId]);

    // 删除订单
    await pool.execute('DELETE FROM `order` WHERE id = ?', [orderId]);

    res.json({
      errno: 0,
      errmsg: '删除成功',
      data: true
    });
  } catch (error) {
    console.error('删除订单失败:', error);
    res.json({
      errno: 1,
      errmsg: '删除订单失败',
      data: null
    });
  }
});

// 用户修改订单状态（例如：确认收货、已支付等）
router.post('/order/status', authenticateToken, async (req, res) => {
  try {
    const { id, status, note } = req.body;

    if (!id || status === undefined) {
      return res.json({ errno: 1, errmsg: '参数不完整', data: null });
    }

    const validStatus = [0, 1, 2, 3, 4];
    if (!validStatus.includes(parseInt(status))) {
      return res.json({ errno: 1, errmsg: '无效的订单状态', data: null });
    }

    // 检查订单是否属于当前用户
    const [orders] = await pool.execute('SELECT id FROM `order` WHERE id = ? AND user_id = ?', [id, req.userId]);
    if (orders.length === 0) {
      return res.json({ errno: 1, errmsg: '订单不存在或无权修改', data: null });
    }

    // 更新主订单状态
    await pool.execute('UPDATE `order` SET status = ? WHERE id = ?', [parseInt(status), id]);

    // 记录状态变更历史（来源 user）
    try {
      await pool.execute(
        'INSERT INTO order_status_history (order_id, status, note, operator, source) VALUES (?, ?, ?, ?, ?)',
        [id, parseInt(status), note || `用户 ${req.username || req.userId} 更新状态为 ${parseInt(status)}`, req.username || '', 'user']
      );
    } catch (err) {
      console.error('记录订单状态历史失败:', err);
    }

    res.json({ errno: 0, errmsg: '更新成功', data: true });
  } catch (error) {
    console.error('用户更新订单状态失败:', error);
    res.json({ errno: 1, errmsg: '更新失败', data: null });
  }
});

// 获取待收货订单数量（status=2 已发货）
router.get('/order/pending_receipt_count', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT COUNT(*) as count FROM `order` WHERE user_id = ? AND status = 2",
      [req.userId]
    );
    res.json({
      errno: 0,
      errmsg: '',
      data: { count: rows[0].count }
    });
  } catch (error) {
    console.error('查询待收货数量失败:', error);
    res.json({
      errno: 1,
      errmsg: '查询失败',
      data: { count: 0 }
    });
  }
});

// 上传/修改用户头像（含 multer 错误处理）
const uploadAvatar = (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.json({ errno: 1, errmsg: '图片大小不能超过 2MB', data: null });
        }
        return res.json({ errno: 1, errmsg: err.message, data: null });
      }
      return res.json({ errno: 1, errmsg: err.message || '图片上传失败', data: null });
    }
    next();
  });
};

router.post('/user/avatar', authenticateToken, uploadAvatar, async (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        errno: 1,
        errmsg: '请选择要上传的头像图片',
        data: null
      });
    }

    // 返回完整 URL，包含协议和主机，方便前端直接访问上传的图片
    const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/avatars/${req.file.filename}`;

    // 更新数据库中的头像地址
    await pool.execute(
      'UPDATE user SET avatar = ? WHERE id = ?',
      [avatarUrl, req.userId]
    );

    res.json({
      errno: 0,
      errmsg: '头像更新成功',
      data: {
        avatar: avatarUrl
      }
    });
  } catch (error) {
    console.error('上传头像失败:', error);
    res.json({
      errno: 1,
      errmsg: '头像上传失败，请稍后重试',
      data: null
    });
  }
});

module.exports = router;
