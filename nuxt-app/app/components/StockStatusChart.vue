<template>
  <div class="card-glass p-6">
    <h3 class="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path>
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path>
      </svg>
      <span>Stock Status Distribution</span>
    </h3>
    <div class="h-64 flex items-center justify-center">
      <Doughnut :data="chartData" :options="chartOptions" />
    </div>
    <div class="flex justify-center space-x-6 mt-4">
      <div v-for="(item, index) in legendItems" :key="item.label" class="flex items-center space-x-2">
        <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: item.color }"></div>
        <span class="text-sm text-gray-300">{{ item.label }}: {{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps({
  stockStatusData: {
    type: Object,
    default: () => ({
      inStock: 0,
      lowStock: 0,
      outOfStock: 0
    })
  }
})

const chartData = computed(() => {
  return {
    labels: ['In Stock', 'Low Stock', 'Out of Stock'],
    datasets: [{
      data: [
        props.stockStatusData.inStock,
        props.stockStatusData.lowStock,
        props.stockStatusData.outOfStock
      ],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',  // green
        'rgba(251, 191, 36, 0.8)', // amber
        'rgba(239, 68, 68, 0.8)'   // red
      ],
      borderColor: [
        'rgba(34, 197, 94, 1)',
        'rgba(251, 191, 36, 1)',
        'rgba(239, 68, 68, 1)'
      ],
      borderWidth: 2,
      hoverBackgroundColor: [
        'rgba(34, 197, 94, 0.9)',
        'rgba(251, 191, 36, 0.9)',
        'rgba(239, 68, 68, 0.9)'
      ]
    }]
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
        label: function(context) {
          const label = context.label || '';
          const value = context.parsed || 0;
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
          return `${label}: ${value} (${percentage}%)`;
        }
      }
    }
  },
  cutout: '60%'
}

const legendItems = computed(() => {
  const total = props.stockStatusData.inStock + props.stockStatusData.lowStock + props.stockStatusData.outOfStock;
  return [
    {
      label: 'In Stock',
      value: props.stockStatusData.inStock,
      color: 'rgba(34, 197, 94, 1)'
    },
    {
      label: 'Low Stock',
      value: props.stockStatusData.lowStock,
      color: 'rgba(251, 191, 36, 1)'
    },
    {
      label: 'Out of Stock',
      value: props.stockStatusData.outOfStock,
      color: 'rgba(239, 68, 68, 1)'
    }
  ];
})
</script>