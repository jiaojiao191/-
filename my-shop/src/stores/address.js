import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const useAddress = defineStore('address', () => {
  const addresses = ref([])
  const selectedId = ref(null)

  const selectedAddress = computed(() => {
    return addresses.value.find(item => item.id === selectedId.value) || null
  })

  const addAddress = (address) => {
    const id = Date.now()
    addresses.value.push({ ...address, id })
    selectedId.value = id
    return id
  }

  const updateAddress = (id, updates) => {
    const index = addresses.value.findIndex(item => item.id === id)
    if (index !== -1) {
      addresses.value[index] = { ...addresses.value[index], ...updates }
    }
  }

  const removeAddress = (id) => {
    addresses.value = addresses.value.filter(item => item.id !== id)
    if (selectedId.value === id) {
      selectedId.value = addresses.value.length ? addresses.value[0].id : null
    }
  }

  const setSelectedAddress = (id) => {
    selectedId.value = id
  }

  return {
    addresses,
    selectedId,
    selectedAddress,
    addAddress,
    updateAddress,
    removeAddress,
    setSelectedAddress
  }
}, {
  persist: {
    enabled: true,
    strategies: [{ key: 'address', storage: localStorage }]
  }
})

export default useAddress
