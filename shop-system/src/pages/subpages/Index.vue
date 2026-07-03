<template>
<el-row :gutter="20">
  <el-col :span="6">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <el-avatar class="avatar" :src="admin.avatar" shape="square" :size="40"></el-avatar>
          <span style="font-size: 24px;">{{ admin.username }} </span>
        </div>
      </template>
      <div class="info">
        <p>登录时间:{{ loginInfo.loginTime }}</p>
        <p>登录地点:{{ loginInfo.loginPlace }}</p>
      </div>
    </el-card>
  </el-col>
  <el-col :span="18">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">月统计信息</div>
      </template>
      <div class="info">
        <el-row :gutter="24">
          <el-col :span="8">
            <div class="card-container">
              <div class="card-left-container" style="background-color: #EEAD0E;">
                <el-icon :size="90">
                  <Memo />
                </el-icon>
              </div>
              <div class="card-right-container">
                <p class="number">{{ stats.goodsTotal }}</p>
                <p>商品数量(个)</p>
              </div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="card-container">
              <div class="card-left-container" style="background-color: #AB82FF;">
                <el-icon :size="90">
                  <Memo />
                </el-icon>
              </div>
              <div class="card-right-container">
                <p class="number">{{ stats.categoryTotal }}</p>
                <p>商品分类数量(个)</p>
              </div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="card-container">
              <div class="card-left-container" style=" background-color: #63B8FF;">
                <el-icon :size="90">
                  <Memo />
                </el-icon>
              </div>
              <div class="card-right-container">
                <p class="number">{{ stats.orderTotal }}</p>
                <p>订单总数(个)</p>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </el-col>
</el-row>
<el-row :gutter="20">
  <el-col :span="12">
    <el-card class="box-card">
      <div id="salesVolume" style="width: auto; height:400px;"></div>
    </el-card>
  </el-col>
  <el-col :span="12">
    <el-card class="box-card">
      <div id="orderQuantity" style="width: auto; height:400px;"></div>
    </el-card>
  </el-col>
</el-row>
</template>
<script setup>
import { reactive, onMounted } from 'vue'
import { getAdmin, getDashboardStats } from '@/api'
import useAdmin from '@/stores/admin'
import { Memo } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const { admin, updateAdmin } = useAdmin()

const stats = reactive({
  goodsTotal: 0,
  categoryTotal: 0,
  orderTotal: 0,
  pendingOrderCount: 0,
  currentYear: new Date().getFullYear(),
  salesData: [],
  orderCountData: []
})

const loginInfo = reactive({
  loginTime: '',
  loginPlace: '北京'
})

onMounted(() => {
  loadAdmin()
  loadDashboardStats()
})

const loadAdmin = async () => {
  try {
    let data = await getAdmin()
    updateAdmin({
      username: data.username,
      avatar: data.avatar
    })
    // 设置登录时间为当前时间
    const now = new Date()
    loginInfo.loginTime = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-')
  } catch (error) {
    console.error('获取管理员信息失败:', error)
  }
}

const loadDashboardStats = async () => {
  try {
    const data = await getDashboardStats()
    stats.goodsTotal = data.goodsTotal
    stats.categoryTotal = data.categoryTotal
    stats.orderTotal = data.orderTotal
    stats.pendingOrderCount = data.pendingOrderCount
    stats.currentYear = data.currentYear
    stats.salesData = data.salesData
    stats.orderCountData = data.orderCountData
    
    initCharts1()
    initCharts2()
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 如果请求失败，显示默认图表
    initCharts1()
    initCharts2()
  }
}

const initCharts1 = () => {
  const myChart = echarts.init(document.getElementById('salesVolume'))
  myChart.setOption({
    color: ['#1493fa'],
    title: { text: `${stats.currentYear} 年月度销售额` },
    xAxis: {
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      name: '月份',
      axisLabel: {
        interval: 0
      }
    },
    yAxis: {
      name: '单位(元)',
    },
    grid: {
      left: '3%',
      right: '8%',
      bottom: '5%',
      containLabel: true,
    },
    legend: {},
    series: [
      {
        data: stats.salesData.length > 0 ? stats.salesData : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        type: 'line',
        name: '销售额',
        smooth: true,
        label: {
          show: true,
          position: 'top',
          formatter: (params) => {
            if (params.value >= 10000) {
              return (params.value / 10000).toFixed(1) + '万'
            }
            return params.value
          }
        }
      }
    ]
  })
  window.onresize = () => {
    myChart.resize()
  }
}

const initCharts2 = () => {
  const myChart = echarts.init(document.getElementById('orderQuantity'))
  myChart.setOption({
    title: { text: `${stats.currentYear} 年订单数量` },
    color: ['#1493fa'],
    grid: {
      left: '3%',
      right: '8%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      name: '月份',
      axisTick: {
        alignWithLabel: true,
      },
      axisLabel: {
        interval: 0, rotate: 45
      },
    },
    legend: {},
    yAxis: {
      name: '单位(个)'
    },
    series: [
      {
        data: stats.orderCountData.length > 0 ? stats.orderCountData : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        type: 'bar',
        barWidth: '60%',
        name: '订单总数',
        label: {
          show: true,
          position: 'top',
        }
      }
    ]
  })
  window.onresize = () => {
    myChart.resize()
  }
}
</script>
<style lang="scss" scoped>
.el-row {
  margin-bottom: 20px;
  &:last-child {
    margin-bottom: 0;
  }
  .el-col {
    .box-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .info {
        font-size: 14px;
      }
    }
  }
}
.card-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #e4e7ed;
  text-align: center;
  padding-right: 20px;
  .card-left-container {
    color: white;
  }
  .card-right-container {
    .number {
      font-size: 18px;
      font-weight: bold;
    }
  }
}
</style>