<template>
  <van-nav-bar
    :title="$route.meta.title"
    v-show="$route.meta.isShowNav"
    @click-left="onClickLeft"
    :left-arrow="$route.meta.isShowBack"
    fixed
    placeholder
    style="height: 46px"
  />
  <router-view></router-view>
  <tab-bar v-show="isShowTabbar"></tab-bar>
</template>

<script setup>
import TabBar from './components/TabBar.vue'
import { useRoute, useRouter } from 'vue-router'
import { ref, watch, onMounted } from 'vue'
import { getUser } from './api'
import useUser from './stores/user'

const route = useRoute()
const router = useRouter()
const isShowTabbar = ref(true)
const { user, updateUser } = useUser()

// 监听路由变化控制TabBar显示
watch(
  () => route.meta,
  val => {
    isShowTabbar.value = val.isTab
  }
)

// 点击返回逻辑
const onClickLeft = () => {
  if (history.length > 1) {
    router.back()
  } else {
    router.push({ name: 'home' })
  }
}

// 检查登录状态 & 获取用户信息
onMounted(() => {
  if (user.isLogin) {
    loadUser()
  }
})

const loadUser = async () => {
  try {
    const data = await getUser()
    if (data) {
      updateUser({
        isLogin: true,
        username: data.username,
        avatar: data.avatar
      })
    }
  } catch (e) {
    console.error('获取用户信息失败', e)
  }
}
</script>

<style>
#app {
  color: #2c3e50;
  line-height: 24px;
  --van-nav-bar-background: #ff8000;
  --van-nav-bar-title-text-color: #fff;
  --van-nav-bar-icon-color: #fff;
}
</style>