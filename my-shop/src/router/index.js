import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/home',
      meta: { title: '首页' }
    },
    {
      path: '/home',
      component: () => import('../pages/Home.vue'),
      name: 'home',
      meta: { title: '首页', name: 'home', isTab: true }
    },
    {
      path: '/category',
      component: () => import('../pages/Category.vue'),
      name: 'category',
      meta: { title: '点餐', isTab: true, isShowNav: true }
    },
    {
      path: '/message',
      component: () => import('../pages/Message.vue'),
      name: 'message',
      meta: { title: '消息', isTab: true, isShowNav: false }
    },
    {
      path: '/cart',
      component: () => import('../pages/Cart.vue'),
      name: 'cart',
      meta: { title: '餐车', isTab: true, isShowNav: false, isShowBack: true }
    },
    {
      path: '/user',
      component: () => import('../pages/User.vue'),
      name: 'user',
      meta: { title: '我的', isTab: true }
    },
    {
      path: '/login',
      component: () => import('../pages/Login.vue'),
      name: 'login',
      meta: { title: '登录', isTab: true, isShowNav: true, isShowBack: true }
    },
    {
      path: '/register',
      component: () => import('../pages/Register.vue'),
      name: 'register',
      meta: { title: '注册', isTab: true, isShowNav: true, isShowBack: true }
    },
    {
      path: '/goodslist/:category_id',
      component: () => import('../pages/GoodsList.vue'),
      props: true, // 将路由参数作为组件 props 传递
      name: 'goodslist',
      meta: { title: '商品列表', isTab: true, isShowNav: true, isShowBack: true }
    },
    {
      path: '/order',
      component: () => import('../pages/Order.vue'),
      name: 'order',
      meta: { title: '订单', isTab: true, isShowNav: false, isShowBack: true }
    },
    {
      path: '/confirmOrder',
      component: () => import('../pages/ConfirmOrder.vue'),
      name: 'confirmOrder',
      meta: { title: '确认订单', isShowNav: false, isShowBack: true }
    },
    {
      path: '/address',
      component: () => import('../pages/AddressList.vue'),
      name: 'address',
      meta: { title: '收货地址', isShowNav: true, isShowBack: true }
    },
    {
      path: '/goodsDetail/:id',
      component: () => import('../pages/GoodsDetail.vue'),
      props: true,
      name: 'goodsDetail',
      meta: { title: '商品详情', isTab: false, isShowNav: true, isShowBack: true }
    }
  ]
})

// 路由守卫：修改标题 + 登录验证
router.beforeEach((to, from, next) => {
  const title = to.meta && to.meta.title
  if (title) {
    document.title = title + ' - 校园外卖'
  }
  
  // 需要登录才能访问的页面
  const needLoginPages = ['order', 'cart', 'user', 'confirmOrder']
  if (needLoginPages.includes(to.name)) {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const userDataRaw = JSON.parse(userStr)
        const userData = userDataRaw?.user ?? userDataRaw
        if (userData && userData.isLogin) {
          next()
          return
        }
      } catch (e) {}
    }
    // 未登录，跳转到登录页，带上回跳地址
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }
  
  next()
})

export default router