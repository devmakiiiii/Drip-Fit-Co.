<template>
  <div class="login-bg min-h-screen w-screen overflow-auto relative">
    <!-- Animated background overlay - Drip Fit Co. Branding -->
    <div class="absolute inset-0 bg-gradient-to-br from-primary-900/30 via-secondary-900/20 to-accent-900/25 animate-pulse"></div>

    <!-- Subtle pattern overlay -->
    <div class="absolute inset-0 opacity-5" style="background-image: radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 2px, transparent 2px), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 2px, transparent 2px); background-size: 50px 50px;"></div>

    <div class="relative z-10 flex items-center justify-center min-h-screen p-4">
      <div class="bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-lg w-full max-w-md mx-4">
        <div class="text-center mb-6">
          <div class="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border-2 border-primary-200 overflow-hidden">
            <img src="/images/logo.png" alt="DRIP FIT CO. Logo" class="w-24 h-24 rounded-full object-cover" />
          </div>
          <h2 class="text-2xl md:text-4xl font-bold text-gray-900" style="font-family: 'Creepster', cursive; color: #000000; text-shadow: 3px 3px 6px rgba(0,0,0,0.4);">DRIP FIT CO.</h2>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-6">
          <!-- Error display -->
          <div v-if="loginError" class="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
            <p class="text-red-400 text-sm">{{ loginError }}</p>
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Email Address</label>
            <input
              v-model="loginEmail"
              type="email"
              required
              placeholder="Enter your email"
              class="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200"
              :disabled="isLoggingIn"
            />
          </div>

          <div class="relative">
            <label class="block text-sm font-semibold text-gray-900 mb-2">Password</label>
            <input
              v-model="loginPassword"
              :type="showPassword ? 'text' : 'password'"
              required
              placeholder="Enter your password"
              class="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200"
              :disabled="isLoggingIn"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
              :disabled="isLoggingIn"
            >
              <svg v-if="showPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
              </svg>
              <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
              </svg>
            </button>
          </div>

          <button
            type="submit"
            :disabled="isLoggingIn || !loginEmail || !loginPassword"
            class="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2"
          >
            <svg v-if="isLoggingIn" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <span>{{ isLoggingIn ? 'Signing in...' : 'Sign In' }}</span>
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Demo Accounts:
          </p>
          <div class="mt-2 space-y-1 text-xs text-gray-500">
            <p><strong>Admin:</strong> admin@example.com / password</p>
            <p><strong>Manager:</strong> manager@example.com / password</p>
            <p><strong>User:</strong> user@example.com / password</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-bg {
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.9) 50%, rgba(15, 23, 42, 0.85) 100%), url('/images/download.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}
</style>

<script setup>
import { ref } from 'vue'

// Reactive data
const loginEmail = ref('')
const loginPassword = ref('')
const loginError = ref('')
const isLoggingIn = ref(false)
const showPassword = ref(false)

// API base URL
const API_BASE = '/api'

// Authentication functions
const login = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Login failed')
    }

    // Extract user data and tokens
    const { accessToken, refreshToken, ...userData } = data.data

    // Store in localStorage
    localStorage.setItem('authToken', accessToken)
    localStorage.setItem('user', JSON.stringify(userData))
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken)
    }

    return data
  } catch (error) {
    throw error
  }
}

const handleLogin = async () => {
  // Clear previous errors
  loginError.value = ''

  // Basic validation
  if (!loginEmail.value || !loginPassword.value) {
    loginError.value = 'Please enter both email and password'
    return
  }

  if (!loginEmail.value.includes('@')) {
    loginError.value = 'Please enter a valid email address'
    return
  }

  try {
    isLoggingIn.value = true

    await login(loginEmail.value, loginPassword.value)

    // Clear form
    loginEmail.value = ''
    loginPassword.value = ''

    // Emit login success event to parent
    emit('loginSuccess')

  } catch (error) {
    console.error('Login failed:', error)
    loginError.value = error.message || 'Login failed. Please check your credentials and try again.'
  } finally {
    isLoggingIn.value = false
  }
}

// Define emits
const emit = defineEmits(['loginSuccess'])
</script>