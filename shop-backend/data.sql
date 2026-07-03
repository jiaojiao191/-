/*
 * 微商城系统 - 完整数据库初始化脚本
 * 适用于 MySQL 5.7 / 8.0
 * 包含前台(my-shop)和后台(shop-system)所需的所有表结构及测试数据
 */

-- 1. 创建数据库 (如果不存在)
-- 注意：执行此脚本会删除并重建 shop_db 数据库，请提前备份数据
DROP DATABASE IF EXISTS shop_db;
CREATE DATABASE shop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shop_db;

-- 设置字符集
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- ==================== 表结构定义 ====================

-- 2. 创建用户表 (前台用户 - my-shop 使用)
CREATE TABLE `user` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '用户名',
  `password` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '密码(MD5加密)',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像地址',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='前台用户表';

-- 3. 创建管理员表 (后台管理员 - shop-system 使用)
CREATE TABLE `admin` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '用户名',
  `password` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '密码(bcrypt加密)',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像地址',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台管理员表';

-- 4. 创建商品分类表 (两个项目共用)
CREATE TABLE `category` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '分类名称',
  `picture` VARCHAR(255) DEFAULT NULL COMMENT '分类图片',
  `level` TINYINT DEFAULT '1' COMMENT '级别: 1一级 2二级',
  `pid` INT DEFAULT '0' COMMENT '父级ID',
  `sort` INT DEFAULT '0' COMMENT '排序',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

-- 5. 创建商品表 (两个项目共用)
CREATE TABLE `goods` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '商品名称',
  `price` DECIMAL(10,2) DEFAULT '0.00' COMMENT '价格',
  `stock` INT DEFAULT '0' COMMENT '库存',
  `picture` VARCHAR(255) DEFAULT NULL COMMENT '主图',
  `category_id` INT DEFAULT '0' COMMENT '分类ID',
  `description` TEXT COMMENT '商品描述(HTML格式)',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- 6. 创建商品相册表 (my-shop 使用)
CREATE TABLE `goods_album` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `goods_id` INT NOT NULL COMMENT '商品ID',
  `image` VARCHAR(255) NOT NULL COMMENT '图片地址',
  `sort` INT DEFAULT '0' COMMENT '排序',
  PRIMARY KEY (`id`),
  KEY `goods_id` (`goods_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品相册表';

-- 7. 创建购物车表 (my-shop 使用)
CREATE TABLE `cart` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL COMMENT '用户ID',
  `goods_id` INT NOT NULL COMMENT '商品ID',
  `quantity` INT DEFAULT '1' COMMENT '数量',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uid_gid` (`user_id`,`goods_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='购物车表';

-- 8. 创建订单表 (my-shop 使用)
CREATE TABLE `order` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '订单号',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `total_price` DECIMAL(10,2) DEFAULT '0.00' COMMENT '总价',
  `status` TINYINT DEFAULT '0' COMMENT '状态: 0待支付 1已支付 2已发货 3已完成 4已取消',
  `address` VARCHAR(255) DEFAULT NULL COMMENT '收货地址',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
  `consignee` VARCHAR(50) DEFAULT NULL COMMENT '收货人',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 9. 创建订单商品关联表 (my-shop 使用)
CREATE TABLE `order_goods` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL COMMENT '订单ID',
  `goods_id` INT NOT NULL COMMENT '商品ID',
  `goods_name` VARCHAR(100) NOT NULL COMMENT '商品名称',
  `goods_picture` VARCHAR(255) DEFAULT NULL COMMENT '商品图片',
  `price` DECIMAL(10,2) NOT NULL COMMENT '单价',
  `quantity` INT NOT NULL COMMENT '数量',
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单商品关联表';

-- 9.1 创建订单状态历史表（记录每次状态变更）
CREATE TABLE `order_status_history` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL COMMENT '订单ID',
  `status` TINYINT NOT NULL COMMENT '状态值',
  `note` VARCHAR(255) DEFAULT NULL COMMENT '说明',
  `operator` VARCHAR(50) DEFAULT NULL COMMENT '操作人',
  `source` VARCHAR(50) DEFAULT NULL COMMENT '来源：user/admin/system',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单状态变更历史表';

-- ==================== 测试数据插入 ====================

-- 10. 插入前台测试用户 (密码: 123456, MD5加密后: e10adc3949ba59abbe56e057f20f883e)
INSERT INTO `user` (`username`, `password`, `avatar`) VALUES 
('testuser', 'e10adc3949ba59abbe56e057f20f883e', 'https://img01.yzcdn.cn/vant/cat.jpeg'),
('user001', 'e10adc3949ba59abbe56e057f20f883e', 'https://img01.yzcdn.cn/vant/user-avatar.png'),
('user002', 'e10adc3949ba59abbe56e057f20f883e', 'https://img01.yzcdn.cn/vant/user-avatar.png'),
('demo1', 'e10adc3949ba59abbe56e057f20f883e', 'https://img01.yzcdn.cn/vant/user-avatar.png');

-- 11. 插入后台管理员账号 (密码: admin123, bcrypt加密)
-- 注意：实际使用时应该通过 bcrypt.hashSync('admin123', 10) 生成
INSERT INTO `admin` (`username`, `password`, `avatar`) VALUES 
('admin', '$2b$10$QshZ4ToE5fumk7ZyRNXBBu3JJk4LZ8mGt0nYmSbHcShNFOwxlMAUC', '/images/avatar-default.png');

-- 12. 插入商品分类数据
-- 一级分类（使用本地图片）
INSERT INTO `category` (`name`, `picture`, `level`, `pid`, `sort`) VALUES 
('早餐', '/images/top1.jpg', 1, 0, 1),
('家用电器', '/images/top2.jpg', 1, 0, 2),
('食品饮料', '/images/top3.jpg', 1, 0, 3),
('服装配饰', '/images/top4.jpg', 1, 0, 4),
('图书音像', '/images/top5.jpg', 1, 0, 5);

-- 二级分类
INSERT INTO `category` (`name`, `picture`, `level`, `pid`, `sort`) VALUES 
('手机', '/images/phone.png', 2, 2, 1),
('平板', '/images/pad.png', 2, 2, 2),
('智能手表', '/images/watch.png', 2, 2, 3),
('电视', '/images/tv.png', 2, 2, 4),
('冰箱', '/images/refrigerator.png', 2, 2, 5),
('空调', '/images/air-conditioner.png', 2, 2, 6),
('零食', '/images/snacks.png', 2, 3, 1),
('饮料', '/images/drinks.png', 2, 3, 2),
('男装', '/images/men-clothing.png', 2, 4, 1),
('女装', '/images/women-clothing.png', 2, 4, 2),
('小说', '/images/fiction.png', 2, 5, 1),
('教材', '/images/textbook.png', 2, 5, 2);

-- 13. 插入商品数据（修正 category_id）
INSERT INTO `goods` (`name`, `price`, `stock`, `picture`, `category_id`, `description`) VALUES 
('iPhone 15 Pro', 7999.00, 100, 'https://img01.yzcdn.cn/vant/ipone.jpeg', 6, '<p>Apple iPhone 15 Pro，搭载 A17 Pro 芯片，钛金属设计</p><p>主要特性：</p><ul><li>6.1英寸超视网膜XDR显示屏</li><li>A17 Pro芯片</li><li>Pro级摄像头系统</li></ul>'),
('小米电视 EA65', 2999.00, 50, 'https://img01.yzcdn.cn/vant/tv.jpeg', 9, '<p>小米电视EA65 2024款，4K超高清全面屏</p><p>主要特性：</p><ul><li>65英寸4K屏幕</li><li>远场语音控制</li><li>金属全面屏</li></ul>'),
('美味薯片大礼包', 29.90, 500, 'https://img01.yzcdn.cn/vant/chips.jpeg', 12, '<p>多种口味薯片组合装，休闲零食首选</p><p>包含口味：</p><ul><li>原味</li><li>番茄味</li><li>烧烤味</li><li>黄瓜味</li></ul>'),
('华为 MatePad Pro', 3299.00, 80, 'https://img01.yzcdn.cn/vant/pad.jpeg', 7, '<p>华为MatePad Pro 11英寸平板电脑</p><p>主要特性：</p><ul><li>11英寸OLED屏幕</li><li>骁龙888处理器</li><li>支持M-Pencil手写笔</li></ul>'),
('格力空调 KFR-35GW', 3599.00, 30, 'https://img01.yzcdn.cn/vant/air-conditioner.jpeg', 11, '<p>格力1.5匹变频冷暖挂机空调</p><p>主要特性：</p><ul><li>新一级能效</li><li>智能除湿</li><li>静音运行</li></ul>'),
('可口可乐 330ml*24罐', 59.90, 1000, 'https://img01.yzcdn.cn/vant/coke.jpeg', 13, '<p>可口可乐经典口味，整箱装更优惠</p><p>规格：330ml × 24罐</p>'),
('男士休闲衬衫', 199.00, 200, 'https://img01.yzcdn.cn/vant/shirt.jpeg', 14, '<p>纯棉免烫商务休闲衬衫</p><p>特点：</p><ul><li>100%纯棉面料</li><li>免烫工艺</li><li>修身版型</li></ul>'),
('女士连衣裙', 299.00, 150, 'https://img01.yzcdn.cn/vant/dress.jpeg', 15, '<p>春夏新款气质连衣裙</p><p>特点：</p><ul><li>雪纺面料</li><li>收腰设计</li><li>多色可选</li></ul>'),
('Python编程从入门到实践', 89.00, 300, 'https://img01.yzcdn.cn/vant/book.jpeg', 16, '<p>Python编程经典教程，适合初学者</p><p>内容简介：</p><ul><li>基础语法</li><li>项目实战</li><li>数据分析</li></ul>'),
('Apple Watch Series 9', 2999.00, 60, '/images/watch.png', 8, '<p>Apple Watch Series 9 智能手表</p><p>主要特性：</p><ul><li>S9 SiP芯片</li><li>全天候视网膜显示屏</li><li>健康监测功能</li></ul>');

-- 14. 插入商品相册数据
INSERT INTO `goods_album` (`goods_id`, `image`, `sort`) VALUES 
(1, 'https://img01.yzcdn.cn/vant/ipone1.jpeg', 1),
(1, 'https://img01.yzcdn.cn/vant/ipone2.jpeg', 2),
(1, 'https://img01.yzcdn.cn/vant/ipone3.jpeg', 3),
(2, 'https://img01.yzcdn.cn/vant/tv1.jpeg', 1),
(2, 'https://img01.yzcdn.cn/vant/tv2.jpeg', 2),
(3, 'https://img01.yzcdn.cn/vant/chips1.jpeg', 1),
(3, 'https://img01.yzcdn.cn/vant/chips2.jpeg', 2),
(4, 'https://img01.yzcdn.cn/vant/pad1.jpeg', 1),
(5, 'https://img01.yzcdn.cn/vant/ac1.jpeg', 1),
(5, 'https://img01.yzcdn.cn/vant/ac2.jpeg', 2);

-- 15. 插入购物车数据
INSERT INTO `cart` (`user_id`, `goods_id`, `quantity`) VALUES 
(1, 1, 2),  -- 用户1 购买了 2个 iPhone 15 Pro
(1, 3, 5),  -- 用户1 购买了 5个 薯片
(2, 4, 1),  -- 用户2 购买了 1个 华为平板
(2, 7, 3);  -- 用户2 购买了 3件 男士衬衫

-- 16. 插入订单数据
INSERT INTO `order` (`order_no`, `user_id`, `total_price`, `status`, `address`, `phone`, `consignee`, `remark`) VALUES 
('NO20260603001', 1, 16057.90, 1, '北京市朝阳区xxx街道xxx号', '13800138000', '张三', '请尽快发货'),
('NO20260603002', 1, 149.50, 3, '北京市朝阳区xxx街道xxx号', '13800138000', '张三', ''),
('NO20260603003', 2, 3896.00, 0, '上海市浦东新区xxx路xxx号', '13900139000', '李四', '工作日配送'),
('NO20260603004', 2, 597.00, 2, '上海市浦东新区xxx路xxx号', '13900139000', '李四', '');

-- 17. 插入订单商品关联数据
INSERT INTO `order_goods` (`order_id`, `goods_id`, `goods_name`, `goods_picture`, `price`, `quantity`) VALUES 
(1, 1, 'iPhone 15 Pro', 'https://img01.yzcdn.cn/vant/ipone.jpeg', 7999.00, 2),
(1, 3, '美味薯片大礼包', 'https://img01.yzcdn.cn/vant/chips.jpeg', 29.90, 1),
(2, 3, '美味薯片大礼包', 'https://img01.yzcdn.cn/vant/chips.jpeg', 29.90, 5),
(3, 4, '华为 MatePad Pro', 'https://img01.yzcdn.cn/vant/pad.jpeg', 3299.00, 1),
(3, 7, '男士休闲衬衫', 'https://img01.yzcdn.cn/vant/shirt.jpeg', 199.00, 3),
(4, 7, '男士休闲衬衫', 'https://img01.yzcdn.cn/vant/shirt.jpeg', 199.00, 3);

-- ==================== 完成提示 ====================
SELECT '数据库初始化完成！' AS message;
SELECT COUNT(*) AS user_count FROM user;
SELECT COUNT(*) AS admin_count FROM admin;
SELECT COUNT(*) AS category_count FROM category;
SELECT COUNT(*) AS goods_count FROM goods;
SELECT COUNT(*) AS cart_count FROM cart;
SELECT COUNT(*) AS order_count FROM `order`;
