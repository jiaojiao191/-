import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建 axios 实例
const request = axios.create({
  baseURL: 'http://localhost:8360',
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.jwt = token
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    const res = response.data
    
    // 如果返回的错误码不是 0，说明有错误
    if (res.errno !== 0) {
      ElMessage.error(res.errmsg || '请求失败')
      
      // Token 失效，清除本地存储并跳转登录页
      if (res.errno === 2) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
      
      return Promise.reject(new Error(res.errmsg || '请求失败'))
    } else {
      return res.data
    }
  },
  error => {
    console.error('响应错误:', error)
    ElMessage.error(error.message || '网络错误')
    return Promise.reject(error)
  }
)

// ==================== 管理员认证 API ====================

// 管理员登录（别名）
export function login(data) {
  return adminLogin(data)
}

// 管理员登录
export function adminLogin(data) {
  return request.post('/admin/login', data)
}

// 获取管理员信息（别名）
export function getAdmin() {
  return request.get('/admin/admin')
}

// 获取管理员信息
export function getAdminInfo() {
  return request.get('/admin/admin')
}

// 修改密码
export function changePassword(data) {
  return request.post('/admin/admin/changePassword', data)
}

// 修改密码（别名）
export function changeAdminPassword(data) {
  return changePassword(data)
}

// 修改头像
export function changeAvatar(data) {
  return request.post('/admin/admin/changeAvatar', data)
}

// 修改头像（别名）
export function changeAdminAvatar(data) {
  return changeAvatar(data)
}

// 上传图片
export function uploadPicture(data) {
  return request.post('/admin/upload/picture', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// ==================== 分类管理 API ====================

// 获取分类列表
export function getCategoryList() {
  return request.get('/admin/category/list')
}

// 查询单个分类
export function getCategory(id) {
  return request.get('/admin/category', { params: { id } })
}

// 新增分类
export function addCategory(data) {
  return request.post('/admin/category/add', data)
}

// 修改分类
export function editCategory(data) {
  return request.post('/admin/category/save', data)
}

// 删除分类
export function deleteCategory(id) {
  return request.post('/admin/category/del', { id })
}

// 删除分类（别名）
export function delCategory(id) {
  return deleteCategory(id)
}

// ==================== 商品管理 API ====================

// 获取商品列表（分页）
export function getGoodsList(params) {
  return request.get('/admin/goods/list', { params })
}

// 查询单个商品
export function getGoods(id) {
  return request.get('/admin/goods', { params: { id } })
}

// 新增商品
export function addGoods(data) {
  return request.post('/admin/goods/add', data)
}

// 修改商品
export function editGoods(data) {
  return request.post('/admin/goods/save', data)
}

// 删除商品
export function deleteGoods(id) {
  return request.post('/admin/goods/del', { id })
}

// 删除商品（别名）
export function delGoods(id) {
  return deleteGoods(id)
}

// ==================== 订单管理 API ====================

// 获取订单列表
export function getOrderList(params) {
  return request.get('/admin/order/list', { params })
}

// 查询单个订单
export function getOrder(id) {
  return request.get('/admin/order', { params: { id } })
}

// 修改订单状态
export function updateOrderStatus(data) {
  return request.post('/admin/order/status', data)
}

// ==================== 工具函数 ====================

// 上传 URL（用于 el-upload 组件）
export const uploadURL = 'http://localhost:8360/admin/upload/picture'

// ==================== 首页仪表盘 API ====================

// 获取首页统计数据
export function getDashboardStats() {
  return request.get('/admin/dashboard/stats')
}

// 上传数据（包含 token）
export const uploadData = () => {
  const token = localStorage.getItem('token')
  return {
    jwt: token
  }
}
