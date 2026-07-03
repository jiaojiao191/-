import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const useCart = defineStore('cart', () => {
//ref():定义响应式购物车数据    
const cart = ref([]) //cart是一个响应式数组，初始值为空数组

//添加商品
const addToCart = goods => {
    const id = Number(goods.id)
        let item = cart.value.find(v => Number(v.id) === id)
            if(item){
            //如果购物车中已经有该商品，则数量加1
                item.num += goods.num
            } else {
            //如果购物车中没有该商品，则添加到购物车中，默认选中
            cart.value.push({
                ...goods,
                id,
                checked: goods.checked !== undefined ? goods.checked : true
            })
    }
}
//删除商品
const removeCart = id => {
    const idNum = Number(id)
        cart.value = cart.value.filter(item => Number(item.id) !== idNum)
    }
//批量删除
const batchRemoveCart = ids => {
    const idNums = ids.map(id => Number(id))
        cart.value = cart.value.filter(item => !idNums.includes(Number(item.id)))
    }
//统计总数 computed()：购物车总数量（自动计算，数据变化时自动更新）
const cartCount = computed(() => {
    return cart.value.reduce((sum,item)=>sum+item.num,0)
})
//清空购物车
const clearCart = () => {
    cart.value = []
    }
        return { cart, addToCart, removeCart, batchRemoveCart, cartCount, clearCart }
    }, {
//启用持久化存储，使用 localStorage 来保存购物车数据，键名为 'cart'
persist: {
    enabled: true,
    strategies: [{ key: 'cart', storage: localStorage }]
    }
})

export default useCart
