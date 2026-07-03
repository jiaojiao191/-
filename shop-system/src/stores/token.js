import { ref, computed } from 'vue'

// Token 存储
const token = ref(localStorage.getItem('token') || '')

// 设置 Token（别名）
export function updateToken(newToken) {
  return setToken(newToken)
}

// 设置 Token
export function setToken(newToken) {
  token.value = newToken
  localStorage.setItem('token', newToken)
}

// 清除 Token
export function removeToken() {
  token.value = ''
  localStorage.removeItem('token')
}

// 导出 composable
export default function useToken() {
  return {
    token: computed(() => token.value),
    setToken,
    updateToken,
    removeToken
  }
}
