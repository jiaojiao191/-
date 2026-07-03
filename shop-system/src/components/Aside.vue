<template>
  <el-menu
    :default-active="activeMenu"
    class="el-menu-vertical-demo"
    router
    background-color="#fff"
    text-color="#303133"
    active-text-color="#409EFF"
  >
    <el-menu-item index="/index">
      <el-icon><Odometer /></el-icon>
      <span>首页</span>
    </el-menu-item>
    
    <el-sub-menu index="/goods-management">
      <template #title>
        <el-icon><Goods /></el-icon>
        <span>商品管理</span>
      </template>
      <el-menu-item index="/category">分类管理</el-menu-item>
      <el-menu-item index="/goods">商品列表</el-menu-item>
    </el-sub-menu>
    
    <el-menu-item index="/order">
      <el-icon><Tickets /></el-icon>
      <span>订单管理</span>
    </el-menu-item>
    
    <el-menu-item index="/setting">
      <el-icon><User /></el-icon>
      <span>个人中心</span>
    </el-menu-item>
  </el-menu>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Odometer, Goods, User, Tickets } from '@element-plus/icons-vue'

const route = useRoute()

const activeMenu = computed(() => {
  return route.path
})
</script>

<style scoped>
.el-menu-vertical-demo {
  height: 100%;
  border-right: none;
}
</style>
