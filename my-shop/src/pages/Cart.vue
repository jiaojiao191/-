<template>
  <div class="cart-page">
    <van-nav-bar title="购物车" />
    
    <!-- 空餐车 -->
    <div v-if="goodsList.length === 0" class="empty-cart">
      <van-icon name="cart-o" size="80" color="#ddd" />
      <p class="empty-text">购物车是空的</p>
      <router-link :to="{ name: 'category' }">
        <van-button round type="danger" size="small">去点餐</van-button>
      </router-link>
    </div>

    <!-- 有商品 -->
    <template v-else>
      <div class="shop-header">
        <van-icon name="shop-o" color="#FF8000" />
        <span class="shop-name">校园外卖</span>
      </div>

      <div class="cart-list">
        <div v-for="item in goodsList" :key="item.id" class="cart-item">
          <van-checkbox v-model="item.checked" checked-color="#FF8000" @change="onCheck" />
          <van-image width="70" height="70" radius="8" :src="item.picture" class="item-img" />
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-bottom">
              <span class="item-price">¥{{ item.price }}</span>
              <van-stepper v-model="item.num" theme="round" button-size="22" disable-input integer min="1" @change="onNumChange(item)" />
            </div>
          </div>
          <van-icon name="delete" class="item-delete" @click="onDelete(item)" />
        </div>
      </div>
    </template>

    <div v-if="goodsList.length > 0" class="cart-footer">
      <van-checkbox v-model="allChecked" checked-color="#FF8000" @change="onCheckAll">全选</van-checkbox>
      <div class="footer-total">
        <span class="total-label">合计：</span>
        <span class="total-price">¥{{ total }}</span>
      </div>
      <van-button round type="danger" class="submit-btn" @click="onSubmit">
        去结算 ({{ checkedCount }})
      </van-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { storeToRefs } from 'pinia'
import useCart from '@/stores/cart'
import useToken from '@/stores/token'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'
import { delCart as apiDelCart, updateCart as apiUpdateCart, getCartList as apiGetCartList } from '@/api'

const cartStore = useCart()
// 从store中获取购物车数据和操作方法
const { cart } = storeToRefs(cartStore)
const { removeCart, addToCart } = cartStore

const { token } = useToken()
const router = useRouter()

const goodsList = ref([])
const allChecked = ref(false)
//计算属性 computed():统计选中商品数量
const checkedCount = computed(() => 
  goodsList.value.filter(item => item.checked).length
)
//计算属性 computed():统计选中商品总价
const total = computed(() => {
  let sum = 0
  goodsList.value.forEach(item => {
    if (item.checked) sum += item.price * item.num
  })
  return sum
})
//全选/反选
const onCheckAll = () => {
  const checked = allChecked.value
  goodsList.value.forEach(el => el.checked = checked)
  // 同步到store
  goodsList.value.forEach(item => {
    const storeItem = cart.value.find(v => v.id == item.id)
    if (storeItem) storeItem.checked = item.checked
  })
}
//单选
const onCheck = () => {
  allChecked.value = goodsList.value.length > 0 && goodsList.value.every(el => el.checked)
  // 同步到store
  goodsList.value.forEach(item => {
    const storeItem = cart.value.find(v => v.id == item.id)
    if (storeItem) storeItem.checked = item.checked
  })
}
//数量变化
const onNumChange = (item) => {
  // 数量变化同步到store
  const storeItem = cart.value.find(v => v.id == item.id)
  if (storeItem) storeItem.num = item.num
  // 已登录时同步后端
  if (token) {
    apiUpdateCart({ goods_id: item.id, quantity: item.num }).catch(() => {})
  }
}
//删除商品
const onDelete = item => {
  goodsList.value = goodsList.value.filter(el => el.id != item.id)
  removeCart(item.id)
  // 已登录时同步后端
  if (token) {
    apiDelCart({ goods_id: item.id }).catch(() => {})
  }
  onCheck()
}
//结算跳转：传递选中商品数据到确认订单页
const onSubmit = () => {
  const checkedItems = goodsList.value.filter(item => item.checked)
  if (checkedItems.length === 0) {
    showToast('请选择要结算的商品')
    return
  }
  router.push({
    name: 'confirmOrder',
    query: { items: JSON.stringify(checkedItems.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      picture: item.picture,
      num: item.num
    }))) }
  })
}

// 从后端加载购物车数据并合并到本地
const loadServerCart = async () => {
  if (!token) return
  try {
    const res = await apiGetCartList()
    if (res && res.length > 0) {
      // 将后端购物车数据合并到本地store
      res.forEach(item => {
        const exists = cart.value.find(v => v.id == item.id)
        if (!exists) {
          addToCart({
            id: item.id,
            name: item.name || '商品',
            price: item.price || 0,
            picture: item.picture || '',
            num: item.num || 1,
            checked: true
          })
        }
      })
    }
  } catch (e) {
    console.error('加载后端购物车失败', e)
  }
}
// 从本地store加载购物车数据到页面
const loadCart = () => {
  const ids = cart.value.map(item => item.id)
  if (ids.length === 0) {
    goodsList.value = []
    return
  }
  goodsList.value = cart.value.map(item => ({
    id: item.id,
    name: item.name || '商品',
    price: item.price || 0,
    picture: item.picture || '',
    num: item.num || 1,
    checked: item.checked !== undefined ? item.checked : true
  }))
  onCheck()
}
// 页面加载时先从后端加载购物车数据合并到本地，再从本地加载到页面
onMounted(async () => {
  await loadServerCart()
  loadCart()
})
</script>

<style scoped>
.cart-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}
.empty-cart {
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
.shop-header {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  background: #fff;
  font-size: 14px;
  font-weight: bold;
  border-bottom: 1px solid #f0f0f0;
}
.shop-name {
  margin-left: 6px;
}
.cart-list {
  padding: 0 15px;
  background: #fff;
}
.cart-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}
.item-img {
  margin: 0 10px;
  flex-shrink: 0;
}
.item-info {
  flex: 1;
  min-width: 0;
}
.item-name {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}
.item-price {
  color: #FF8000;
  font-size: 16px;
  font-weight: bold;
}
.item-delete {
  color: #ccc;
  font-size: 18px;
  padding: 8px;
  margin-left: 5px;
}
.cart-footer {
  position: fixed;
  bottom: 50px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 8px 15px;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
  z-index: 10;
}
.footer-total {
  flex: 1;
  text-align: right;
  margin-right: 12px;
}
.total-label {
  font-size: 13px;
  color: #666;
}
.total-price {
  color: #FF8000;
  font-size: 18px;
  font-weight: bold;
}
.submit-btn {
  height: 38px;
  min-width: 100px;
  border-radius: 19px;
  font-size: 14px;
}
</style>