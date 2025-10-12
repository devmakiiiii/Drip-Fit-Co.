<template>
  <div class="card-glass p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-white flex items-center space-x-2">
        <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span>Critical Stock Items</span>
      </h3>
      <div class="flex items-center space-x-2">
        <span class="text-sm text-gray-400">{{ criticalItems.length }} items</span>
      </div>
    </div>

    <!-- Critical Items List -->
    <div v-if="criticalItems.length > 0" class="space-y-3 max-h-80 overflow-y-auto">
      <div
        v-for="item in criticalItems"
        :key="item.id"
        class="flex items-center justify-between p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
      >
        <div class="flex items-center space-x-3 flex-1 min-w-0">
          <!-- Item Image -->
          <div class="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
            <img
              v-if="item.primaryImage"
              :src="item.primaryImage.url"
              :alt="item.name"
              class="w-full h-full object-cover"
            />
            <svg v-else class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
          </div>

          <!-- Item Details -->
          <div class="flex-1 min-w-0">
            <h4 class="text-sm font-medium text-white truncate">{{ item.name }}</h4>
            <p class="text-xs text-gray-400 truncate">
              {{ item.category.name }} • {{ item.sku }}
            </p>
          </div>
        </div>

        <!-- Stock Status -->
        <div class="flex items-center space-x-2 flex-shrink-0">
          <div class="text-right">
            <div class="text-sm font-semibold text-red-300">
              {{ item.currentStock }}/{{ item.minStock }}
            </div>
            <div class="text-xs text-gray-400">{{ item.unit }}</div>
          </div>
          <div class="w-2 h-2 bg-red-400 rounded-full"></div>
        </div>
      </div>
    </div>

    <!-- No Critical Items -->
    <div v-else class="text-center py-8">
      <svg class="w-12 h-12 text-green-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <p class="text-green-400 text-sm font-medium">No critical stock issues!</p>
      <p class="text-gray-400 text-xs mt-1">All items are above critical levels.</p>
    </div>

    <!-- Summary Stats -->
    <div v-if="criticalItems.length > 0" class="mt-4 pt-4 border-t border-white/10">
      <div class="grid grid-cols-2 gap-4 text-center">
        <div>
          <div class="text-lg font-bold text-red-300">{{ outOfStockCount }}</div>
          <div class="text-xs text-gray-400">Out of Stock</div>
        </div>
        <div>
          <div class="text-lg font-bold text-amber-300">{{ criticalLowCount }}</div>
          <div class="text-xs text-gray-400">Critical Low</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  lowStockAlerts: {
    type: Array,
    default: () => []
  }
})

// Filter for critical items (out of stock or severity = critical)
const criticalItems = computed(() => {
  return props.lowStockAlerts.filter(item =>
    item.severity === 'critical' || item.currentStock === 0
  )
})

// Summary stats
const outOfStockCount = computed(() => {
  return criticalItems.value.filter(item => item.currentStock === 0).length
})

const criticalLowCount = computed(() => {
  return criticalItems.value.filter(item => item.currentStock > 0 && item.severity === 'critical').length
})
</script>