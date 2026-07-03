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
clearable
type="password"
name="password"
:rules="passwordRules"
></van-field>
</van-cell-group>
<van-cell-group>
<van-field
v-model="form.confirmPassword"
label="确认密码:"
placeholder="请再次输入密码"
clearable
type="password"
name="confirmPassword"
:rules="comfirmPasswordRules"
></van-field>
</van-cell-group>
<van-cell-group>
<van-button block round type="primary" native-type="submit" :loading="loading" :disabled="loading">注册</van-button>
</van-cell-group>
</van-form>
<router-link to="/login"><van-button block type="default">去登录</van-button></router-link>
<div class="tip">注册成功后的用户可用于登录</div>
</template>
<script setup>
import { ref, reactive } from 'vue'
import { register, getUser } from '@/api'
import useToken from '@/stores/token'
import useUser from '@/stores/user'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const { updateToken} = useToken()
const { updateUser } = useUser()
const router = useRouter()

const loading = ref(false)

const form = reactive({
username: '',
password: '',
confirmPassword: ''
})

const ruleFormRef = ref()

const usernameRules = [
{ required: true, message: '用户名不能为空', trigger: 'onBlur' },
{ pattern: /^\w{3,16}$/, message: '用户名长度为3-16个字符', trigger: 'onBlur' }
]

const passwordRules = [
{ required: true, message: '密码不能为空', trigger: 'onBlur' },
{ pattern: /^\w{6,24}$/, message: '密码必须为6-24位英文字母或数字', trigger: 'onBlur' }
]

const comfirmPasswordRules = [
{ required: true, message: '密码不能为空', trigger: 'onBlur' },
{ pattern: /^\w{6,24}$/, message: '密码必须为6-24位英文字母或数字', trigger: 'onBlur' },
{ validator: value => {
if (value !== form.password) return '两次输入的密码不一致'
return true
}}
]

const submitForm = async () => {
if (loading.value) return
  
loading.value = true
try {
const data = await register(form)
if (data) {
updateToken(data.token)
const user = await getUser()
updateUser({
  isLogin: true,
  username: user.username,
  avatar: user.avatar || ''
})
showToast('注册成功')
router.push({ name: 'user' })
}
} catch (error) {
showToast(error.message || '注册失败，请稍后重试')
} finally {
loading.value = false
}
}

const onFailed = errorInfo => {
console.log('表单验证失败', errorInfo)
}
</script>
<style lang="less" scoped>
.tip {
position: fixed;
top: 330px;
text-align: center;
width: 100%;
font-size: 14px;
color: #666;
}
</style>