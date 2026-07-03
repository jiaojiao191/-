import { ref, reactive } from 'vue'

// 管理员信息
const admin = reactive({
  username: '',
  avatar: ''
})

// 更新管理员信息
export function updateAdmin(data) {
  Object.assign(admin, data)
}

// 清除管理员信息
export function removeAdmin() {
  admin.username = ''
  admin.avatar = ''
}

// 导出 composable
export default function useAdmin() {
  return {
    admin,
    updateAdmin,
    removeAdmin
  }
}
