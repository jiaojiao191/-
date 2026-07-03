<template>
  <div class="home-grid">
    <div class="grid-title">热门分类</div>
    <van-grid :column-num="5" square :gutter="10">
      <van-grid-item
        v-for="item in categoryList"
        :key="item.id"
        @click="goCategory(item.id)"
      >
        <div class="grid-item-icon">
          <van-image :src="item.url" fit="contain" />
        </div>
        <span>{{ item.text }}</span>
      </van-grid-item>
    </van-grid>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import menu1 from '../assets/images/menu1.jpg'
import menu2 from '../assets/images/menu2.jpg'
import menu3 from '../assets/images/menu3.jpg'
import menu4 from '../assets/images/menu4.jpg'
import menu5 from '../assets/images/menu5.jpg'

const router = useRouter()

const categoryList = [
  { id: 1, text: '早餐', url: menu1 },
  { id: 2, text: '特色小吃', url: menu2 },
  { id: 3, text: '地域美食', url: menu3 },
  { id: 4, text: '中晚餐', url: menu4 },
  { id: 5, text: '餐后水果', url: menu5 }
]

const goCategory = (categoryId) => {
  router.push({ name: 'category', query: { target_id: categoryId } })
}
</script>

<style lang="less" scoped>
.home-grid {
  margin-top: 16px;
  padding: 16px 12px 12px;
  background: #fff;
  border-radius: 16px;
  .grid-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 12px;
    color: #333;
  }
  .van-grid-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .grid-item-icon {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: #f8f0e8;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  span {
    font-size: 12px;
    color: #333;
  }
}
</style>