import { defineStore } from 'pinia'
import { ref } from 'vue'

const useToken = defineStore('token', () => {
  const savedToken = localStorage.getItem('token')
  const token = ref(savedToken !== null ? savedToken : null)

  const updateToken = val => {
    token.value = val
    if (val === null || val === undefined) {
      localStorage.removeItem('token')
    } else {
      localStorage.setItem('token', val)
    }
  }

  const removeToken = () => {
    token.value = null
    localStorage.removeItem('token')
  }

  return { token, updateToken, removeToken }
})

export default useToken