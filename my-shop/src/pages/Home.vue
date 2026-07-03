<template>
  <div class="home-page">
    <div class="home-header">
      <div class="location-bar">
        <van-icon name="location-o" />
        <span>当前位置：常州市</span>
      </div>
      <van-search
        shape="round"
        v-model="value"
        placeholder="搜索美食、商家、地址"
        @search="onSearch"
        @cancel="onCancel"
      />
    </div>

    <div class="home-body">
      <home-swiper />
      <home-grid />
      <home-top />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'
import HomeSwiper from '../components/HomeSwiper.vue'
import HomeGrid from '../components/HomeGrid.vue'
import HomeTop from '../components/HomeTop.vue'
const router = useRouter()
const value = ref('')
const onSearch = val => {
  if (val.trim()) {
    router.push({ name: 'goodslist', params: { category_id: 0 }, query: { keyword: val.trim() } })
  } else {
    showToast('请输入搜索关键词')
  }
}
const onCancel = () => {
  value.value = ''
}
</script>

<style scoped>
.home-page {
  background: #f2f2f5;
}

.home-header {
  padding: 16px;
  background: linear-gradient(180deg, #ff6f20 0%, #ff8c3d 100%);
}

.location-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #fff;
  font-size: 14px;
  margin-bottom: 12px;
}

.home-body {
  margin-top: -12px;
  padding: 0 12px 30px;
}

.van-search {
  background: #fff;
}

</style>
