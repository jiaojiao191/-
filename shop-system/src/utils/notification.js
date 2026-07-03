import { ElMessage } from 'element-plus'

/**
 * 显示通知消息
 * @param {Object} options - 配置选项
 * @param {string} options.message - 消息内容
 * @param {string} options.type - 消息类型: success | warning | info | error
 * @param {number} options.duration - 显示时长（毫秒）
 */
export default function notification(options = {}) {
  const {
    message = '',
    type = 'info',
    duration = 3000
  } = options
  
  ElMessage({
    message,
    type,
    duration,
    showClose: true
  })
}
