import axios from 'axios'
import useToken from '@/stores/token'
import { ElLoading } from 'element-plus'
import config from '@/config'
import notification from '@/utils/notification'
import router from '@/router'

const baseURL = config.baseURL
var loadingInstance = null

const service = axios.create({ baseURL })

service.interceptors.request.use(config => {
  loadingInstance = ElLoading.service()
  const tokenStore = useToken()
  if (tokenStore.token) {
    config.headers.jwt = tokenStore.token
  }
  return config
})

service.interceptors.response.use(
  response => {
    loadingInstance.close()
    const { errno, data, errmsg } = response.data
    if (errno === 0) {
      if (errmsg !== '') {
        notification({
          message: errmsg,
          type: 'success'
        })
      }
      return data || true
    }
    notification({
      message: errmsg,
      type: 'error'
    })
    if (errno === 2) {
      router.push({ name: 'login' })
    }
    // 抛出错误，让调用方可以捕获
    return Promise.reject(new Error(errmsg || '请求失败'))
  },
  error => {
    loadingInstance.close()
    const message = error.response?.data?.errmsg || error.message || '请求失败'
    notification({
      message,
      type: 'error'
    })
    console.log(error)
    // 抛出错误，让调用方可以捕获
    return Promise.reject(error)
  }
)

export default service