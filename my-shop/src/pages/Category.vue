<template>
  <div class="menu">
    <!-- 左侧分类菜单 -->   
    <div class="menu-left" ref="menuList">
      <ul>
        <li 
          class="menu-item" 
          v-for="(menu, index) in menus" 
          :key="index" 
          @click="clickList(index)"
          :class="{ current: index === currentIndex }"
        >
          <p class="text">{{ menu.name }}</p>
        </li>
      </ul>
    </div>
    <!-- 右侧分类内容 -->
    <div class="menu-right" ref="itemList">
      <ul>
        <li class="cate" v-for="(menu, index1) in menus" :key="index1">
          <h4 class="cate-title">{{ menu.name }}</h4>
          <ul class="cate-item">
            <li v-for="(item, index2) in menu.children" :key="index2">
              <router-link class="cate-item-wrapper" :to="{ name: 'goodslist', params: { category_id: item.id } }">
                <div class="cate-item-img">
                  <img 
                    :src="item.picture || defaultImage" 
                    alt=""
                    @error="handleImageError($event)"
                  >
                </div>
                <span>{{ item.name }}</span>
              </router-link>
            </li>
          </ul>
        </li>
        <li class="cate-bottom"></li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch, nextTick, computed } from 'vue'
import { useRoute } from 'vue-router'
import BScroll from '@better-scroll/core'
import { getCategoryList } from '@/api'


const route = useRoute()
// 响应式数据
const menus = ref([])             // 分类数据 数据变化自动更新页面
const rightLiTops = ref([])

const menuList = ref()           // 指向左侧菜单容器
const itemList = ref()          // 指向右侧内容容器

const scrollY = ref(0)          // 右侧滚动位置  computed监听它变化计算当前索引
let leftBscroll = null
let rightBscroll = null

// 默认图片（使用本地图片）
const defaultImage = '/images/waimai.png'

// 图片加载失败处理
const handleImageError = (event) => {
  event.target.src = defaultImage
}

// 获取分类数据
const loadCategoryList = async () => {
  let data = await getCategoryList()
  const treeData = convertToTree(data)
  menus.value = treeData
}
// 一维转树形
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
      if(parent) parent.children.push(node)
    }
  }
  return treeData
}

// 初始化高度
const initRightHeight = () => {
  const itemArray = []
  let top = 0
  itemArray.push(top)
  const allList = itemList.value.getElementsByClassName('cate')
  Array.prototype.slice.call(allList).forEach(li => {
    top += li.clientHeight
    itemArray.push(top)
  })
  rightLiTops.value = itemArray
}

// 初始化 BScroll
const initBScroll = () => {
  if (leftBscroll) leftBscroll.destroy()
  if (rightBscroll) rightBscroll.destroy()
  
  leftBscroll = new BScroll('.menu-left', { click: true, mouseWheel: true })
  rightBscroll = new BScroll('.menu-right', { 
    click: true, 
    mouseWheel: true,
    probeType: 3 
  })
  rightBscroll.on('scroll', pos => {
    scrollY.value = Math.abs(pos.y)
  })
}

// 监听数据变化
watch(menus, () => {
  nextTick(() => {
    initBScroll()
    initRightHeight()
    RightHeightFix()
    scrollToTargetCategory()
  })
})

// 修复底部高度
const RightHeightFix = () => {
  let bottom = itemList.value?.getElementsByClassName('cate-bottom')[0]
  if (bottom) {
    bottom.style.height = itemList.value.clientHeight / 1.2 + 'px'
  }
}

// 页面加载时获取分类数据
onMounted(() => {
  loadCategoryList()
})

// 点击左侧 - 使右侧滚动到对应位置
const clickList = index => {
  if (rightBscroll && rightLiTops.value[index] !== undefined) {
    rightBscroll.scrollTo(0, -rightLiTops.value[index], 300)
  }
}

const scrollToTargetCategory = () => {
  const targetId = Number(route.query.target_id)
  if (!targetId) return
  const targetIndex = menus.value.findIndex(menu => menu.id === targetId)
  if (targetIndex >= 0) {
    clickList(targetIndex)
  }
}

// 右侧滚动 左侧联动高亮 computed自动计算完成
const currentIndex = computed(() => {
  //根据scrollY和rightLiTops计算当前索引
  return rightLiTops.value.findIndex((top, index) => {
    if (index === rightLiTops.value.length - 2) return true
    if (scrollY.value >= top && scrollY.value < rightLiTops.value[index + 1]) {
      return true // 当前滚动位置在这个区间内，左侧对应区间高亮
    }
  })
})

// 左侧滚动联动
const initLeftScroll = index => {
  const menu = menuList.value
  if (!menu || !leftBscroll || index < 0 || index >= menu.children.length) {
    return
  }
  let el = menu.children[index]
  if (el) {
    leftBscroll.scrollToElement(el, 300, 0, -100)
  }
}

// 监听currentIndex变化联动左侧菜单
watch(currentIndex, (newIndex) => {
  initLeftScroll(newIndex)
})
</script>

<style lang="less" scoped>
ul { 
  margin: 0; 
  padding: 0; 
} 
li { 
  list-style: none; 
} 
.menu { 
  display: flex; 
  position: absolute; 
  text-align: center; 
  top: 46px; 
  bottom: 50px; 
  width: 100%; 
  overflow: hidden; 
  .menu-left { 
    flex: 0 0 80px; 
    width: 80px; 
    background: #f3f5f7; 
    line-height: 54px; 
    .menu-item { 
      height: 54px; 
      width: 100%; 
      border-bottom: 1px solid #e1e1e1; 
      .text { 
        width: 100%; 
        margin: 0; 
      } 
    } 
    .current { 
      width: 100%; 
      background: #fff; 
      .text { 
        color: red; 
      } 
    } 
  }
    .menu-right { 
    flex: 1; 
    background: #fff; 
    .cate { 
      height: 100%; 
      .cate-title { 
        margin: 0; 
        text-align: left; 
        font-size: 14px; 
        color: #333; 
        font-weight: bold; 
        padding: 10px; 
      } 
      .cate-item { 
        padding: 7px 10px 10px; 
        display: flex; 
        overflow: hidden; 
        flex-flow: row wrap; 
        li { 
          width: 33.3%; 
          .cate-item-wrapper { 
            .cate-item-img { 
              width: 100%; 
              img { 
                width: 70px; 
                height: 70px; 
              } 
            } 
            span { 
              display: inline-block; 
              font-size: 14px; 
              color: #333; 
            } 
          } 
        } 
      } 
    } 
  }
}
</style>