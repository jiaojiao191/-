# 商城后端 API 服务

## 项目简介
这是一个基于 Node.js + Express + MySQL 的商城后端 API 服务项目，提供用户管理、商品管理、订单管理、购物车、分类管理等核心功能的 RESTful API 接口。

## 技术栈
- **运行时**: Node.js v22.22.2
- **Web 框架**: Express 4.x
- **数据库**: MySQL 8.0 (shop_db)
- **中间件**: CORS, body-parser, JWT, Multer
- **数据库驱动**: mysql2
- **认证**: JWT Token
- **密码加密**: bcryptjs

## 环境要求
- Node.js >= 16.0.0
- MySQL >= 5.7
- npm >= 8.0.0

## 快速开始

### 1. 安装依赖
```bash
cd D:\vue\chapter08\shop-backend
npm install
```

### 2. 配置数据库
确保 MySQL 服务已启动，并执行以下命令导入数据：
```bash
mysql -u root -p123456 -e "source D:/vue/chapter08/shop-backend/data.sql"
```

### 3. 启动服务器
```bash
npm start
```

服务器将在 `http://localhost:8360` 启动

## API 接口文档

### 基础测试接口
- **GET /** - 测试接口和数据库连接状态

---

## 👤 前台用户接口（my-shop）

### 认证说明
除登录、注册、分类、商品列表外，其他接口需要在请求头中携带 JWT Token：
```
Headers: {
  "jwt": "your-token-here"
}
```

### 用户认证

#### 1. 用户登录
- **接口**: `POST /home/login`
- **参数**:
  ```json
  {
    "username": "testuser",
    "password": "123456"
  }
  ```
- **响应**:
  ```json
  {
    "errno": 0,
    "errmsg": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "username": "testuser",
      "avatar": "https://img01.yzcdn.cn/vant/cat.jpeg"
    }
  }
  ```

#### 2. 用户注册
- **接口**: `POST /home/register`
- **参数**:
  ```json
  {
    "username": "newuser",
    "password": "123456"
  }
  ```

#### 3. 获取用户信息
- **接口**: `GET /home/userinfo`
- **Headers**: `jwt: <token>`

### 分类管理

#### 4. 获取分类列表
- **接口**: `GET /home/category/list`
- **响应**: 返回所有分类（无需登录）

### 商品管理

#### 5. 获取商品列表（分页）
- **接口**: `GET /home/goods/list?page=1&pagesize=10&category_id=1&keyword=手机`
- **参数**:
  - `page`: 页码（默认 1）
  - `pagesize`: 每页数量（默认 10）
  - `category_id`: 分类ID（可选）
  - `keyword`: 搜索关键词（可选）

#### 6. 获取商品详情
- **接口**: `GET /home/goods?id=1`

#### 7. 获取商品相册
- **接口**: `GET /home/goods/album?id=1`

### 购物车

#### 8. 获取购物车列表
- **接口**: `GET /home/goods/cart`
- **Headers**: `jwt: <token>`

---

## 🔐 管理员接口（后台管理系统 - shop-system）

### 认证说明
除登录接口外，所有管理员接口都需要在请求头中携带 JWT Token：
```
Headers: {
  "jwt": "your-token-here"
}
```

### 管理员认证

#### 1. 管理员登录
- **接口**: `POST /admin/login`
- **参数**:
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
- **响应**:
  ```json
  {
    "errno": 0,
    "errmsg": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "username": "admin",
      "avatar": "/images/avatar-default.png"
    }
  }
  ```

#### 2. 获取管理员信息
- **接口**: `GET /admin/admin`
- **Headers**: `jwt: <token>`
- **响应**:
  ```json
  {
    "errno": 0,
    "errmsg": "",
    "data": {
      "id": 1,
      "username": "admin",
      "avatar": "/images/avatar-default.png"
    }
  }
  ```

#### 3. 修改密码
- **接口**: `POST /admin/admin/changePassword`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "password": "newpassword123"
  }
  ```

#### 4. 修改头像
- **接口**: `POST /admin/admin/changeAvatar`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "avatar": "/uploads/xxx.jpg"
  }
  ```

#### 5. 上传图片
- **接口**: `POST /admin/upload/picture`
- **Headers**: `jwt: <token>`
- **Content-Type**: `multipart/form-data`
- **参数**:
  - `file`: 图片文件（支持 jpg/png/gif，最大 2MB）
  - `type`: 图片类型（category_picture / goods_picture / admin_avatar）
- **响应**:
  ```json
  {
    "errno": 0,
    "errmsg": "上传成功",
    "data": {
      "url": "http://127.0.0.1:8360/uploads/xxx.jpg",
      "savepath": "/uploads/xxx.jpg",
      "type": "goods_picture"
    }
  }
  ```

### 分类管理

#### 6. 获取分类列表
- **接口**: `GET /admin/category/list`
- **Headers**: `jwt: <token>`
- **响应**: 返回所有分类（包含一级和二级分类）

#### 7. 查询单个分类
- **接口**: `GET /admin/category?id=1`
- **Headers**: `jwt: <token>`

#### 8. 新增分类
- **接口**: `POST /admin/category/add`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "name": "新分类",
    "pid": 0,
    "picture": ""
  }
  ```
  - `pid`: 父级ID，0表示一级分类

#### 9. 修改分类
- **接口**: `POST /admin/category/save`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "id": 1,
    "name": "修改后的名称",
    "pid": 0,
    "picture": "/uploads/xxx.jpg"
  }
  ```

#### 10. 删除分类
- **接口**: `POST /admin/category/del`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "id": 1
  }
  ```

### 商品管理

#### 11. 获取商品列表（分页）
- **接口**: `GET /admin/goods/list?page=1&pagesize=10`
- **Headers**: `jwt: <token>`
- **响应**:
  ```json
  {
    "errno": 0,
    "errmsg": "",
    "data": {
      "list": [...],
      "total": 100,
      "page": 1,
      "pagesize": 10
    }
  }
  ```

#### 12. 查询单个商品
- **接口**: `GET /admin/goods?id=1`
- **Headers**: `jwt: <token>`

#### 13. 新增商品
- **接口**: `POST /admin/goods/add`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "name": "商品名称",
    "price": 99.99,
    "stock": 100,
    "picture": "/uploads/xxx.jpg",
    "category_id": 1,
    "description": "<p>商品描述</p>"
  }
  ```

#### 14. 修改商品
- **接口**: `POST /admin/goods/save`
- **Headers**: `jwt: <token>`
- **参数**: 同新增商品，需包含 `id` 字段

#### 15. 删除商品
- **接口**: `POST /admin/goods/del`
- **Headers**: `jwt: <token>`
- **参数**:
  ```json
  {
    "id": 1
  }
  ```

---

## 响应格式
所有 API 返回统一的 JSON 格式：
```json
{
  "errno": 0,        // 错误码，0表示成功，1表示业务错误，2表示未登录
  "errmsg": "",      // 错误信息，成功时为空字符串或提示信息
  "data": {}         // 响应数据，成功时为实际数据，失败时为null
}
```

## 数据库表结构

### user - 用户表（前台用户）
- id: 用户ID（主键，自增）
- username: 用户名
- password: 密码（加密存储）
- avatar: 头像地址
- create_time: 创建时间

### admin - 管理员表
- id: 管理员ID（主键，自增）
- username: 用户名（唯一）
- password: 密码（bcrypt 加密）
- avatar: 头像地址
- create_time: 创建时间

### category - 商品分类表
- id: 分类ID（主键，自增）
- name: 分类名称
- picture: 分类图片
- level: 级别（1一级，2二级）
- pid: 父级ID
- sort: 排序

### goods - 商品表
- id: 商品ID（主键，自增）
- name: 商品名称
- price: 价格
- stock: 库存
- picture: 主图地址
- category_id: 分类ID
- description: 商品描述（HTML格式）
- create_time: 创建时间

### cart - 购物车表
- id: 购物车ID（主键，自增）
- user_id: 用户ID
- product_id: 商品ID
- quantity: 数量

### order - 订单表
- id: 订单ID（主键，自增）
- order_no: 订单号
- user_id: 用户ID
- total_price: 总价
- status: 状态（0待支付 1已支付 2已发货 3已完成 4已取消）
- create_time: 创建时间

## 测试数据
项目包含以下测试数据：
- 1个测试用户：testuser
- **1个管理员账号：admin / admin123** ⭐
- 7个商品分类（3个一级分类，4个二级分类）
- 3个测试商品：iPhone 15、小米电视、美味薯片
- 1条购物车记录
- 1条订单记录

## 注意事项
1. 确保 MySQL 服务已启动且可访问
2. 数据库密码请根据实际情况修改 server.js 中的 dbConfig 配置
3. **JWT_SECRET 生产环境必须使用环境变量配置**
4. 上传的文件存储在 `public/uploads` 目录
5. 当前为开发版本，生产环境需要添加更严格的参数验证和日志记录

## 安全建议
1. ✅ 密码使用 bcrypt 加密存储
2. ✅ JWT Token 有效期设置为 7 天
3. ✅ 所有敏感操作都需要 Token 验证
4. ⚠️ 生产环境应启用 HTTPS
5. ⚠️ 生产环境应限制上传文件大小和类型
6. ⚠️ 生产环境应添加请求频率限制

## 开发计划
- [x] 管理员登录认证（JWT）
- [x] 分类管理 CRUD
- [x] 商品管理 CRUD
- [x] 图片上传功能
- [ ] 订单管理功能
- [ ] 数据统计接口
- [ ] 添加日志记录
- [ ] 添加参数验证中间件
- [ ] 添加权限控制（角色管理）

## 许可证
ISC
