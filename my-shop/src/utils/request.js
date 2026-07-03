import axios from 'axios'
import useToken from '@/stores/token'
import config from '@/config'
import router from '@/router'
import { showLoadingToast, showToast, closeToast } from 'vant'

const baseURL = config.baseURL
const service = axios.create({ baseURL })

// 请求拦截器
service.interceptors.request.use(config => {
  const tokenStore = useToken()
  const token = tokenStore.token
  showLoadingToast({
    message: '加载中...',
    forbidClick: true,
    loadingType: 'spinner'
  })
  if (token) {
    config.headers.jwt = token
  }
  return config
})

// 响应拦截器
service.interceptors.response.use(
  response => {
    closeToast()
    const { errno, data, errmsg } = response.data
    if (errno === 0) {
      if (errmsg !== '') {
        showToast({ message: errmsg, type: 'success' })
      }
      return data || true
    }
    showToast({ message: errmsg, type: 'error' })
    if (errno === 2) {
      router.push({ name: 'login' })
    }
    // 抛出错误，让调用方可以捕获
    return Promise.reject(new Error(errmsg || '请求失败'))
  },
  error => {
    closeToast()
    const message = error.response?.data?.errmsg || error.message || '请求失败'
    showToast({ message, type: 'fail' })
    console.log(error)
    // 抛出错误，让调用方可以捕获
    return Promise.reject(error)
  }
)

export default service