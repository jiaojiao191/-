<template>
<div>
  <div class="toolbar" style="margin-bottom: 10px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
    <el-button type="primary" @click="addRow">新增分类</el-button>
    <el-input
      v-model="searchText"
      placeholder="按分类名称搜索"
      clearable
      @clear="loadCategoryList"
      @keyup.enter="loadCategoryList"
      style="width: 260px"
    >
      <template #append>
        <el-button type="primary" @click="loadCategoryList">搜索</el-button>
      </template>
    </el-input>
    <el-button @click="loadCategoryList">刷新</el-button>
  </div>
  <el-table
    ref="tableRef"
    :data="tableData"
    style="margin-bottom: 20px"
    row-key="id"
    border
    default-expand-all
    :loading="isLoading"
  >
    <el-table-column prop="name" label="分类名称" sortable />
    <el-table-column label="分类级别">
      <template #default="{ row }">
        <span v-if="row.pid == 0">一级分类</span>
        <span v-else>二级分类</span>
      </template>
    </el-table-column>
    <el-table-column prop="id" label="分类编号" />
    <el-table-column label="分类图片">
      <template #default="{ row }">
        <el-image v-if="row.picture != ''" :src="row.picture" fit="contain" style="display: flex; align-items: center; height: 60px" />
      </template>
    </el-table-column>
    <el-table-column fixed="right" label="操作" width="180">
      <template #default="{ row }">
        <el-button type="warning" @click="editRow(row)">编辑</el-button>
        <el-button type="danger" @click="delRow(row)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
  <el-dialog v-model="dialogVisible" :title="id ? '修改分类' : '新增分类'" :before-close="handleBeforeClose">
    <CategoryEdit ref="categoryForm" :id="id" @success="editSuccess" />
  </el-dialog>
</div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { getCategoryList, delCategory } from '@/api'
import CategoryEdit from '@/components/CategoryEdit.vue'
import { ElMessageBox, ElMessage } from 'element-plus'
const tableData = ref([])
const dialogVisible = ref(false)
const id = ref(0)
const categoryForm = ref()
const searchText = ref('')
const isLoading = ref(false)
onMounted(() => {
  loadCategoryList()
})
const loadCategoryList = async () => {
  try {
    isLoading.value = true
    let data = await getCategoryList({ keyword: searchText.value })
    if (searchText.value) {
      data = data.filter(item => item.name.includes(searchText.value))
    }
    tableData.value = convertToTree(data)
  } finally {
    isLoading.value = false
  }
}
const convertToTree = data => {
  const treeData = []
  const map = {}
  for (const item of data) {
    map[item.id] = { ...item, children: [] }
  }
  for (const item of data) {
    const node = map[item.id]
    if (item.pid === 0) {
      treeData.push(node)
    } else {
      const parent = map[item.pid]
      if (parent) {
        parent.children.push(node)
      } else {
        treeData.push(node)
      }
    }
  }
  return treeData
}
const addRow = () => {
  id.value = 0
  if (categoryForm.value) {
    categoryForm.value.resetForm()
  }
  dialogVisible.value = true
}
const editRow = row => {
  if (categoryForm.value) {
    categoryForm.value.resetForm(row.id)
  }
  id.value = row.id
  dialogVisible.value = true
}
const delRow = row => {
  if (row.pid == 0 && row.children.length != 0) {
    ElMessage({
      type: 'warning',
      message: '该分类下存在二级分类,请先删除二级分类再删除此分类'
    })
  } else {
    ElMessageBox.confirm('确定要删除此分类吗?', {
      closeOnClickModal: false,
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    }).then(async () => {
      if (await delCategory(row.id)) {
        loadCategoryList()
      }
    }).catch(() => {})
  }
}
const handleBeforeClose = () => {
  ElMessageBox.confirm('确定关闭对话框吗?', {
    showClose: false,
    closeOnClickModal: false,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  }).then(() => {
    dialogVisible.value = false
  }).catch(() => {})
}
const editSuccess = () => {
  loadCategoryList()
  dialogVisible.value = false
}
</script>