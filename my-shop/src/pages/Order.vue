<template>
  <div class="order-page">
    <van-nav-bar title="订单" />

    <!-- 订单为空 -->
    <div v-if="orders.length === 0" class="empty-order">
      <van-icon name="orders-o" size="80" color="#ddd" />
      <p class="empty-text">暂无订单</p>
      <router-link :to="{ name: 'category' }">
        <van-button round type="danger" size="small">去点餐</van-button>
      </router-link>
    </div>

    <!-- 订单列表 -->
    <div v-else class="order-list">
      <div v-for="order in orders" :key="order.id" class="order-card">
        <!-- 订单头部：店铺名 + 状态 -->
        <div class="order-header">
          <div class="order-shop">
            <van-icon name="shop-o" color="#FF8000" />
            <span>{{ order.shopName || '校园外卖' }}</span>
          </div>
          <span class="order-status" :style="{ color: order.statusColor || '#07c160' }">
            {{ order.statusText || '已完成' }}
          </span>
        </div>

        <!-- 订单商品 -->
        <div class="order-goods">
          <div v-for="(item, index) in (order.items || []).slice(0, 3)" :key="index" class="order-goods-item">
            <van-image width="60" height="60" radius="4" :src="item.picture" />
          </div>
          <div v-if="(order.items || []).length > 3" class="order-goods-more">
            +{{ (order.items || []).length - 3 }}
          </div>
          <div class="order-goods-info">
            <div class="order-total">共{{ order.goodsCount || (order.items || []).length }}件商品</div>
            <div class="order-amount">合计：<span class="amount-price">¥{{ order.totalAmount }}</span></div>
          </div>
        </div>

        <!-- 订单底部：时间 + 操作按钮 -->
        <div class="order-footer">
          <span class="order-time">{{ order.time }}</span>
          <div class="order-actions">
            <van-button round size="small" plain :color="order.statusColor || '#07c160'" @click.stop="onAgain(order)">
              再来一单
            </van-button>
            <van-button round size="small" plain type="danger" style="margin-left: 8px" @click.stop="onDelete(order)">
              删除订单
            </van-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { showToast, showConfirmDialog } from 'vant'
import { useRouter } from 'vue-router'
import useOrder from '@/stores/order'
import useCart from '@/stores/cart'
import useToken from '@/stores/token'
import { getOrderList, deleteOrder as apiDeleteOrder } from '@/api'

const orderStore = useOrder()
const { orders } = storeToRefs(orderStore)
const { addOrder, removeOrder } = orderStore
const { addToCart } = useCart()
const tokenStore = useToken()
const token = tokenStore.token
const router = useRouter()
const loading = ref(false)

const onAgain = (order) => {
  // 再来一单：将订单中的商品加入餐车
  const items = order.items || order.goods_list || []
  if (items.length > 0) {
    items.forEach(item => {
      addToCart({
        id: item.id || item.goods_id,
        name: item.name || item.goods_name,
        price: item.price,
        picture: item.picture || item.goods_picture,
        num: item.num || item.quantity,
        checked: true
      })
    })
    showToast({ message: '已重新加入餐车', icon: 'success' })
  }
}

const onDelete = async (order) => {
  try {
    await showConfirmDialog({
      title: '提示',
      message: '确定要删除该订单吗？',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    // 1. 从本地store删除
    removeOrder(order.id)
    
    // 2. 如果已登录，同步删除后端订单
    if (token && order.orderNo) {
      try {
        await apiDeleteOrder({ orderNo: order.orderNo })
      } catch (e) {
        console.error('删除后端订单失败', e)
      }
    }
    
    showToast({ message: '订单已删除', icon: 'success' })
  } catch {
    // 用户取消删除，不做任何操作
  }
}

// 从后端加载订单并合并到本地store
const loadServerOrders = async () => {
  if (!token) return
  loading.value = true
  try {
    const res = await getOrderList({ page: 1, pagesize: 50 })
    if (res && res.list && res.list.length > 0) {
      // 将后端订单转换为本地store格式
      res.list.forEach(order => {
        const items = (order.goods_list || []).map(g => ({
          id: g.goods_id,
          name: g.goods_name,
          price: g.price,
          picture: g.goods_picture,
          num: g.quantity
        }))
        // 检查是否已存在（使用order_no唯一标识）
        const existingOrderIndex = orders.value.findIndex(o => o.orderNo === order.order_no || o.id === order.order_no)
        if (existingOrderIndex === -1) {
          addOrder({
            id: order.order_no,
            orderNo: order.order_no,
            shopName: '校园外卖',
            status: ['待支付', '已支付', '已发货', '已完成', '已取消'][order.status] || '已完成',
            statusText: ['待支付', '已支付', '已发货', '已完成', '已取消'][order.status] || '已完成',
            statusColor: ['#f44', '#1989fa', '#ff976a', '#07c160', '#999'][order.status] || '#07c160',
            totalAmount: order.total_price,
            goodsCount: items.reduce((s, i) => s + i.num, 0),
            time: order.create_time || new Date().toLocaleString('zh-CN'),
            items
          })
        }
      })
    }
  } catch (e) {
    console.error('加载后端订单失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadServerOrders()
})
</script>

<style scoped>
.order-page {
  min-height: 100vh;
  background: #f5f5f5;
}

/* 空订单 */
.empty-order {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 120px;
}
.empty-text {
  color: #999;
  font-size: 14px;
  margin: 15px 0;
}

/* 订单卡片列表 */
.order-list {
  padding: 10px;
}
.order-card {
  background: #fff;
  border-radius: 10px;
  margin-bottom: 10px;
  overflow: hidden;
}

/* 订单头部 */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  border-bottom: 1px solid #f5f5f5;
}
.order-shop {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: bold;
  color: #333;
}
.order-shop span {
  margin-left: 6px;
}
.order-status {
  font-size: 13px;
  font-weight: bold;
}

/* 订单商品 */
.order-goods {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  border-bottom: 1px solid #f5f5f5;
}
.order-goods-item {
  margin-right: 8px;
  flex-shrink: 0;
}
.order-goods-more {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #999;
  margin-right: 8px;
  flex-shrink: 0;
}
.order-goods-info {
  flex: 1;
  text-align: right;
}
.order-total {
  font-size: 13px;
  color: #666;
}
.order-amount {
  font-size: 13px;
  color: #333;
  margin-top: 4px;
}
.amount-price {
  color: #FF8000;
  font-size: 16px;
  font-weight: bold;
}

/* 订单底部 */
.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
}
.order-time {
  font-size: 12px;
  color: #999;
}
.order-actions {
  display: flex;
  align-items: center;
}
</style>