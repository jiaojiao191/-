<template>
<div>
  <div style="margin-bottom: 15px;">
    <el-select v-model="statusFilter" placeholder="订单状态" clearable style="width: 150px; margin-right: 10px;" @change="filterChange">
      <el-option label="待支付" :value="0" />
      <el-option label="已支付" :value="1" />
      <el-option label="已发货" :value="2" />
      <el-option label="已完成" :value="3" />
      <el-option label="已取消" :value="4" />
    </el-select>
  </div>
  <el-table :data="orderList" style="width: 100%; margin-bottom: 20px" row-key="id" border default-expand-all>
    <el-table-column prop="id" label="订单编号" width="80" />
    <el-table-column prop="order_no" label="订单号" width="200" />
    <el-table-column prop="consignee" label="收货人" width="100" />
    <el-table-column prop="phone" label="联系电话" width="130" />
    <el-table-column prop="total_price" label="总价(元)" width="100" />
    <el-table-column label="订单状态" width="100">
      <template #default="{ row }">
        <el-tag :type="statusType(row.status)">{{ statusText(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column fixed="right" label="操作" width="220">
      <template #default="{ row }">
        <el-button size="small" @click="viewDetail(row)">详情</el-button>
        <el-button v-if="row.status === 1" size="small" type="primary" @click="updateStatus(row.id, 2)">发货</el-button>
        <el-button v-if="row.status === 2" size="small" type="success" @click="updateStatus(row.id, 3)">完成</el-button>
        <el-button v-if="row.status === 0" size="small" type="danger" @click="updateStatus(row.id, 4)">取消</el-button>
      </template>
    </el-table-column>
  </el-table>
  <el-pagination
    v-model:current-page="page"
    background layout="prev, pager, next"
    :total="total"
    :page-size="pagesize"
    @current-change="handleCurrentChange"
    style="margin-bottom: 50px;"
  ></el-pagination>

  <!-- 订单详情对话框 -->
  <el-dialog v-model="detailVisible" title="订单详情" width="700px">
    <template v-if="currentOrder">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号" :span="2">{{ currentOrder.order_no }}</el-descriptions-item>
        <el-descriptions-item label="收货人">{{ currentOrder.consignee }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentOrder.phone }}</el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="2">{{ currentOrder.address }}</el-descriptions-item>
        <el-descriptions-item label="总价">¥{{ currentOrder.total_price }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusType(currentOrder.status)">{{ statusText(currentOrder.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentOrder.remark || '无' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ currentOrder.create_time }}</el-descriptions-item>
      </el-descriptions>
      <h4 style="margin: 20px 0 10px;">商品列表</h4>
      <el-table :data="currentOrder.goods_list" border>
        <el-table-column prop="goods_name" label="商品名称" />
        <el-table-column prop="price" label="单价(元)" width="100" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column label="小计" width="100">
          <template #default="{ row }">
            ¥{{ (row.price * row.quantity).toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>
      
      <h4 style="margin: 20px 0 10px;">状态变更记录</h4>
      <div v-if="currentOrder.status_history && currentOrder.status_history.length">
        <el-table :data="currentOrder.status_history" style="width: 100%" border>
          <el-table-column prop="time" label="时间" width="180" />
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)">{{ statusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作人/来源" width="140" />
          <el-table-column prop="note" label="说明" />
        </el-table>
      </div>
      <div v-else style="color:#999; margin-bottom:10px;">暂无状态变更记录</div>
    </template>
  </el-dialog>
</div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { getOrderList, getOrder, updateOrderStatus } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const orderList = ref([])
const page = ref(1)
const pagesize = ref(10)
const total = ref(0)
const statusFilter = ref(null)
const detailVisible = ref(false)
const currentOrder = ref(null)

const statusMap = {
  0: { text: '待支付', type: 'warning' },
  1: { text: '已支付', type: 'primary' },
  2: { text: '已发货', type: 'info' },
  3: { text: '已完成', type: 'success' },
  4: { text: '已取消', type: 'danger' }
}

const statusText = status => statusMap[status]?.text || '未知'
const statusType = status => statusMap[status]?.type || ''

onMounted(() => {
  loadOrderList()
})

const loadOrderList = async () => {
  const params = {
    page: page.value,
    pagesize: pagesize.value
  }
  if (statusFilter.value !== null) {
    params.status = statusFilter.value
  }
  const data = await getOrderList(params)
  orderList.value = data.list
  total.value = data.total
}

const filterChange = () => {
  page.value = 1
  loadOrderList()
}

const handleCurrentChange = value => {
  page.value = value
  loadOrderList()
}

const viewDetail = async row => {
  const data = await getOrder(row.id)
  currentOrder.value = data
  detailVisible.value = true
}

const updateStatus = async (id, status) => {
  const actionText = { 2: '发货', 3: '完成', 4: '取消' }[status] || '更新'
  ElMessageBox.confirm(`确定要${actionText}该订单吗?`, {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  }).then(async () => {
    if (await updateOrderStatus({ id, status })) {
      ElMessage.success(`${actionText}成功`)
      loadOrderList()
    }
  }).catch(() => {})
}
</script>