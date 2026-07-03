<template>
  <div class="confirm-order-page">
    <van-nav-bar title="确认订单" left-arrow @click-left="$router.back()" />

    <!-- 收货地址 -->
    <div class="address-section" @click="onSelectAddress">
      <van-icon name="location-o" class="address-icon" />
      <div class="address-info">
        <div v-if="address" class="address-detail">
          <span class="address-user">{{ addressName }}</span>
          <span class="address-phone">{{ addressPhone }}</span>
          <p class="address-text">{{ address }}</p>
        </div>
        <div v-else class="address-empty">
          <span>请添加收货地址</span>
          <van-icon name="arrow" />
        </div>
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="shop-section">
      <div class="shop-title">
        <van-icon name="shop-o" color="#FF8000" />
        <span>校园外卖</span>
      </div>
      <div v-for="(item, index) in goodsList" :key="index" class="confirm-item">
        <van-image width="60" height="60" radius="6" src="/images/waimai.png" />
        <div class="confirm-item-info">
          <div class="confirm-item-name">{{ item.name }}</div>
          <div class="confirm-item-bottom">
            <span class="confirm-item-price">¥{{ item.price }}</span>
            <span class="confirm-item-num">x{{ item.num }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 费用明细 -->
    <div class="fee-section">
      <div class="fee-row">
        <span>商品小计</span>
        <span>¥{{ subtotal }}</span>
      </div>
      <div class="fee-row fee-total">
        <span>合计</span>
        <span class="total-price">¥{{ subtotal.toFixed(2) }}</span>
      </div>
    </div>

    <!-- 底部支付栏 -->
    <div class="pay-footer">
      <div class="pay-total">
        <span class="pay-label">合计：</span>
        <span class="pay-price">¥{{ subtotal.toFixed(2) }}</span>
      </div>
      <van-button round type="danger" class="pay-btn" @click="onPay" :loading="payLoading">
        确认支付
      </van-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { storeToRefs } from 'pinia'
import useOrder from '@/stores/order'
import useCart from '@/stores/cart'
import useToken from '@/stores/token'
import useAddress from '@/stores/address'
import { createOrder, updateOrderStatus } from '@/api'

const route = useRoute()
const router = useRouter()
const orderStore = useOrder()
const { token } = useToken()
const { removeCart } = useCart()
const payLoading = ref(false)

const address = ref('')
const addressName = ref('')
const addressPhone = ref('')

const addressStore = useAddress()
const { selectedAddress } = storeToRefs(addressStore)

const goodsList = ref([])

const subtotal = computed(() => {
  return goodsList.value.reduce((sum, item) => sum + item.price * item.num, 0)
})

const onSelectAddress = () => {
  router.push({ name: 'address', query: { returnTo: route.fullPath } })
}

const onPay = async () => {
  if (payLoading.value) return
  if (goodsList.value.length === 0) {
    showToast('没有可支付的商品')
    return
  }
  if (!address.value) {
    showToast('请先添加收货地址', 'fail')
    router.push({ name: 'address' })
    return
  }
  payLoading.value = true

  const items = goodsList.value.map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    picture: item.picture,
    num: item.num
  }))

  // 生成订单组（存本地用于查看）
  const orderGroup = {
    id: Date.now(),
    shopName: '校园外卖',
    status: '已完成',
    statusText: '已完成',
    statusColor: '#07c160',
    totalAmount: subtotal.value,
    goodsCount: goodsList.value.reduce((sum, item) => sum + item.num, 0),
    time: new Date().toLocaleString('zh-CN'),
    address: address.value,
    addressName: addressName.value,
    addressPhone: addressPhone.value,
    items
  }

  // 如果已登录，同时调用后端创建订单并记录支付状态
  if (token) {
    try {
      const res = await createOrder({
        items,
        address: address.value,
        phone: addressPhone.value,
        consignee: addressName.value
      })
      // createOrder 返回 { id, orderNo, totalPrice }
      const orderNo = res?.orderNo || res?.id
      if (orderNo) {
        orderGroup.orderNo = orderNo
        orderGroup.id = orderNo
      }
      if (res && (res.id || res.orderNo)) {
        try {
          // 标记为已支付（1），并写入用户来源的状态记录
          await updateOrderStatus({ id: res.id || res.orderNo, status: 1, note: '用户支付成功' })
        } catch (err) {
          console.error('记录支付状态到后端失败', err)
        }
      }
    } catch (err) {
      console.error('后端创建订单失败，已使用本地存储', err)
    }
  }

  // 保存到本地store
  orderStore.addOrder(orderGroup)

  // 从餐车删除已购商品
  goodsList.value.forEach(item => {
    removeCart(item.id)
  })

  showToast({ message: '支付成功', icon: 'success' })
  setTimeout(() => {
    payLoading.value = false
    router.push({ name: 'order' })
  }, 1000)
}

const loadSelectedAddress = () => {
  if (selectedAddress.value) {
    address.value = selectedAddress.value.address
    addressName.value = selectedAddress.value.consignee
    addressPhone.value = selectedAddress.value.phone
  } else {
    address.value = ''
    addressName.value = ''
    addressPhone.value = ''
  }
}

watch(selectedAddress, () => {
  loadSelectedAddress()
})

onMounted(() => {
  loadSelectedAddress()

  const itemsParam = route.query.items
  if (itemsParam) {
    try {
      goodsList.value = JSON.parse(itemsParam)
    } catch {
      showToast({ message: '数据异常', icon: 'fail' })
      router.back()
    }
  } else if (route.query.id) {
    goodsList.value = [{
      id: Number(route.query.id),
      name: route.query.name || '',
      price: Number(route.query.price) || 0,
      picture: route.query.picture || '',
      num: Number(route.query.quantity) || 1
    }]
  } else {
    showToast({ message: '请选择商品', icon: 'fail' })
    router.back()
  }
})
</script>

<style scoped>
.confirm-order-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 70px;
}

/* 地址区域 */
.address-section {
  display: flex;
  align-items: flex-start;
  padding: 15px;
  background: #fff;
  margin-bottom: 10px;
}
.address-icon {
  font-size: 20px;
  color: #FF8000;
  margin-right: 10px;
  margin-top: 2px;
  flex-shrink: 0;
}
.address-info {
  flex: 1;
}
.address-detail {
  font-size: 14px;
}
.address-user {
  font-weight: bold;
  color: #333;
}
.address-phone {
  color: #666;
  margin-left: 10px;
}
.address-text {
  color: #999;
  font-size: 13px;
  margin: 4px 0 0;
}
.address-empty {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #999;
  font-size: 14px;
}

/* 商品区域 */
.shop-section {
  background: #fff;
  padding: 0 15px;
  margin-bottom: 10px;
}
.shop-title {
  display: flex;
  align-items: center;
  padding: 12px 0;
  font-size: 14px;
  font-weight: bold;
  border-bottom: 1px solid #f5f5f5;
}
.shop-title span {
  margin-left: 6px;
}
.confirm-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}
.confirm-item:last-child {
  border-bottom: none;
}
.confirm-item-info {
  flex: 1;
  margin-left: 10px;
}
.confirm-item-name {
  font-size: 14px;
  color: #333;
}
.confirm-item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
}
.confirm-item-price {
  color: #FF8000;
  font-size: 16px;
  font-weight: bold;
}
.confirm-item-num {
  color: #999;
  font-size: 13px;
}

/* 费用明细 */
.fee-section {
  background: #fff;
  padding: 0 15px;
  margin-bottom: 10px;
}
.fee-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 1px solid #f5f5f5;
}
.fee-row:last-child {
  border-bottom: none;
}
.fee-total {
  font-weight: bold;
  color: #333;
}
.total-price {
  color: #FF8000;
  font-size: 18px;
}

/* 底部支付栏 */
.pay-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 10px 15px;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
  z-index: 10;
}
.pay-total {
  margin-right: 12px;
}
.pay-label {
  font-size: 14px;
  color: #333;
}
.pay-price {
  color: #FF8000;
  font-size: 20px;
  font-weight: bold;
}
.pay-btn {
  height: 40px;
  min-width: 110px;
  border-radius: 20px;
  font-size: 15px;
}
</style>