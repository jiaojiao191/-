<template>
  <div class="home-product">
    <div class="section-header">
      <div class="section-title">快速入口</div>
      <div class="section-subtitle">热门外卖服务</div>
    </div>
    <van-grid :column-num="4" :gutter="12">
      <van-grid-item
        v-for="item in brandList"
        :key="item.id"
        @click="goItem(item.id)"
      >
        <div class="service-icon">
          <van-icon :name="item.icon" size="28" />
        </div>
        <div class="service-name">{{ item.name }}</div>
      </van-grid-item>
    </van-grid>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const brandList = [
  { id: 1, name: '超市购', icon: 'shop-o' },
  { id: 2, name: '品牌榜', icon: 'medal-o' },
  { id: 3, name: '优惠卷', icon: 'coupon-o' },
  { id: 4, name: '秒杀', icon: 'clock-o' }
]

const goItem = (id) => {
  router.push({ name: 'category', query: { target_id: id } })
}
</script>

<style lang="less" scoped>
.home-product {
  margin-top: 16px;
  padding: 16px 12px;
  background: #fff;
  border-radius: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
}

.section-subtitle {
  font-size: 12px;
  color: #999;
}

.service-icon {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: #fff2e8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px;
}

.service-name {
  text-align: center;
  font-size: 13px;
  color: #333;
}
</style>