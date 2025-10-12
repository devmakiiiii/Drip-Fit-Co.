<template>
  <div class="card-glass p-6">
    <h3 class="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
      </svg>
      <span>Top Items by Value</span>
    </h3>
    <div class="h-64">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>

<script setup>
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
  return {
    labels: props.topItems.map(item => item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name),
    datasets: [{
      label: 'Value ($)',
      data: props.topItems.map(item => item.totalValue),
      backgroundColor: 'rgba(59, 130, 246, 0.6)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 1,
      borderRadius: 4,
      borderSkipped: false,
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleColor: 'white',
      bodyColor: 'white',
      borderColor: 'rgba(59, 130, 246, 0.5)',
      borderWidth: 1,
      callbacks: {
        title: function(context) {
          const item = props.topItems[context[0].dataIndex];
          return item ? item.name : '';
        },
        label: function(context) {
          const item = props.topItems[context.dataIndex];
          const value = context.parsed.y;
          return `Value: $${value.toLocaleString()}`;
        },
        afterLabel: function(context) {
          const item = props.topItems[context.dataIndex];
          return `Stock: ${item.currentStock} ${item.unit || 'units'}`;
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(255, 255, 255, 0.1)'
      },
      ticks: {
        color: 'rgba(255, 255, 255, 0.7)',
        font: {
          size: 12
        },
        callback: function(value) {
          return '$' + value.toLocaleString();
        }
      }
    },
    x: {
      grid: {
        color: 'rgba(255, 255, 255, 0.1)'
      },
      ticks: {
        color: 'rgba(255, 255, 255, 0.7)',
        font: {
          size: 10
        },
        maxRotation: 45,
        minRotation: 45
      }
    }
  }
}
</script>