<template>
  <div class="takeout-page" v-if="!isNotFound && !isLoading">
    <div class="header-bar">
      <van-icon name="arrow-left" class="header-back" @click="router.back()" />
      <div class="store-info">
        <div class="store-name">{{ merchant.name }}</div>
        <div class="store-tags">{{ merchant.tags }}</div>
        <div class="store-data">
          <span>评分 {{ merchant.score }}</span>
          <span>{{ merchant.distance }}</span>
          <span>{{ merchant.estimate }}</span>
        </div>
      </div>
    </div>
<!-- 商品卡片 -->
    <div class="food-card">
      <van-swipe class="food-swipe" :autoplay="3000" indicator-color="#fff">
        <van-swipe-item v-for="item in album" :key="item.id">
          <img :src="item.image" alt="商品图" />
        </van-swipe-item>
      </van-swipe>

      <div class="food-detail">
        <div class="food-name">{{ goods.name }}</div>
        <div class="food-desc">{{ goods.spec || '经典口味' }}</div>
        <div class="food-price">¥{{ goods.price }}<span>/ 份</span></div>

        <div class="food-tags">
          <span
            class="tag"
            v-for="(tag, index) in goodsTags"
            :key="index"
          >
            {{ tag }}
          </span>
        </div>

        <div class="food-stats">
          <div>月售 {{ goods.sales || 502 }} 单</div>
          <div>好评 4.9</div>
          <div>库存 {{ goods.stock || 0 }} 份</div>
        </div>

        <div class="quantity-control">
          <span class="label">数量</span>
          <div class="qty-buttons">
            <button type="button" class="qty-btn" @click="changeQuantity(-1)">-</button>
            <span class="qty-value">{{ quantity }}</span>
            <button type="button" class="qty-btn" @click="changeQuantity(1)">+</button>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">商品详情</div>
      <div class="section-body" v-html="goods.description"></div>
    </div>

    <div class="section">
      <div class="section-title">商家信息</div>
      <div class="section-body merchant-body">
        <p>店铺：{{ merchant.name }}</p>
        <p>地址：{{ merchant.address }}</p>
        <p>配送费：{{ merchant.fee }}，预计{{ merchant.estimate }}</p>
        <p>营业时间：{{ merchant.businessHours }}</p>
        <p>联系电话：{{ merchant.phone }}</p>
        <p class="merchant-notice">{{ merchantInfo.notice }}</p>
      </div>
    </div>
<!-- 操作按钮事件通过 `v-on`（`@` 缩写）指令绑定到模板中的 DOM 元素上，对应的处理函数直接在 `<script setup>` 中定义 -->
    <div class="action-footer">
      <van-button class="action-btn" type="default" icon="shopping-cart-o" @click="onClickCart">购物车</van-button>
      <van-button class="action-btn" type="warning" @click="addCart">加入餐车</van-button>
      <van-button class="action-btn" type="danger" @click="buyNow">立即购买</van-button>
    </div>
  </div>

  <div class="loading-state" v-else-if="isLoading">
    <van-empty description="加载中..." image="https://img.yzcdn.cn/vant/empty-image-loading.png" />
  </div>
  <div class="not-found" v-else>
    <van-empty description="商品不存在" />
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue'
import { getGoodsDetail, getGoodsAlbum, addCart as apiAddCart } from '@/api'
import { showToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import useCart from '@/stores/cart'
import useToken from '@/stores/token'
// 组件 props 定义
const props = defineProps({ id: String })
const route = useRoute()
const router = useRouter()
const tokenStore = useToken()
const token = tokenStore.token
const { addToCart } = useCart()
const goods = reactive({})
const album = ref([])
const quantity = ref(1)
const isNotFound = ref(false)
const isLoading = ref(true)
const productId = computed(() => props.id || route.params.id || route.query.id)

const merchantInfo = reactive({
  name: '外卖小吃店',
  address: '陕西 宝鸡',
  fee: '10元',
  estimate: '30分钟送达',
  businessHours: '08:00-22:00',
  phone: '400-123-4567',
  score: '4.9',
  distance: '2.3km',
  tags: ['30分钟送达', '满20减5', '商家自营'],
  notice: '本店已通过平台认证，支持在线点餐与快速配送。'
})

const goodsTags = computed(() => {
  if (goods.tags && Array.isArray(goods.tags) && goods.tags.length) {
    return goods.tags
  }
  return merchantInfo.tags
})

const merchant = computed(() => ({
  ...merchantInfo,
  tags: merchantInfo.tags.join(' · ')
}))

const onClickCart = () => { router.push({ name: 'cart' }) }
const buyNow = () => {
  if (!goods.id) {
    showToast({ message: '商品不存在', icon: 'fail' })
    return
  }
  router.push({
    name: 'confirmOrder',
    query: {
      id: productId.value,
      name: goods.name,
      price: goods.price,
      picture: goods.picture,
      quantity: quantity.value
    }
  })
}
const addCart = async () => {
  // 步骤1：校验商品是否存在
  if (!goods.id) {
    showToast({ message: '商品不存在', icon: 'fail' })
    return
  }
  //步骤2：更新本地 Pinia Store（购物车状态）
  addToCart({
    id: Number(productId.value),
    num: quantity.value,
    checked: true,
    name: goods.name,
    price: Number(goods.price) || 0,
    picture: goods.picture
  })
  // 步骤3：如果用户已登录，同步到后端
  if (token) {
    try {
      await apiAddCart({ goods_id: productId.value, quantity: quantity.value })
    } catch (e) {
      console.warn('后端同步购物车失败:', e)
    }
  }
  // 步骤4：用户反馈
  showToast({ message: '已加入餐车', icon: 'success' })
}
const changeQuantity = (diff) => {
  const next = quantity.value + diff
  quantity.value = Math.max(1, Math.min(next, goods.stock || 999))
}
const loadGoodsDetail = async () => {
  isLoading.value = true
  try {
    const id = productId.value
    if (!id) {
      isNotFound.value = true
      return
    }

    const data1 = await getGoodsDetail({ id })
    if (!data1 || !data1.id) {
      isNotFound.value = true
      return
    }

    const data2 = await getGoodsAlbum({ id })
    if (!data2 || data2.length === 0) {
      if (data1.picture) {
        album.value = [{ image: data1.picture }]
      } else {
        album.value = [{ image: '/images/waimai.png' }]
      }
    } else {
      album.value = data2
    }

    Object.assign(goods, data1)
  } catch (error) {
    console.error('加载商品详情失败:', error)
    showToast({ message: '加载商品详情失败', icon: 'fail' })
    isNotFound.value = true
  } finally {
    isLoading.value = false
  }
}
onMounted(() => loadGoodsDetail())
</script>
<style lang="less" scoped>
.takeout-page {
  min-height: 100vh;
  background: #f3f3f5;
  padding-bottom: 90px;
}
.header-bar {
  display: flex;
  align-items: center;
  padding: 16px 14px 24px;
  background: linear-gradient(180deg, #ff7a45 0%, #ff5b24 100%);
  color: #fff;
  position: relative;
}
.header-back {
  position: absolute;
  left: 14px;
  top: 18px;
  font-size: 20px;
}
.store-info {
  margin: 0 auto;
  text-align: center;
}
.store-name {
  font-size: 18px;
  font-weight: 700;
}
.store-tags {
  margin-top: 6px;
  font-size: 12px;
  color: rgba(255,255,255,0.9);
}
.store-data {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 6px;
  font-size: 12px;
  color: rgba(255,255,255,0.85);
}
.store-data span {
  display: inline-block;
}
.food-card {
  margin: -20px 14px 14px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 24px rgba(0,0,0,0.08);
  background: #fff;
}
.food-swipe img {
  width: 100%;
  display: block;
  min-height: 240px;
  object-fit: cover;
}
.food-detail {
  padding: 18px 16px 20px;
}
.food-name {
  font-size: 20px;
  font-weight: 700;
  color: #333;
}
.food-desc {
  margin-top: 8px;
  font-size: 14px;
  color: #888;
}
.food-price {
  margin-top: 16px;
  font-size: 24px;
  font-weight: 700;
  color: #ff5b24;
}
.food-price span {
  font-size: 14px;
  color: #999;
}
.food-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.tag {
  padding: 4px 10px;
  border-radius: 12px;
  background: #fff2e8;
  color: #ff7a45;
  font-size: 12px;
}
.food-stats {
  display: flex;
  justify-content: space-between;
  margin-top: 18px;
  color: #666;
  font-size: 13px;
}.quantity-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  padding: 0 10px;
}
.label {
  color: #333;
  font-size: 14px;
  font-weight: 600;
}
.qty-buttons {
  display: flex;
  align-items: center;
  border: 1px solid #f0f0f0;
  border-radius: 20px;
  overflow: hidden;
  background: #fff;
}
.qty-btn {
  width: 34px;
  height: 34px;
  border: none;
  background: #fff;
  color: #ff7a45;
  font-size: 18px;
  cursor: pointer;
}
.qty-btn:active {
  background: #fff7f0;
}
.qty-value {
  width: 44px;
  text-align: center;
  color: #333;
  font-size: 14px;
}.section {
  margin: 10px 14px;
  padding: 16px;
  background: #fff;
  border-radius: 16px;
}
.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}
.section-body {
  color: #666;
  font-size: 14px;
  line-height: 1.75;
}
.merchant-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 20px;
}
.merchant-body p {
  margin: 6px 0;
}
.merchant-notice {
  grid-column: 1 / -1;
  color: #ff7a45;
  font-size: 13px;
  background: #fff7f0;
  padding: 10px;
  border-radius: 12px;
}
.action-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 10px;
  padding: 10px 14px 16px;
  background: #f3f3f5;
  box-shadow: 0 -8px 16px rgba(0,0,0,0.08);
}
.action-btn {
  flex: 1;
}
.not-found {
  padding: 120px 20px;
}

</style>