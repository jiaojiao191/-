import request from '@/utils/request'

// 登录注册
export function login(data) {
  return request.post('/home/login', data)
}
export function register(data) {
  return request.post('/home/register', data)
}
export function getUser() {
  return request.get('/home/userinfo')
}

// 分类
export function getCategoryList() {
  return request.get('/home/category/list')
}

// 商品列表
export function getGoodsList(params) {
  return request.get('/home/goods/list', { params })
}

// 商品详情
export function getGoodsDetail(params) {
  return request.get('/home/goods/detail', { params })
}
export function getGoodsAlbum(params) {
  return request.get('/home/goods/album', { params })
}

// 购物车
export function getCartList(params) {
  return request.get('/home/goods/cart', { params })
}
export function addCart(data) {
  return request.post('/home/goods/cart/add', data)
}
export function updateCart(data) {
  return request.post('/home/goods/cart/update', data)
}
export function delCart(data) {
  return request.post('/home/goods/cart/del', data)
}

// 上传头像
export function updateAvatar(data) {
  // 不要手动设置 Content-Type，浏览器会自动带上 boundary
  return request.post('/home/user/avatar', data)
}

// 订单
export function createOrder(data) {
  return request.post('/home/order/create', data)
}
export function updateOrderStatus(data) {
  return request.post('/home/order/status', data)
}
export function getOrderList(params) {
  return request.get('/home/order/list', { params })
}
export function deleteOrder(data) {
  return request.post('/home/order/delete', data)
}
export function getPendingReceiptCount() {
  return request.get('/home/order/pending_receipt_count')
}
