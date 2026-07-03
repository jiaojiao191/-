<template>
<van-form @submit="submitForm" @failed="onFailed" ref="ruleFormRef" :model="form">
<van-cell-group>
<van-field
v-model="form.username"
label="账号:"
placeholder="请输入账号"
clearable
name="username"
:rules="usernameRules"
></van-field>
</van-cell-group>
<van-cell-group>
<van-field
v-model="form.password"
label="密码:"
placeholder="请输入密码"
name="password"
clearable
type="password"
:rules="passwordRules"
></van-field>
</van-cell-group>
<van-cell-group>
<van-button block round type="primary" native-type="submit" :loading="loading" :disabled="loading">登录</van-button>
</van-cell-group>
<router-link to="/register"><van-button block type="default">去注册</van-button></router-link>
</van-form>
</template>
<script setup>
import { ref, reactive } from 'vue'
import { login, getUser } from '@/api'
import useToken from '@/stores/token'
import useUser from '@/stores/user'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()
const route = useRoute()
const { updateToken } = useToken()
const { updateUser } = useUser()

const form = reactive({
  username: 'demo1',
  password: '123456'
})

const ruleFormRef = ref()
const loading = ref(false)

// 表单验证规则
const usernameRules = [
  { required: true, message: '用户名不能为空' },
  { pattern: /^\w{3,16}$/, message: '用户名长度为3-16个字符' }
]

const passwordRules = [
  { required: true, message: '密码不能为空' },
  { pattern: /^[a-zA-Z0-9]{6,24}$/, message: '密码必须为6-24位英文字母或数字' }
]

// 执行登录逻辑
const handleLogin = async (values) => {
  try {
    // 调用登录接口获取token
    const data = await login(values)
    
    if (!data || !data.token) {
      throw new Error('登录失败，未获取到token')
    }
    
    // 保存token
    updateToken(data.token)
    
    // 获取用户信息
    const user = await getUser()
    
    if (!user) {
      throw new Error('获取用户信息失败')
    }
    
    // 更新用户状态
    updateUser({
      isLogin: true,
      username: user.username,
      avatar: user.avatar
    })
    
    // 登录成功后重定向回来源页，如果没有则跳转到用户页
    const redirect = route.query.redirect || null
    if (redirect) {
      await router.push(redirect)
    } else {
      await router.push({ name: 'user' })
    }
  } catch (error) {
    console.error('登录过程出错:', error)
    showToast({
      message: error.message || '登录失败，请稍后重试',
      icon: 'fail'
    })
    // 登录失败时清除可能已保存的token
    updateToken(null)
  }
}

const submitForm = async (values) => {
  // 防止重复提交
  if (loading.value) return
  
  loading.value = true
  
  try {
    await handleLogin(values)
  } finally {
    loading.value = false
  }
}

const onFailed = (errorInfo) => {
  console.log('表单验证失败', errorInfo)
  showToast({
    message: '请检查表单填写是否正确',
    icon: 'fail'
  })
}
</script>
<style lang="less" scoped>
</style>
