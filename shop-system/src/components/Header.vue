<template>
  <div class="header">
    <div class="header-left">
      <el-icon :size="24"><Menu /></el-icon>
      <span class="title">"校园外卖"后台管理系统</span>
    </div>
    <div class="header-right">
      <el-dropdown>
        <span class="el-dropdown-link">
          <el-avatar :src="admin.avatar || defaultAvatar" :size="32" />
          <span class="username">{{ admin.username }}</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="$router.push('/setting')">个人中心</el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { Menu, ArrowDown } from '@element-plus/icons-vue'
import useAdmin from '@/stores/admin'
import useToken from '@/stores/token'
import router from '@/router'
import { ElMessage } from 'element-plus'

const defaultAvatar = '/images/avatar-default.png'
const { admin } = useAdmin()
const { removeToken } = useToken()

const handleLogout = () => {
  removeToken()
  ElMessage.success('退出成功')
  router.push('/login')
}
</script>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
}

.el-dropdown-link {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #606266;
}

.username {
  margin-right: 5px;
}
</style>
