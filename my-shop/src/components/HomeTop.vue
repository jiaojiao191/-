<template>
  <div class="home-top">
    <div class="section-header">
      <div>
        <div class="section-title">猜你喜欢</div>
        <div class="section-subtitle">超值外卖推荐</div>
      </div>
    </div>
    <van-row gutter="12" class="shop-list">
      <van-col span="12" v-for="item in goodsList" :key="item.id">
        <div class="shop-card" @click="goGoodsDetail(item)">
          <img :src="item.list_pic_url" alt="" />
          <div class="shop-info">
            <div class="shop-name">{{ item.name }}</div>
            <div class="shop-desc">{{ item.goods_brief }}</div>
            <div class="shop-meta">
              <span class="shop-tag">{{ item.tag }}</span>
              <span class="shop-price">¥{{ item.retail_price }}</span>
            </div>
          </div>
        </div>
      </van-col>
    </van-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getGoodsList } from '@/api'

const router = useRouter()
const goodsList = ref([])

const tags = ['热销', '外卖专享', '门店优惠', '限时优惠']


const loadGoods = async () => {
  try {
    const data = await getGoodsList({ last_id: 0, pagesize: 4 })
    goodsList.value = data.map((item, index) => ({
      ...item,
      retail_price: item.price,
      list_pic_url: ['/images/xianggu.jpg', '/images/pidan.jpg', '/images/xiaomi.jpg', '/images/jirou.jpg'][index % 4],
      
      tag: tags[index % tags.length]
    }))
  } catch (error) {
    console.error('加载猜你喜欢失败:', error)
    goodsList.value = [
      {
        id: 0,
        
        
        retail_price: '28.00',
        list_pic_url: '/images/bbq.png',
        tag: '4.8分'
      },
      {
        id: 1,
        
       
        retail_price: '18.00',
        list_pic_url: '/images/xianggu.jpg',
        tag: '外卖专享'
      },
      {
        id: 2,
        
        retail_price: '35.00',
        list_pic_url: '/images/zhongcan.png',
        tag: '热销'
      },
      {
        id: 3,
        
        
        retail_price: '22.00',
        list_pic_url: '/images/xican.png',
        tag: '门店优惠'
      }
    ]
  }
}

const goGoodsDetail = (item) => {
  if (item.id) {
    router.push({ name: 'goodsDetail', params: { id: item.id } })
  }
}

onMounted(() => {
  loadGoods()
})
</script>

<style lang="less" scoped>
.home-top {
  margin-top: 16px;
  padding: 0 0 0 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
}

.section-subtitle {
  font-size: 12px;
  color: #999;
  margin-top: 6px;
}

.shop-list {
  margin-bottom: 8px;
}

.shop-card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
}

.shop-card img {
  width: 100%;
  display: block;
  height: 120px;
  object-fit: cover;
}

.shop-info {
  padding: 12px;
}

.shop-name {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 6px;
}

.shop-desc {
  font-size: 12px;
  color: #777;
  line-height: 1.5;
  margin-bottom: 10px;
}

.shop-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.shop-tag {
  font-size: 11px;
  color: #ff6f20;
  padding: 2px 6px;
  border: 1px solid #ffd1b8;
  border-radius: 8px;
}

.shop-price {
  font-size: 14px;
  color: #ff6f20;
  font-weight: 700;
}
</style>