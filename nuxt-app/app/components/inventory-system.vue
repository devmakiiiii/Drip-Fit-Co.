<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <div class="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
            <Package class="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 class="text-xl font-semibold text-gray-900">StyleStock</h1>
            <p class="text-sm text-gray-500">Inventory Management</p>
          </div>
        </div>
        <div class="flex items-center space-x-4">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search inventory..."
              class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <button
            @click="showAddModal = true"
            class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2"
          >
            <Plus class="w-4 h-4" />
            <span>Add Item</span>
          </button>
        </div>
      </div>
    </header>

    <div class="flex">
      <!-- Sidebar -->
      <aside class="w-64 bg-white border-r border-gray-200 min-h-screen">
        <nav class="p-4 space-y-2">
          <button
            v-for="category in categories"
            :key="category.name"
            @click="selectedCategory = category.name"
            :class="[
              'w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors',
              selectedCategory === category.name
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            ]"
          >
            <component :is="category.icon" class="w-5 h-5" />
            <span>{{ category.name }}</span>
            <span class="ml-auto text-sm bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
              {{ category.count }}
            </span>
          </button>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 p-6">
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div
            v-for="stat in stats"
            :key="stat.title"
            class="bg-white p-6 rounded-xl border border-gray-200"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">{{ stat.title }}</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">{{ stat.value }}</p>
                <p :class="[
                  'text-sm mt-1',
                  stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                ]">
                  {{ stat.change }}
                </p>
              </div>
              <div :class="[
                'w-12 h-12 rounded-lg flex items-center justify-center',
                stat.bgColor
              ]">
                <component :is="stat.icon" :class="['w-6 h-6', stat.iconColor]" />
              </div>
            </div>
          </div>
        </div>

        <!-- Inventory Grid -->
        <div class="bg-white rounded-xl border border-gray-200">
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-semibold text-gray-900">Inventory Items</h2>
              <div class="flex items-center space-x-4">
                <select
                  v-model="sortBy"
                  class="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="name">Sort by Name</option>
                  <option value="stock">Sort by Stock</option>
                  <option value="price">Sort by Price</option>
                </select>
              </div>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
            <div
              v-for="item in filteredItems"
              :key="item.id"
              @click="openItemDetail(item)"
              class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div class="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                <img
                  :src="item.image"
                  :alt="item.name"
                  class="w-full h-full object-cover"
                />
              </div>
              <h3 class="font-medium text-gray-900 mb-1">{{ item.name }}</h3>
              <p class="text-sm text-gray-500 mb-2">{{ item.category }}</p>
              <div class="flex items-center justify-between">
                <span class="text-lg font-bold text-gray-900">${{ item.price }}</span>
                <span :class="[
                  'px-2 py-1 rounded-full text-xs font-medium',
                  item.stock > 10 
                    ? 'bg-green-100 text-green-800'
                    : item.stock > 0
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                ]">
                  {{ item.stock }} in stock
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Add Item Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showAddModal = false"
    >
      <div
        class="bg-white rounded-xl p-6 w-full max-w-md mx-4"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">Add New Item</h3>
          <button
            @click="showAddModal = false"
            class="text-gray-400 hover:text-gray-600"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="addNewItem" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
            <input
              v-model="newItem.name"
              type="text"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              v-model="newItem.category"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Select Category</option>
              <option value="Tops">Tops</option>
              <option value="Bottoms">Bottoms</option>
              <option value="Dresses">Dresses</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Price</label>
              <input
                v-model.number="newItem.price"
                type="number"
                step="0.01"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Stock</label>
              <input
                v-model.number="newItem.stock"
                type="number"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div class="flex space-x-3 pt-4">
            <button
              type="button"
              @click="showAddModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Add Item
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Item Detail Modal -->
    <div
      v-if="selectedItem"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="selectedItem = null"
    >
      <div
        class="bg-white rounded-xl p-6 w-full max-w-lg mx-4"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">{{ selectedItem.name }}</h3>
          <button
            @click="selectedItem = null"
            class="text-gray-400 hover:text-gray-600"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
        
        <div class="space-y-4">
          <div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img
              :src="selectedItem.image"
              :alt="selectedItem.name"
              class="w-full h-full object-cover"
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Category</label>
              <p class="text-gray-900">{{ selectedItem.category }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Price</label>
              <p class="text-gray-900 font-semibold">${{ selectedItem.price }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Stock</label>
              <p :class="[
                'font-semibold',
                selectedItem.stock > 10 ? 'text-green-600' : 
                selectedItem.stock > 0 ? 'text-yellow-600' : 'text-red-600'
              ]">
                {{ selectedItem.stock }} units
              </p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">SKU</label>
              <p class="text-gray-900">{{ selectedItem.sku }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Package, Search, Plus, X, Shirt, Users, TrendingUp, AlertTriangle } from 'lucide-vue-next'

// Reactive data
const searchQuery = ref('')
const selectedCategory = ref('All Items')
const sortBy = ref('name')
const showAddModal = ref(false)
const selectedItem = ref(null)

const newItem = ref({
  name: '',
  category: '',
  price: 0,
  stock: 0
})

// Categories
const categories = ref([
  { name: 'All Items', icon: Package, count: 12 },
  { name: 'Tops', icon: Shirt, count: 5 },
  { name: 'Bottoms', icon: Package, count: 3 },
  { name: 'Dresses', icon: Users, count: 2 },
  { name: 'Accessories', icon: Package, count: 2 }
])

// Stats
const stats = ref([
  {
    title: 'Total Items',
    value: '247',
    change: '+12%',
    icon: Package,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    title: 'Low Stock',
    value: '23',
    change: '+5%',
    icon: AlertTriangle,
    bgColor: 'bg-yellow-100',
    iconColor: 'text-yellow-600'
  },
  {
    title: 'Categories',
    value: '8',
    change: '+2%',
    icon: Users,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600'
  },
  {
    title: 'Total Value',
    value: '$12,450',
    change: '+8%',
    icon: TrendingUp,
    bgColor: 'bg-purple-100',
    iconColor: 'text-purple-600'
  }
])

// Inventory items
const items = ref([
  {
    id: 1,
    name: 'Classic White T-Shirt',
    category: 'Tops',
    price: 29.99,
    stock: 45,
    sku: 'TS-001',
    image: '/placeholder.svg?height=200&width=200'
  },
  {
    id: 2,
    name: 'Denim Jeans',
    category: 'Bottoms',
    price: 79.99,
    stock: 23,
    sku: 'JN-002',
    image: '/placeholder.svg?height=200&width=200'
  },
  {
    id: 3,
    name: 'Floral Summer Dress',
    category: 'Dresses',
    price: 89.99,
    stock: 12,
    sku: 'DR-003',
    image: '/placeholder.svg?height=200&width=200'
  },
  {
    id: 4,
    name: 'Leather Handbag',
    category: 'Accessories',
    price: 149.99,
    stock: 8,
    sku: 'HB-004',
    image: '/placeholder.svg?height=200&width=200'
  },
  {
    id: 5,
    name: 'Striped Polo Shirt',
    category: 'Tops',
    price: 39.99,
    stock: 31,
    sku: 'PS-005',
    image: '/placeholder.svg?height=200&width=200'
  },
  {
    id: 6,
    name: 'Black Sneakers',
    category: 'Accessories',
    price: 99.99,
    stock: 0,
    sku: 'SN-006',
    image: '/placeholder.svg?height=200&width=200'
  }
])

// Computed properties
const filteredItems = computed(() => {
  let filtered = items.value

  // Filter by category
  if (selectedCategory.value !== 'All Items') {
    filtered = filtered.filter(item => item.category === selectedCategory.value)
  }

  // Filter by search query
  if (searchQuery.value) {
    filtered = filtered.filter(item =>
      item.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }

  // Sort items
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'stock':
        return b.stock - a.stock
      case 'price':
        return b.price - a.price
      default:
        return 0
    }
  })

  return filtered
})

// Methods
const addNewItem = () => {
  const item = {
    id: Date.now(),
    ...newItem.value,
    sku: `${newItem.value.category.substring(0, 2).toUpperCase()}-${String(Date.now()).slice(-3)}`,
    image: `/placeholder.svg?height=200&width=200&query=${newItem.value.name}`
  }
  
  items.value.push(item)
  
  // Reset form
  newItem.value = {
    name: '',
    category: '',
    price: 0,
    stock: 0
  }
  
  showAddModal.value = false
}

const openItemDetail = (item) => {
  selectedItem.value = item
}
</script>

<style scoped>
/* Additional custom styles if needed */
</style>