<template>
  <div class="address-page">
    <div class="address-list">
      <van-cell
        v-for="item in addresses"
        :key="item.id"
        :title="item.consignee + '  ' + item.phone"
        :label="item.address"
        is-link
        @click="onSelectAddress(item.id)"
      >
        <template #right-icon>
          <span class="address-tag" v-if="item.id === selectedId">默认</span>
        </template>
      </van-cell>
      <div v-if="addresses.length === 0" class="empty-tip">
        <van-empty description="还没有收货地址" />
      </div>
    </div>

    <div class="button-wrap">
      <van-button type="primary" round block @click="onAddAddress">新增地址</van-button>
    </div>

    <van-popup v-model:show="showForm" position="bottom" :style="{ height: 'auto' }">
      <div class="address-form">
        <div class="form-title">添加收货地址</div>
        <van-field v-model="form.consignee" label="收货人" placeholder="请输入收货人姓名" />
        <van-field v-model="form.phone" label="电话" placeholder="请输入手机号" />
        <van-field v-model="form.address" label="地址" placeholder="请输入收货地址" />
        <div class="form-actions">
          <van-button type="default" plain @click="showForm = false">取消</van-button>
          <van-button type="primary" @click="onSaveAddress">保存</van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import useAddress from '@/stores/address'

const route = useRoute()
const router = useRouter()
const addressStore = useAddress()
const { addresses, selectedId, addAddress, setSelectedAddress } = addressStore
const showForm = ref(false)
const form = reactive({ consignee: '', phone: '', address: '' })

const resetForm = () => {
  form.consignee = ''
  form.phone = ''
  form.address = ''
}

const onAddAddress = () => {
  resetForm()
  showForm.value = true
}

const returnTo = route.query.returnTo

const onSaveAddress = () => {
  if (!form.consignee || !form.phone || !form.address) {
    showToast({ message: '请填写完整地址信息', icon: 'fail' })
    return
  }
  if (!/^1\d{10}$/.test(form.phone)) {
    showToast({ message: '请输入正确手机号', icon: 'fail' })
    return
  }

  const id = addAddress({
    consignee: form.consignee,
    phone: form.phone,
    address: form.address
  })
  setSelectedAddress(id)
  showToast({ message: '地址已保存', icon: 'success' })
  showForm.value = false

  if (returnTo) {
    router.push(returnTo)
  }
}

const onSelectAddress = (id) => {
  setSelectedAddress(id)
  showToast({ message: '已切换默认地址', icon: 'success' })

  if (returnTo) {
    router.push(returnTo)
  }
}
</script>

<style scoped>
.address-page {
  min-height: 100vh;
  background: #f2f2f2;
}

.address-list {
  padding: 10px 0;
}

.address-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  background: #ffd3b8;
  color: #ff7a45;
  font-size: 12px;
}

.empty-tip {
  padding: 80px 0;
}

.button-wrap {
  padding: 12px;
  background: #f2f2f2;
}

.address-form {
  padding: 16px;
}

.form-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 14px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}
  
.address-page {
  padding-top: 46px;
}
</style>
