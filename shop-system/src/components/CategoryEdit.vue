<template>
  <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
    <el-form-item label="分类名称" prop="name">
      <el-input v-model="formData.name" placeholder="请输入分类名称" />
    </el-form-item>
    <el-form-item label="上级分类" prop="pid">
      <el-select v-model="formData.pid" placeholder="请选择上级分类" style="width: 100%">
        <el-option label="无（一级分类）" :value="0" />
        <el-option
          v-for="item in parentCategories"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="分类图片">
      <el-upload
        class="avatar-uploader"
        :action="uploadURL"
        :headers="headers"
        :data="uploadData"
        :show-file-list="false"
        :on-success="handleUploadSuccess"
        :before-upload="beforeUpload"
      >
        <img v-if="formData.picture" :src="formData.picture" class="avatar" />
        <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
      </el-upload>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submitForm(formRef)">提交</el-button>
      <el-button @click="resetForm">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { getCategory, addCategory, editCategory, uploadURL } from '@/api'
import useToken from '@/stores/token'
import notification from '@/utils/notification'
import { Plus } from '@element-plus/icons-vue'

const props = defineProps({
  id: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['success'])

const { token } = useToken()
const headers = { jwt: token.value }
const uploadData = { type: 'category_picture' }

const formRef = ref()
const formData = reactive({
  id: 0,
  name: '',
  pid: 0,
  picture: ''
})

const parentCategories = ref([])

const rules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 2, max: 20, message: '分类名称长度为 2~20 个字符', trigger: 'blur' }
  ],
  pid: [
    { required: true, message: '请选择上级分类', trigger: 'change' }
  ]
}

// 加载父级分类列表
const loadParentCategories = async () => {
  const { getCategoryList } = await import('@/api')
  const data = await getCategoryList()
  parentCategories.value = data.filter(item => item.pid === 0)
}

// 加载分类详情
const loadCategoryDetail = async (id) => {
  if (id === 0) {
    resetFormData()
    return
  }
  const data = await getCategory(id)
  if (data) {
    Object.assign(formData, data)
  }
}

// 重置表单
const resetFormData = () => {
  formData.id = 0
  formData.name = ''
  formData.pid = 0
  formData.picture = ''
}

const resetForm = () => {
  formRef.value?.resetFields()
  resetFormData()
}

// 上传图片前验证
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    notification({ message: '只能上传图片文件!', type: 'error' })
  }
  if (!isLt2M) {
    notification({ message: '图片大小不能超过 2MB!', type: 'error' })
  }
  
  return isImage && isLt2M
}

// 上传成功回调
const handleUploadSuccess = (response) => {
  if (response.errno === 0) {
    formData.picture = response.data.url
    notification({ message: '上传成功', type: 'success' })
  } else {
    notification({ message: response.errmsg || '上传失败', type: 'error' })
  }
}

// 提交表单
const submitForm = async (formEl) => {
  if (!formEl) return
  
  try {
    await formEl.validate()
    
    const apiFunc = formData.id ? editCategory : addCategory
    const result = await apiFunc(formData)
    
    if (result) {
      notification({ 
        message: formData.id ? '修改成功' : '添加成功', 
        type: 'success' 
      })
      emit('success')
    }
  } catch (error) {
    console.error('提交失败:', error)
  }
}

// 初始化
onMounted(() => {
  loadParentCategories()
  if (props.id) {
    loadCategoryDetail(props.id)
  }
})

watch(
  () => props.id,
  async (newId) => {
    if (newId) {
      await loadCategoryDetail(newId)
    } else {
      resetFormData()
    }
  }
)

defineExpose({
  resetForm: () => {
    formRef.value?.resetFields()
    resetFormData()
  }
})
</script>

<style lang="scss" scoped>
.avatar-uploader {
  :deep(.el-upload) {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);
    
    &:hover {
      border-color: var(--el-color-primary);
    }
  }
  
  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 100px;
    height: 100px;
    text-align: center;
    line-height: 100px;
  }
  
  .avatar {
    width: 100px;
    height: 100px;
    display: block;
    object-fit: cover;
  }
}
</style>
