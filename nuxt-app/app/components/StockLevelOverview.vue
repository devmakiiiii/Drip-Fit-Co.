<template>
  <div class="card-glass p-6">
    <h3 class="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
      </svg>
      <span>Stock Level Overview</span>
    </h3>
    <div class="h-64">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
    <div class="flex justify-center space-x-6 mt-4">
      <div v-for="(item, index) in legendItems" :key="item.label" class="flex items-center space-x-2">
        <div class="w-3 h-3 rounded" :style="{ backgroundColor: item.color }"></div>
        <span class="text-sm text-gray-300">{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const props = defineProps({
  topItems: {
    type: Array,
    default: () => []
  }
})

const chartData = computed(() => {
  // Take top 8 items for the chart
  const items = props.topItems.slice(0, 8)

  return {
    labels: items.map(item => item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name),
    datasets: [
      {
        label: 'Current Stock',
        data: items.map(item => item.currentStock),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
      },
      {
        label: 'Min Stock',
        data: items.map(item => item.minStock),
        backgroundColor: 'rgba(251, 191, 36, 0.8)',
        borderColor: 'rgba(251, 191, 36, 1)',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false // We'll use custom legend below
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleColor: 'white',
      bodyColor: 'white',
      borderColor: 'rgba(147, 51, 234, 0.5)',
      borderWidth: 1,
      callbacks: {
        title: function(context) {
          return props.topItems[context[0].dataIndex]?.name || ''
        },
        label: function(context) {
          const item = props.topItems[context.dataIndex]
          const label = context.dataset.label || ''
          const value = context.parsed.y
          const unit = item?.categoryName ? ` ${item.unit}` : ''
          return `${label}: ${value}${unit}`
        }
      }
    }
  },
  scales: {
    x: {
      ticks: {
        color: 'rgba(255, 255, 255, 0.7)',
        font: {
          size: 11
        },
        maxRotation: 45,
        minRotation: 45
      },
      grid: {
        color: 'rgba(255, 255, 255, 0.1)'
      }
    },
    y: {
      beginAtZero: true,
      ticks: {
        color: 'rgba(255, 255, 255, 0.7)',
        font: {
          size: 11
        }
      },
      grid: {
        color: 'rgba(255, 255, 255, 0.1)'
      }
    }
  },
  interaction: {
    mode: 'index',
    intersect: false,
  },
  animation: {
    duration: 1000,
    easing: 'easeOutQuart'
  }
}

const legendItems = [
  {
    label: 'Current Stock',
    color: 'rgba(34, 197, 94, 1)'
  },
  {
    label: 'Min Stock',
    color: 'rgba(251, 191, 36, 1)'
  }
]
</script>