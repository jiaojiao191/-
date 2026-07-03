<template>
  <el-config-provider :locale="zhCn">
    <el-container class="layout-container">
      <el-header>
        <Header />
      </el-header>
      <el-container>
        <el-aside width="200px">
          <Aside />
        </el-aside>
        <el-main>
          <router-view></router-view>
        </el-main>
      </el-container>
    </el-container>
  </el-config-provider>
</template>

<script setup>
import zhCn from 'element-plus/lib/locale/lang/zh-cn'
import Header from '../components/Header.vue'
import Aside from '../components/Aside.vue'
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
  
  .el-header {
    padding: 0;
  }
  
  .el-aside {
    background-color: #fff;
    box-shadow: 2px 0 6px rgba(0, 21, 41, 0.35);
  }
  
  .el-main {
    background-color: #f0f2f5;
    padding: 20px;
  }
}
</style>