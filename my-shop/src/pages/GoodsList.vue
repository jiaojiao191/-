<template>
    <div class="goods-list">
        <div class="goods-item" v-for="item in goodsList" :key="item.id">
        <router-link :to="{ name: 'goodsDetail', params: { id: item.id } }">
        <van-image width="150" height="150" :src="item.picture || '/images/waimai.png'" />
        <h1 class="title">{{ item.name }}<span class="small">{{ item.spec }}</span></h1>
<p class="info">
    <span class="price">¥{{ item.price }}</span> 
    <span class="sell">剩余 {{ item.st }} 件</span>
</p>
        </router-link>
    </div>
    <van-button class="more" :disabled="is_last" v-if="goodsList.length != 0" size="large" type="primary" plain hairline @click="getMore">加载更多</van-button>
    </div>
</template>
// 商品列表页，支持分类和搜索
<script setup>

import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getGoodsList } from '@/api'
import { showToast } from 'vant'

const props = defineProps({ category_id: String }) // 分类 ID，'0' 或空表示全部分类
const route = useRoute()
const goodsList = ref([])
const is_last = ref(false)

let last_id = '0'
// 加载商品列表，支持分页和搜索
const loadGoodList = async (reset = false) => {
if (reset) {
goodsList.value = []
last_id = '0'
is_last.value = false
}
let params = {
last_id,
category_id: props.category_id && props.category_id !== '0' ? props.category_id : '',
pagesize: 4
}
// 支持关键词搜索
const keyword = route.query.keyword
if (keyword) {
params.keyword = keyword
}

// 请求数据
const data = await getGoodsList(params)
if (data.length > 0) {
    goodsList.value = goodsList.value.concat(data)
    last_id = data[data.length - 1].id
} else {

if (reset) {
    showToast({ message: '列表为空', icon: 'fail' })
} else if (goodsList.value.length > 0) {
    showToast({ message: '已经到达底部', icon: 'fail' })
is_last.value = true
}
}
}
// 组件加载时获取数据
const getMore = () => { loadGoodList() }

// 监听路由参数变化（分类切换/搜索），重置列表
watch([() => props.category_id, () => route.query], () => {
loadGoodList(true)
}, { immediate: true })
</script>

<style lang="less" scoped>
.goods-list {
    display: flex;
    flex-wrap: wrap;
    padding-left:10px;

.goods-item {
    width: calc(50% - 12px);
    margin:10px 10px 0 0;
    border:1px solid #efeff4;
    border-radius:10px;
    padding:10px 0;
.title {
    font-size:14px;
    padding:0 5px;
.small{
    font-size:12px;
    color:#999;
}}
.info {
    display:flex;
    justify-content:space-between;
    padding:0 5px;.price{color:red;
        font-weight:bold;
        font-size:16px;
    }.sell{
        font-size:13px;
        color:#999;
    }}
}
.more {margin:40px 20px;}
}
</style>