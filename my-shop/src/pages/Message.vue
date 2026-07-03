<template>
  <div class="message-page">
    <van-nav-bar title="消息" left-arrow @click-left="$router.back()" />
    
    <van-empty v-if="messages.length === 0" description="暂无消息" />
    
    <van-cell-group v-else>
      <van-cell 
        v-for="(msg, index) in messages" 
        :key="index"
        :title="msg.title"
        :label="msg.content"
        :value="msg.time"
        is-link
        @click="viewMessage(msg)"
      >
        <template #icon>
          <van-icon :name="msg.icon || 'bell-o'" size="24" :color="msg.color || '#1989fa'" />
        </template>
      </van-cell>
    </van-cell-group>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const messages = ref([
  {
    id: 1,
    title: '系统通知',
    content: '欢迎使用商城系统！',
    time: '2026-06-03 19:00',
    icon: 'bell-o',
    color: '#1989fa'
  },
  {
    id: 2,
    title: '订单提醒',
    content: '您有一个待支付的订单',
    time: '2026-06-03 18:30',
    icon: 'shopping-cart-o',
    color: '#ff976a'
  },
  {
    id: 3,
    title: '优惠活动',
    content: '限时特惠，全场5折起',
    time: '2026-06-03 18:00',
    icon: 'gift-o',
    color: '#ee0a24'
  }
])

const viewMessage = (msg) => {
  console.log('查看消息:', msg)
  // TODO: 实现消息详情页面
}

onMounted(() => {
  console.log('消息页面已加载')
})
</script>

<style scoped>
.message-page {
  min-height: 100vh;
  background-color: #f7f8fa;
}
</style>
