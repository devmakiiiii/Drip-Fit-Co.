<template>
  <div v-if="isAuthenticated" class="min-h-screen w-screen overflow-auto relative" style="background: linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.9) 50%, rgba(15, 23, 42, 0.85) 100%), url('/images/download.jpg'); background-size: cover; background-position: center; background-repeat: no-repeat; background-attachment: fixed;">
    <!-- Animated background overlay - Drip Fit Co. Branding -->
    <div class="absolute inset-0 bg-gradient-to-br from-primary-900/30 via-secondary-900/20 to-accent-900/25 animate-pulse"></div>

    <!-- Subtle pattern overlay -->
    <div class="absolute inset-0 opacity-5" style="background-image: radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 2px, transparent 2px), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 2px, transparent 2px); background-size: 50px 50px;"></div>

    <div class="relative z-10">
      <InventorySystem @logout="handleLogout" />
    </div>
  </div>

  <Login v-else @login-success="handleLoginSuccess" />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import InventorySystem from '~/components/inventory-system.vue'
import Login from '~/components/login.vue'

// Authentication state
const isAuthenticated = ref(false)

// API base URL
const API_BASE = '/api'

// Handle successful login
const handleLoginSuccess = () => {
  isAuthenticated.value = true
}

// Handle logout
const handleLogout = () => {
  isAuthenticated.value = false
}

// Check authentication on mount
onMounted(async () => {
  const token = localStorage.getItem('authToken')
  const userData = localStorage.getItem('user')

  console.log('=== CLIENT AUTH CHECK START ===')
  console.log('Client auth: token present:', !!token)
  console.log('Client auth: token length:', token ? token.length : 0)
  console.log('Client auth: token prefix:', token ? token.substring(0, 20) + '...' : 'none')
  console.log('Client auth: userData present:', !!userData)

  if (token && userData) {
    try {
      console.log('Client auth: Attempting to verify token via /api/categories')
      // Verify token is still valid
      const response = await fetch(`${API_BASE}/categories`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('Client auth: Response status:', response.status)
      console.log('Client auth: Response ok:', response.ok)

      if (response.ok) {
        isAuthenticated.value = true
      } else {
        // Token invalid, clear storage
        localStorage.removeItem('authToken')
        localStorage.removeItem('user')
        localStorage.removeItem('refreshToken')
      }
    } catch (error) {
      // Token invalid, clear storage
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      localStorage.removeItem('refreshToken')
    }
  }
  // If no valid auth, isAuthenticated remains false and login component will show
})
</script>
