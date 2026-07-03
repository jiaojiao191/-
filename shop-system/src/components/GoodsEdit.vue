<template>
  <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
    <el-form-item label="商品名称" prop="name">
      <el-input v-model="formData.name" placeholder="请输入商品名称" />
    </el-form-item>
    <el-form-item label="商品价格" prop="price">
      <el-input-number v-model="formData.price" :min="0" :precision="2" :step="0.01" style="width: 100%" />
    </el-form-item>
    <el-form-item label="商品库存" prop="stock">
      <el-input-number v-model="formData.stock" :min="0" :step="1" style="width: 100%" />
    </el-form-item>
    <el-form-item label="所属分类" prop="category_id">
      <el-select v-model="formData.category_id" placeholder="请选择分类" style="width: 100%">
        <el-option
          v-for="item in categories"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="商品图片">
      <el-upload
        class="avatar-uploader"
        :action="uploadPictureURL"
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
    <el-form-item label="商品简介">
      <el-input
        v-model="formData.description"
        type="textarea"
        :rows="4"
        placeholder="请输入商品简介"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submitForm(formRef)">提交</el-button>
      <el-button @click="resetForm">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getGoods, addGoods, editGoods, getCategoryList, uploadURL as uploadPictureURL } from '@/api'
import useToken from '@/stores/token'
import notification from '@/utils/notification'
import { Plus } from '@element-plus/icons-vue'

const props = defineProps({
  id: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['success']) // 操作成功后通知父组件刷新列表

const { token } = useToken()
const headers = { jwt: token.value }
const uploadData = { type: 'goods_picture' }

const formRef = ref()
const formData = reactive({
  id: 0,
  name: '',
  price: 0,
  stock: 0,
  category_id: 0,
  picture: '',
  description: ''
})

const categories = ref([])

const rules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '商品名称长度为 2~50 个字符', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入商品库存', trigger: 'blur' }
  ],
  category_id: [
    { required: true, message: '请选择所属分类', trigger: 'change' }
  ]
}

// 加载分类列表
const loadCategories = async () => {
  const data = await getCategoryList()
  categories.value = data
}

// 加载商品详情
const loadGoodsDetail = async (id) => {
  if (id === 0) {
    resetFormData()
    return
  }
  const data = await getGoods(id)
  if (data) {
    Object.assign(formData, data)
  }
}

// 重置表单
const resetFormData = () => {
  formData.id = 0
  formData.name = ''
  formData.price = 0
  formData.stock = 0
  formData.category_id = 0
  formData.picture = ''
  formData.description = ''
}

const resetForm = (id = 0) => {
  formRef.value?.resetFields()
  resetFormData()
  if (id > 0) {
    loadGoodsDetail(id)
  }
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
    
    const apiFunc = formData.id ? editGoods : addGoods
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
    notification({
      message: error.message || '操作失败，请稍后重试',
      type: 'error'
    })
  }
}

// 初始化
onMounted(() => {
  loadCategories()
  loadGoodsDetail(props.id)
})

// 暴露方法给父组件
defineExpose({
  resetForm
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
