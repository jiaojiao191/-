import { createWebHistory, createRouter } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('../pages/Index.vue'),
      meta: { title: '首页' },
      redirect: '/index',
      children: [
        {
          path: 'index',
          name: 'index',
          component: () => import('../pages/subpages/Index.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'category',
          name: 'category',
          component: () => import('../pages/subpages/Category.vue'),
          meta: { title: '分类管理' },
        },
        {
          path: 'goods',
          name: 'goods',
          component: () => import('../pages/subpages/Goods.vue'),
          meta: { title: '商品管理' },
        },
        {
          path: 'order',
          name: 'order',
          component: () => import('../pages/subpages/Order.vue'),
          meta: { title: '订单管理' },
        },
        {
          path: 'setting',
          name: 'setting',
          component: () => import('../pages/subpages/Setting.vue'),
          meta: { title: '个人中心' },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../pages/Login.vue'),
      meta: { title: '登录' },
    }
  ]
})

export default router