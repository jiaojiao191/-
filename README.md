# 🛒 全栈商城项目

一个基于 Vue 3 + Node.js + MySQL 的全栈电商平台，包含前台商城系统、后台管理系统和 RESTful API 服务。

## 📁 项目结构

```
├── my-shop/          # 前台商城（Vue 3 + Vite + Vant）
├── shop-system/      # 后台管理系统（Vue 3 + Vite + Element Plus）
├── shop-backend/     # 后端 API 服务（Node.js + Express + MySQL）
└── README.md
```

## 🚀 技术栈

| 项目 | 技术 |
|------|------|
| **前台商城 (my-shop)** | Vue 3 + Vite + Vant 4 + Pinia + Vue Router + Axios |
| **后台管理 (shop-system)** | Vue 3 + Vite + Element Plus + ECharts + TinyMCE + Pinia |
| **后端服务 (shop-backend)** | Node.js + Express + MySQL + JWT + bcryptjs + Multer |

## 📦 各模块说明

### 🏪 前台商城 (my-shop)
面向消费者的移动端商城应用：
- 用户注册/登录（JWT 认证）
- 商品分类浏览
- 商品列表展示（分页、搜索、分类筛选）
- 商品详情查看
- 购物车管理
- 个人中心

**启动：**
```bash
cd my-shop
npm install
npm run dev
```

### 🔧 后台管理 (shop-system)
面向管理员的 PC 端管理系统：
- 管理员登录
- 商品管理（CRUD）
- 分类管理
- 数据统计（ECharts 图表）
- 富文本编辑（TinyMCE）

**启动：**
```bash
cd shop-system
npm install
npm run dev
```

### ⚙️ 后端服务 (shop-backend)
提供 RESTful API 的后端服务：
- 前台用户认证（登录/注册）
- 管理员认证
- 商品管理接口
- 分类管理接口
- 购物车接口
- 图片上传
- JWT Token 鉴权
- bcrypt 密码加密

**启动：**
```bash
cd shop-backend
npm install
npm start
```

> 服务默认运行在 `http://localhost:8360`

## 🔌 API 接口概览

### 前台接口（`/home/*`）
| 接口 | 说明 | 认证 |
|------|------|------|
| `POST /home/login` | 用户登录 | ❌ |
| `POST /home/register` | 用户注册 | ❌ |
| `GET /home/userinfo` | 获取用户信息 | ✅ |
| `GET /home/category/list` | 获取分类列表 | ❌ |
| `GET /home/goods/list` | 商品列表（分页） | ❌ |
| `GET /home/goods` | 商品详情 | ❌ |
| `GET /home/goods/cart` | 购物车列表 | ✅ |

### 管理员接口（`/admin/*`）
| 接口 | 说明 | 认证 |
|------|------|------|
| `POST /admin/login` | 管理员登录 | ❌ |
| `GET /admin/admin` | 获取管理员信息 | ✅ |
| `POST /admin/category/add` | 新增分类 | ✅ |
| `GET /admin/category/list` | 分类列表 | ✅ |
| `POST /admin/goods/add` | 新增商品 | ✅ |
| `GET /admin/goods/list` | 商品列表（分页） | ✅ |
| `POST /admin/upload/picture` | 上传图片 | ✅ |

## 🗄️ 数据库

- **数据库名：** `shop_db`
- **数据表：** `user`（用户）、`admin`（管理员）、`category`（分类）、`goods`（商品）、`cart`（购物车）、`order`（订单）

### 测试账号
| 角色 | 用户名 | 密码 |
|------|--------|------|
| 前台用户 | `testuser` | `123456` |
| 管理员 | `admin` | `admin123` |

## ⚡ 快速开始

### 前置条件
- Node.js >= 16.0.0
- MySQL >= 5.7
- npm >= 8.0.0

### 步骤

**1. 导入数据库**
```bash
mysql -u root -p < shop-backend/data.sql
```

**2. 启动后端服务**
```bash
cd shop-backend
npm install
npm start
```

**3. 启动前台商城**
```bash
cd my-shop
npm install
npm run dev
```

**4. 启动后台管理**
```bash
cd shop-system
npm install
npm run dev
```

## 📝 注意事项
1. 确保 MySQL 服务已启动
2. 数据库密码请根据实际环境修改 `shop-backend/server.js` 中的配置
3. JWT_SECRET 生产环境建议使用环境变量
4. 上传文件存储在 `shop-backend/public/uploads/` 目录
5. 当前为开发版本，生产环境需添加参数验证、日志记录和 HTTPS 支持

## 📄 许可证
ISC
