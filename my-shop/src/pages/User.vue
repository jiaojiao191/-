<template>
  <div class="user-page">
    <div class="profile-header">
      <div class="profile-bg"></div>
      <div class="profile-top">
        <div class="profile-avatar">
          <van-uploader
            v-if="user.isLogin"
            :after-read="onAvatarUpload"
            :before-read="beforeAvatarRead"
            :max-size="2 * 1024 * 1024"
            @oversize="onAvatarOversize"
          >
            <van-image round width="68" height="68" :src="user.avatar || avatar_default" />
          </van-uploader>
          <van-image v-else round width="68" height="68" :src="avatar_default" />
        </div>
        <div class="profile-meta">
          <div class="profile-name" v-if="user.isLogin">{{ user.username || '我的用户名' }}</div>
          <div class="profile-phone" v-if="user.isLogin">{{ maskedPhone }}</div>
          <div class="profile-desc" v-else>登录后可享会员专属权益</div>
        </div>
        <van-button
          v-if="user.isLogin"
          plain
          type="danger"
          size="small"
          class="logout-button"
          @click="onLogout"
        >
          退出
        </van-button>
      </div>

      <div class="profile-card">
        <div class="card-item">
          <div class="card-icon">¥</div>
          <div class="card-label">钱包</div>
          <div class="card-value">1240.00元</div>
        </div>
        <div class="card-item">
          <div class="card-icon">￥</div>
          <div class="card-label">优惠</div>
          <div class="card-value">124.00元</div>
        </div>
        <div class="card-item">
          <div class="card-icon">积分</div>
          <div class="card-label">积分</div>
          <div class="card-value">5555.00</div>
        </div>
      </div>
    </div>

    <van-cell-group class="menu-group">
      <van-cell title="我的订单" title-class="order-section-title" />
    </van-cell-group>
    <van-cell-group class="menu-group order-grid">
      <div class="order-grid-inner">
        <div class="order-grid-item" @click="onOrder">
          <van-icon name="underway-o" size="22" color="#f44" />
          <span class="order-grid-label">待付款</span>
        </div>
        <div class="order-grid-item" @click="onOrder">
          <van-icon name="send-gift-o" size="22" color="#1989fa" />
          <span class="order-grid-label">待发货</span>
        </div>
        <div class="order-grid-item" @click="onOrder">
          <van-badge :content="pendingReceiptCount || ''" :show-zero="false" max="99">
            <van-icon name="logistics" size="22" color="#ff976a" />
          </van-badge>
          <span class="order-grid-label">待收货</span>
        </div>
        <div class="order-grid-item" @click="onOrder">
          <van-icon name="comment-o" size="22" color="#07c160" />
          <span class="order-grid-label">已完成</span>
        </div>
      </div>
    </van-cell-group>
    <van-cell-group class="menu-group">
      <van-cell icon="location-o" title="收货地址" is-link @click="onAddress" />
      <van-cell icon="star-o" title="我的收藏" is-link />      
      <van-cell icon="service-o" title="我的客服" is-link />
      <van-cell icon="info-o" title="关于我们" is-link />   
    </van-cell-group>

    <div class="admin-link" @click="goToAdmin">后台管理系统入口</div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import avatar_default from '@/assets/images/avatar_default.png'
import { useRouter } from 'vue-router'
import useToken from '@/stores/token'
import useUser from '@/stores/user'
import useAddress from '@/stores/address'
import { showToast } from 'vant'
import { updateAvatar, getPendingReceiptCount } from '@/api'
const router = useRouter()
const { removeToken } = useToken()
const { user, removeUser, updateUser } = useUser()
const { selectedAddress } = useAddress()
const pendingReceiptCount = ref(0)

const maskedPhone = computed(() => {
  if (!user?.phone) {
    return '未绑定手机号'
  }
  return user.phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
})

const beforeAvatarRead = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg']
  if (!allowedTypes.includes(file.type)) {
    showToast({ message: '请选择 jpg/png/gif 格式的图片', icon: 'fail' })
    return false
  }
  return true
}

const onAvatarOversize = () => {
  showToast({ message: '图片大小不能超过 2MB', icon: 'fail' })
}

const onAvatarUpload = async (file) => {
  const formData = new FormData()
  formData.append('avatar', file.file)

  try {
    const data = await updateAvatar(formData)
    updateUser({ avatar: data.avatar })
    showToast({ message: '头像更新成功', icon: 'success' })
  } catch (error) {
    console.error('头像上传出错:', error)
    showToast({ message: '头像上传失败，请稍后重试', icon: 'fail' })
  }
}

const loadPendingReceiptCount = async () => {
  try {
    const data = await getPendingReceiptCount()
    pendingReceiptCount.value = data?.count ?? 0
  } catch (e) {
    pendingReceiptCount.value = 0
  }
}

const onOrder = () => {
  router.push({ name: 'order' })
}

const onAddress = () => {
  router.push({ name: 'address' })
}

const goToAdmin = () => {
  window.open('http://localhost:5175', '_blank')
}

const onLogout = async () => {
  removeToken()
  removeUser()
  router.push({ name: 'home' })
  showToast({ message: '退出成功', type: 'success' })
}

onMounted(() => {
  if (user.isLogin) {
    loadPendingReceiptCount()
  }
})
</script>

<style lang="less" scoped>
.user-page {
  background: #f2f2f2;
  min-height: 100vh;
}

.profile-header {
  position: relative;
  padding: 20px 16px 12px;
  background: url('@/assets/images/user_head_bg.png') center/cover no-repeat;
  background-size: cover;
  color: #fff;
}

.profile-bg {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.18), transparent 40%),
    radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.12), transparent 35%);
}

.profile-top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  z-index: 1;
}

.profile-avatar {
  width: 68px;
  height: 68px;
}

.profile-meta {
  flex: 1;
}

.profile-name {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 6px;
}

.profile-phone,
.profile-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
}

.logout-button {
  border-color: rgba(255, 255, 255, 0.8);
  color: #fff;
  background: rgba(255, 255, 255, 0.18);
  min-width: 72px;
  height: 32px;
  border-radius: 18px;
}

.profile-card {
  position: relative;
  display: flex;
  justify-content: space-between;
  padding: 14px 12px;
  margin-top: 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(10px);
  z-index: 1;
}

.card-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
  min-width: 80px;
}

.card-icon {
  width: 38px;
  height: 38px;
  margin-bottom: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.card-label {
  font-size: 12px;
  margin-bottom: 6px;
}

.card-value {
  font-size: 16px;
  font-weight: 600;
}

.menu-group {
  margin-top: 10px;
}

.van-cell {
  background: #fff;
}

.van-cell .van-cell__icon {
  color: #ff7a50;
}

.order-section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.order-grid {
  margin-top: 0;
  padding: 10px 0 6px;
}

.order-grid-inner {
  display: flex;
  justify-content: space-around;
  align-items: flex-start;
}

.order-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 64px;
  padding: 6px 0;
  cursor: pointer;
}

.order-grid-label {
  font-size: 12px;
  color: #666;
  margin-top: 6px;
}

.admin-link {
  text-align: center;
  font-size: 12px;
  color: #999;
  padding: 20px 0 30px;
  cursor: pointer;
  user-select: none;
}

.admin-link:hover {
  color: #666;
}
</style>
