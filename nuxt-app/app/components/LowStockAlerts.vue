<template>
  <div class="card-glass p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-white flex items-center space-x-2">
        <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
        </svg>
        <span>Low Stock Alerts</span>
      </h3>
      <div class="flex items-center space-x-2">
        <span class="text-sm text-gray-400">{{ alerts.length }} items</span>
        <button
          @click="refreshAlerts"
          :disabled="isLoading"
          class="text-gray-400 hover:text-white transition-colors duration-200 disabled:opacity-50"
        >
          <svg class="w-4 h-4" :class="{ 'animate-spin': isLoading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="space-y-3">
      <div v-for="n in 3" :key="n" class="flex items-center space-x-3 p-3 bg-gray-800/30 rounded-lg animate-pulse">
        <div class="w-10 h-10 bg-gray-700 rounded-lg"></div>
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-gray-700 rounded w-3/4"></div>
          <div class="h-3 bg-gray-700 rounded w-1/2"></div>
        </div>
        <div class="w-16 h-6 bg-gray-700 rounded"></div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-8">
      <svg class="w-12 h-12 text-red-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <p class="text-red-400 text-sm">{{ error }}</p>
      <button @click="refreshAlerts" class="mt-2 text-sm text-gray-400 hover:text-white underline">
        Try again
      </button>
    </div>

    <!-- No Alerts -->
    <div v-else-if="alerts.length === 0" class="text-center py-8">
      <svg class="w-12 h-12 text-green-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <p class="text-green-400 text-sm font-medium">All items are well stocked!</p>
      <p class="text-gray-400 text-xs mt-1">No low stock alerts at this time.</p>
    </div>

    <!-- Alerts List -->
    <div v-else class="space-y-3 max-h-80 overflow-y-auto">
      <div
        v-for="alert in alerts.slice(0, 5)"
        :key="alert.id"
        class="flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 hover:bg-white/5 group"
        :class="{
          'bg-red-500/10 border border-red-500/20': alert.severity === 'critical',
          'bg-amber-500/10 border border-amber-500/20': alert.severity === 'warning',
          'bg-blue-500/10 border border-blue-500/20': alert.severity === 'info'
        }"
      >
        <!-- Item Image -->
        <div class="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
          <img
            v-if="alert.primaryImage"
            :src="alert.primaryImage.url"
            :alt="alert.name"
            class="w-full h-full object-cover"
          />
          <svg v-else class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
        </div>

        <!-- Item Details -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <h4 class="text-sm font-medium text-white truncate group-hover:text-accent-300 transition-colors">
              {{ alert.name }}
            </h4>
            <span
              class="px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0 ml-2"
              :class="{
                'bg-red-500/20 text-red-300': alert.severity === 'critical',
                'bg-amber-500/20 text-amber-300': alert.severity === 'warning',
                'bg-blue-500/20 text-blue-300': alert.severity === 'info'
              }"
            >
              {{ alert.currentStock }}/{{ alert.minStock }}
            </span>
          </div>
          <div class="flex items-center justify-between mt-1">
            <p class="text-xs text-gray-400 truncate">
              {{ alert.category.name }} • {{ alert.sku }}
            </p>
            <span class="text-xs text-gray-500 flex-shrink-0">
              {{ alert.unit }}
            </span>
          </div>
        </div>

        <!-- Severity Indicator -->
        <div class="flex-shrink-0">
          <div
            class="w-2 h-2 rounded-full"
            :class="{
              'bg-red-400': alert.severity === 'critical',
              'bg-amber-400': alert.severity === 'warning',
              'bg-blue-400': alert.severity === 'info'
            }"
          ></div>
        </div>
      </div>

      <!-- Show More Link -->
      <div v-if="alerts.length > 5" class="text-center pt-2">
        <button class="text-sm text-accent-400 hover:text-accent-300 underline">
          View all {{ alerts.length }} alerts
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  refreshTrigger: {
    type: Number,
    default: 0
  }
})

// Reactive data
const alerts = ref([])
const isLoading = ref(false)
const error = ref('')

// API base URL
const API_BASE = '/api'

// Fetch low stock alerts
const fetchLowStockAlerts = async () => {
  try {
    isLoading.value = true
    error.value = ''

    console.log('=== LOW STOCK ALERTS FETCH START ===')
    console.log('fetchLowStockAlerts: API_BASE:', API_BASE)
    console.log('fetchLowStockAlerts: Full URL:', `${API_BASE}/reports/low-stock`)
    console.log('fetchLowStockAlerts: Checking localStorage for authToken...')

    const authToken = localStorage.getItem('authToken')
    console.log('fetchLowStockAlerts: authToken exists:', !!authToken)
    console.log('fetchLowStockAlerts: authToken length:', authToken ? authToken.length : 0)
    console.log('fetchLowStockAlerts: authToken prefix:', authToken ? authToken.substring(0, 20) + '...' : 'NO TOKEN')

    const headers = {
      'Content-Type': 'application/json'
    }

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`
      console.log('fetchLowStockAlerts: Added Authorization header')
    } else {
      console.log('fetchLowStockAlerts: WARNING - No auth token found, request will likely fail with 401')
    }

    console.log('fetchLowStockAlerts: Final headers:', Object.keys(headers))

    const response = await $fetch(`${API_BASE}/reports/low-stock`, {
      headers
    })

    console.log('fetchLowStockAlerts: Response received')
    console.log('fetchLowStockAlerts: Response status would be logged by $fetch')

    if (response.success) {
      alerts.value = response.data.alerts || []
      console.log('fetchLowStockAlerts: Successfully loaded', alerts.value.length, 'alerts')
    } else {
      console.log('fetchLowStockAlerts: Response success is false:', response)
      throw new Error(response.message || 'Failed to fetch low stock alerts')
    }

    console.log('=== LOW STOCK ALERTS FETCH END (SUCCESS) ===')
  } catch (err) {
    console.error('=== LOW STOCK ALERTS FETCH ERROR ===')
    console.error('Failed to fetch low stock alerts:', err)
    console.error('Error type:', err.constructor.name)
    console.error('Error message:', err.message)
    console.error('Error status:', err?.status || err?.statusCode)
    console.error('Error response:', err?.response || err?.data)
    error.value = err.message || 'Failed to load low stock alerts'
    alerts.value = []
    console.log('=== LOW STOCK ALERTS FETCH END (ERROR) ===')
  } finally {
    isLoading.value = false
  }
}

// Refresh alerts
const refreshAlerts = () => {
  fetchLowStockAlerts()
}

// Watch for refresh trigger
watch(() => props.refreshTrigger, () => {
  fetchLowStockAlerts()
})

// Initialize on mount
onMounted(() => {
  fetchLowStockAlerts()
})
</script>