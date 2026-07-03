import router from './index'
import { ElMessage } from 'element-plus'

// 路由权限守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || '后台管理系统'
  
  // 获取 token
  const token = localStorage.getItem('token')
  
  // 如果访问登录页且已登录，跳转到首页
  if (to.path === '/login' && token) {
    next('/index')
    return
  }
  
  // 如果访问其他页面且未登录，跳转到登录页
  if (to.path !== '/login' && !token) {
    ElMessage.warning('请先登录')
    next('/login')
    return
  }
  
  // 正常跳转
  next()
})
