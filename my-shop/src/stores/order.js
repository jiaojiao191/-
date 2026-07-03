import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const useOrder = defineStore('order', () => {
  const orders = ref([])

  // 添加订单组（一次支付生成一个订单组，包含多个商品）
  const addOrder = (orderGroup) => {
    if (orderGroup.orderNo) {
      const existIndex = orders.value.findIndex(order => order.orderNo === orderGroup.orderNo || order.id === orderGroup.orderNo)
      if (existIndex !== -1) {
        orders.value.splice(existIndex, 1)
      }
    } else if (orderGroup.id) {
      const existIndex = orders.value.findIndex(order => order.id === orderGroup.id)
      if (existIndex !== -1) {
        orders.value.splice(existIndex, 1)
      }
    }
    orders.value.unshift(orderGroup)
  }

  // 获取订单数量（计算属性）
  const getOrderNum = computed(() => {
    return orders.value.length
  })

  // 初始化时兼容旧数据结构
  const normalizeOrder = (order) => {
    if (order.items) {
      return {
        ...order,
        shopName: order.shopName === '微商城' ? '校园外卖' : (order.shopName || '校园外卖')
      }
    }
    return {
      id: order.id || Date.now(),
      orderNo: order.orderNo || order.id || null,
      shopName: order.shopName === '微商城' ? '校园外卖' : (order.shopName || '校园外卖'),
      status: '已完成',
      statusText: '已完成',
      statusColor: '#07c160',
      totalAmount: Number(order.price || 0) + 10,
      goodsCount: 1,
      time: order.time || new Date().toLocaleString('zh-CN'),
      items: [{
        id: order.goodsId || order.id,
        name: order.name || '商品',
        price: order.price || 0,
        picture: order.picture || '',
        num: 1
      }]
    }
  }

  const dedupeOrders = (ordersList) => {
    const seen = new Set()
    return ordersList.filter(order => {
      const key = order.orderNo || order.id
      if (!key) return true
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  const init = () => {
    if (orders.value.length > 0) {
      orders.value = orders.value.map(normalizeOrder)
      orders.value = dedupeOrders(orders.value)
    }
  }

  init()

  // 删除订单
  const removeOrder = (id) => {
    orders.value = orders.value.filter(order => order.id !== id)
  }

  return { orders, addOrder, removeOrder, getOrderNum }
}, {
  persist: {
    enabled: true,
    strategies: [{ key: 'order', storage: localStorage }]
  }
})

export default useOrder