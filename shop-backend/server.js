const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8360;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 设置响应头，确保返回 UTF-8 编码的 JSON 数据
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

// 静态文件服务（用于访问上传的图片）
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// 导入管理员路由和前台用户路由
const adminRouter = require('./routes/admin');
const homeRouter = require('./routes/home');

// 注册管理员路由（所有 /admin 开头的请求）
app.use('/admin', adminRouter);

// 注册前台用户路由（所有 /home 开头的请求）
app.use('/home', homeRouter);

// 测试接口
app.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT 1');
    res.json({
      errno: 0,
      errmsg: '',
      data: '接口测试成功，数据库访问正常'
    });
  } catch (error) {
    console.error('数据库连接失败:', error);
    res.status(500).json({
      errno: 1,
      errmsg: '数据库连接失败',
      data: null
    });
  }
});

// 用户相关API
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, username, avatar, create_time FROM user');
    res.json({
      errno: 0,
      errmsg: '',
      data: rows
    });
  } catch (error) {
    console.error('查询用户失败:', error);
    res.status(500).json({
      errno: 1,
      errmsg: '查询用户失败',
      data: null
    });
  }
});

// 商品相关API
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, price, stock, picture, category_id, description, create_time FROM goods');
    res.json({
      errno: 0,
      errmsg: '',
      data: rows
    });
  } catch (error) {
    console.error('查询商品失败:', error);
    res.status(500).json({
      errno: 1,
      errmsg: '查询商品失败',
      data: null
    });
  }
});

// 分类相关API
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, level, pid, sort FROM category ORDER BY sort');
    res.json({
      errno: 0,
      errmsg: '',
      data: rows
    });
  } catch (error) {
    console.error('查询分类失败:', error);
    res.status(500).json({
      errno: 1,
      errmsg: '查询分类失败',
      data: null
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`商城后端服务已启动，运行在 http://localhost:${PORT}`);
  console.log(`管理员接口文档:`);
  console.log(`  - POST   /admin/login              管理员登录`);
  console.log(`  - GET    /admin/admin              获取管理员信息`);
  console.log(`  - POST   /admin/admin/changePassword 修改密码`);
  console.log(`  - POST   /admin/admin/changeAvatar   修改头像`);
  console.log(`  - POST   /admin/upload/picture       上传图片`);
  console.log(`  - GET    /admin/category/list        分类列表`);
  console.log(`  - GET    /admin/category             查询单个分类`);
  console.log(`  - POST   /admin/category/add         新增分类`);
  console.log(`  - POST   /admin/category/save        修改分类`);
  console.log(`  - POST   /admin/category/del         删除分类`);
  console.log(`  - GET    /admin/goods/list           商品列表`);
  console.log(`  - GET    /admin/goods                查询单个商品`);
  console.log(`  - POST   /admin/goods/add            新增商品`);
  console.log(`  - POST   /admin/goods/save           修改商品`);
  console.log(`  - POST   /admin/goods/del            删除商品`);
  console.log(`\n默认管理员账号:`);
  console.log(`  用户名: admin`);
  console.log(`  密码: admin123`);
});
