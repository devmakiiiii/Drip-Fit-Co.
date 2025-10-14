<template>
  <div class="min-h-screen overflow-y-auto relative">
    <!-- Full Page Loading Overlay -->
    <div v-if="isItemOperationLoading" class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-gray-900/95 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-2xl">
        <div class="flex flex-col items-center space-y-4">
          <div class="relative">
            <div class="w-12 h-12 border-4 border-accent-500/30 border-t-accent-500 rounded-full animate-spin"></div>
            <div class="absolute inset-0 w-12 h-12 border-4 border-transparent border-t-secondary-500 rounded-full animate-spin" style="animation-direction: reverse; animation-duration: 1.5s;"></div>
          </div>
          <div class="text-center">
            <h3 class="text-xl font-semibold text-white mb-2">Processing...</h3>
            <p class="text-gray-400">Please wait while we process your request</p>
          </div>
        </div>
      </div>
    </div>
      <!-- Error Alert -->
      <div v-if="error" class="fixed top-4 right-4 bg-red-500/95 backdrop-blur-xl border border-red-400/50 text-white px-4 py-3 rounded-xl shadow-lg z-50 animate-fade-in max-w-sm">
        <div class="flex items-start space-x-3">
          <svg class="w-5 h-5 text-red-300 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
          </svg>
          <div class="flex-1">
            <p class="font-medium">{{ error }}</p>
          </div>
          <button @click="error = ''" class="text-red-300 hover:text-white transition-colors duration-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Success Alert -->
      <div v-if="success" class="fixed top-4 right-4 bg-green-500/95 backdrop-blur-xl border border-green-400/50 text-white px-4 py-3 rounded-xl shadow-lg z-50 animate-fade-in max-w-sm">
        <div class="flex items-start space-x-3">
          <svg class="w-5 h-5 text-green-300 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <div class="flex-1">
            <p class="font-medium">{{ success }}</p>
          </div>
          <button @click="success = ''" class="text-green-300 hover:text-white transition-colors duration-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Low Stock Alert - Centered -->
      <div v-if="lowStockAlerts.length > 0 && !showLowStockAlertDismissed" class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-40 animate-fade-in">
        <div class="bg-amber-500/95 backdrop-blur-xl rounded-2xl p-8 border border-amber-400/50 text-white shadow-2xl max-w-md mx-4">
          <div class="flex flex-col items-center space-y-4 text-center">
            <div class="w-16 h-16 bg-amber-600/20 rounded-full flex items-center justify-center">
              <AlertTriangle class="w-8 h-8 text-amber-300" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-white mb-2">Low Stock Alert</h3>
              <p class="text-amber-100 mb-4">
                {{ lowStockAlerts.length }} item{{ lowStockAlerts.length > 1 ? 's' : '' }} {{ lowStockAlerts.length > 1 ? 'are' : 'is' }} running low on stock
              </p>
              <div class="space-y-2 max-h-32 overflow-y-auto">
                <div v-for="alert in lowStockAlerts.slice(0, 5)" :key="alert.id" class="text-sm text-amber-200 bg-amber-600/20 rounded-lg p-2">
                  <strong>{{ alert.name }}</strong>
                </div>
                <div v-if="lowStockAlerts.length > 5" class="text-xs text-amber-300">
                  ...and {{ lowStockAlerts.length - 5 }} more items
                </div>
              </div>
            </div>
            <div class="flex space-x-3 pt-4">
              <button @click="dismissLowStockAlert" class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors duration-200">
                Dismiss
              </button>
              <button @click="goToLowStockCategory" class="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors duration-200">
                View Items
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Header -->
      <header class="relative overflow-visible bg-gray-900/80 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 py-4 md:py-5 z-10">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3 md:space-x-4">
            <!-- Mobile Menu Button -->
            <button
              @click="showMobileSidebar = !showMobileSidebar"
              class="md:hidden w-10 h-10 flex items-center justify-center text-white hover:bg-white/10 rounded-lg transition-colors duration-200"
              aria-label="Toggle mobile menu"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path v-if="!showMobileSidebar" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>

            <div class="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-accent-400 to-secondary-500 rounded-2xl flex items-center justify-center overflow-hidden shadow-lg border border-primary-300">
              <img src="/images/logo.png" alt="DRIP FIT CO. Logo" class="w-9 h-9 md:w-12 md:h-12 rounded-2xl object-cover" />
            </div>
            <div>
              <h1 class="text-2xl md:text-3xl font-bold text-white" style="font-family: 'Creepster', cursive; text-shadow: 0 0 20px rgba(147, 51, 234, 0.5);">DRIP FIT CO.</h1>
            </div>
          </div>
          <div class="flex items-center space-x-2 md:space-x-4">
            <div class="relative">
              <Search class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
              <input
                v-model="searchQuery"
                @input="debouncedSearch"
                type="text"
                placeholder="Search inventory..."
                class="input-modern pl-14 pr-4 py-3 w-full md:w-80 focus:ring-accent-400 focus-ring"
                aria-label="Search inventory items"
                role="searchbox"
              />
            </div>
            <!-- Management Dropdown -->
            <div class="relative">
              <button
                @click="toggleManagementDropdown"
                class="btn-secondary flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 text-sm md:text-base"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"></path>
                </svg>
                <span class="hidden sm:inline">Management</span>
                <span class="sm:hidden">Manage</span>
                <svg class="w-4 h-4 transition-transform duration-200" :class="{ 'rotate-180': showManagementDropdown }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="showManagementDropdown"
                class="absolute right-0 mt-2 w-56 bg-gray-800/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl z-50 animate-fade-in"
                @click.stop
              >
                <div class="p-2">
                  <button
                    v-if="canManageItems"
                    @click="showAddModal = true; showManagementDropdown = false"
                    class="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200"
                  >
                    <Plus class="w-4 h-4" />
                    <span>Add Item</span>
                  </button>

                  <button
                    v-if="canManageItems"
                    @click="openStockInModal(); showManagementDropdown = false"
                    class="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                    </svg>
                    <span>Stock Transaction</span>
                  </button>

                  <div class="border-t border-white/10 my-2"></div>

                  <button
                    v-if="canManageCategories"
                    @click="showAddCategoryModal = true; showManagementDropdown = false"
                    class="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200"
                  >
                    <Plus class="w-4 h-4" />
                    <span>Add Category</span>
                  </button>

                  <button
                    v-if="canManageCategories"
                    @click="showEditCategoryModal = true; showManagementDropdown = false"
                    class="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    <span>Edit Category</span>
                  </button>

                  <button
                    v-if="canManageCategories"
                    @click="showDeleteCategoryModal = true; showManagementDropdown = false"
                    :disabled="!deletableCategories.length"
                    class="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <X class="w-4 h-4" />
                    <span>Delete Category</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- User Dropdown -->
            <div class="relative">
              <button
                @click="toggleUserDropdown"
                class="btn-secondary flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 text-sm md:text-base"
              >
                <div class="flex items-center space-x-2">
                  <div class="w-6 h-6 bg-gradient-to-br from-accent-400 to-secondary-500 rounded-full flex items-center justify-center">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                  </div>
                  <div class="hidden sm:block text-left">
                    <div class="text-xs text-gray-300">{{ user?.name || 'User' }}</div>
                    <div class="text-xs text-gray-400 capitalize">{{ user?.role || 'user' }}</div>
                  </div>
                </div>
                <svg class="w-4 h-4 transition-transform duration-200" :class="{ 'rotate-180': showUserDropdown }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="showUserDropdown"
                class="absolute right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl z-50 animate-fade-in"
                @click.stop
              >
                <div class="p-3 border-b border-white/10">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-gradient-to-br from-accent-400 to-secondary-500 rounded-full flex items-center justify-center">
                      <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                    </div>
                    <div>
                      <div class="text-sm font-medium text-white">{{ user?.name || 'User' }}</div>
                      <div class="text-xs text-gray-400 capitalize">{{ user?.role || 'user' }}</div>
                    </div>
                  </div>
                </div>
                <div class="p-2">
                  <button
                    @click="handleLogout"
                    class="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                    </svg>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

        <div class="flex flex-1 min-h-0">
          <!-- Mobile Sidebar Overlay -->
          <div
            v-if="showMobileSidebar"
            class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            @click="showMobileSidebar = false"
          ></div>

          <!-- Sidebar -->
          <aside class="fixed md:relative top-0 left-0 z-50 w-64 h-screen md:h-auto bg-gray-900/95 md:bg-gray-900/80 backdrop-blur-xl border-r border-white/10 transform -translate-x-full md:translate-x-0 transition-transform duration-300 ease-in-out md:min-h-screen"
                 :class="{ 'translate-x-0': showMobileSidebar }">
            <nav class="p-4 md:p-6 space-y-3 h-full overflow-y-auto">
              <button
                @click="selectedCategory = 'All Items'; selectedCategoryId = null; handleCategoryChange(); showMobileSidebar = false"
                :class="[
                  'w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 transition-all duration-200 group',
                  selectedCategory === 'All Items'
                    ? 'bg-gradient-to-r from-accent-600/20 to-secondary-600/20 text-accent-300 border border-accent-500/30'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                ]"
                :aria-pressed="selectedCategory === 'All Items'"
                aria-label="Show all items"
              >
                <Package class="w-5 h-5 group-hover:scale-110 transition-transform duration-200" aria-hidden="true" />
                <span class="font-medium">All Items</span>
                <span v-if="!isLoading" class="ml-auto text-sm bg-white/10 text-gray-300 px-3 py-1 rounded-full border border-white/10" aria-label="{{ totalItemsInSystem }} items">
                  {{ totalItemsInSystem }}
                </span>
                <span v-else class="ml-auto text-sm bg-white/10 text-gray-300 px-3 py-1 rounded-full border border-white/10">
                  ...
                </span>
              </button>

              <!-- Special "Needs Restock" category -->
              <button
                v-if="stats[0].value !== '0'"
                @click="selectedCategory = 'Needs Restock'; selectedCategoryId = null; handleCategoryChange(); showMobileSidebar = false"
                :class="[
                  'w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 transition-all duration-200 group border border-red-500/30',
                  selectedCategory === 'Needs Restock'
                    ? 'bg-gradient-to-r from-red-600/20 to-red-600/20 text-red-300'
                    : 'text-red-300 hover:bg-red-500/10 hover:text-red-200'
                ]"
                :aria-pressed="selectedCategory === 'Needs Restock'"
                aria-label="Show items needing restock"
              >
                <AlertTriangle class="w-5 h-5 group-hover:scale-110 transition-transform duration-200 text-red-400" aria-hidden="true" />
                <span class="font-medium">Needs Restock</span>
                <span class="ml-auto text-sm bg-red-500/20 text-red-300 px-3 py-1 rounded-full border border-red-500/30">
                  {{ stats[0].value }}
                </span>
              </button>

              <button
                v-for="category in categoriesWithLowStock"
                :key="category.id"
                @click="selectedCategory = category.name; selectedCategoryId = category.id; handleCategoryChange(); showMobileSidebar = false"
                :class="[
                  'w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 transition-all duration-200 group',
                  selectedCategory === category.name
                    ? 'bg-gradient-to-r from-accent-600/20 to-secondary-600/20 text-accent-300 border border-accent-500/30'
                    : category.hasLowStock
                      ? 'text-amber-300 hover:bg-amber-500/10 hover:text-amber-200 border border-amber-500/20'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                ]"
              >
                <Package class="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                <span class="font-medium">{{ category.name }}</span>
                <div class="ml-auto flex items-center space-x-2">
                  <AlertTriangle v-if="category.hasLowStock" class="w-4 h-4 text-amber-400" />
                  <span :class="[
                    'text-sm px-3 py-1 rounded-full border',
                    category.hasLowStock
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-white/10 text-gray-300 border-white/10'
                  ]">
                    {{ category._count?.items || 0 }}
                  </span>
                </div>
              </button>
            </nav>
          </aside>

        <!-- Main Content -->
        <main class="flex-1 p-4 md:p-6 md:ml-0">
          <!-- Loading State -->
          <div v-if="isLoading" class="py-12">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div v-for="n in 8" :key="n" class="skeleton-card p-5">
                <div class="aspect-square bg-gray-700/50 rounded-xl mb-4 skeleton"></div>
                <div class="space-y-3">
                  <div class="h-5 bg-gray-700/50 rounded skeleton"></div>
                  <div class="h-4 bg-gray-700/50 rounded w-3/4 skeleton"></div>
                  <div class="flex justify-between items-center">
                    <div class="h-6 bg-gray-700/50 rounded w-16 skeleton"></div>
                    <div class="h-6 bg-gray-700/50 rounded w-20 skeleton"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Error State -->
          <div v-else-if="error && !items.length" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p class="text-red-800">{{ error }}</p>
            <button
              @click="initializeData"
              class="mt-2 text-red-600 hover:text-red-800 underline"
            >
              Try again
            </button>
          </div>

          <!-- Content -->
          <div v-else>
            <!-- Stats Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-12">
              <div
                v-for="stat in stats"
                :key="stat.title"
                class="card-glass-hover p-6 relative overflow-hidden group animate-fade-in"
              >
                <!-- Animated background gradient - Drip Fit Co. Branding -->
                <div class="absolute inset-0 bg-gradient-to-br from-accent-600/10 via-secondary-600/5 to-primary-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <!-- Decorative elements -->
                <div class="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-6 translate-x-6"></div>
                <div class="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-accent-500/10 to-transparent rounded-full translate-y-4 -translate-x-4"></div>

                <div class="relative z-10 flex items-center justify-between">
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-300 mb-2">{{ stat.title }}</p>
                    <div class="flex items-center space-x-2 mb-1">
                      <p class="text-3xl font-bold text-white tracking-tight">{{ stat.value }}</p>
                      <span :class="[
                        'text-sm font-medium px-2 py-1 rounded-full',
                        stat.change.startsWith('+') ? 'bg-green-500/20 text-green-400' :
                        stat.change.startsWith('-') ? 'bg-red-500/20 text-red-400' :
                        'bg-gray-500/20 text-gray-400'
                      ]">
                        {{ stat.change }}
                      </span>
                    </div>
                  </div>
                  <div class="relative">
                    <div :class="[
                      'w-14 h-14 rounded-2xl flex items-center justify-center relative overflow-hidden',
                      stat.bgColor,
                      stat.urgent ? 'ring-2 ring-red-500/50 animate-pulse' : ''
                    ]">
                      <!-- Icon glow effect -->
                      <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                      <component :is="stat.icon" :class="['w-7 h-7 relative z-10', stat.iconColor]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section Divider -->
            <div class="my-8 border-t border-white/10"></div>

            <!-- Analytics Section Toggle -->
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-white">Analytics Dashboard</h2>
              <div class="flex items-center space-x-3">
                <!-- View Mode Toggle -->
                <div class="flex items-center bg-gray-800/50 rounded-lg p-1 border border-white/10">
                  <button
                    @click="viewMode = 'overview'"
                    :class="[
                      'px-4 py-2 rounded-md text-sm font-medium transition-all duration-200',
                      viewMode === 'overview'
                        ? 'bg-accent-600 text-white shadow-lg'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    ]"
                  >
                    Overview
                  </button>
                  <button
                    @click="viewMode = 'detailed'"
                    :class="[
                      'px-4 py-2 rounded-md text-sm font-medium transition-all duration-200',
                      viewMode === 'detailed'
                        ? 'bg-accent-600 text-white shadow-lg'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    ]"
                  >
                    Detailed
                  </button>
                </div>

                <!-- Analytics Toggle -->
                <button
                  @click="showAnalytics = !showAnalytics"
                  class="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg border border-white/10 transition-all duration-200 group"
                >
                  <svg
                    class="w-5 h-5 text-gray-300 group-hover:text-white transition-colors duration-200"
                    :class="{ 'rotate-180': showAnalytics }"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                  <span class="text-sm text-gray-300 group-hover:text-white transition-colors duration-200">
                    {{ showAnalytics ? 'Hide Analytics' : 'Show Analytics' }}
                  </span>
                </button>
              </div>
            </div>

            <!-- Data Visualization Charts -->
            <div v-if="showAnalytics" class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
              <CategoryDistributionChart :category-distribution="categoryDistribution" />
              <StockStatusChart :stock-status-data="stockStatusDistribution" />
              <TopItemsChart :top-items="topItemsByValue" />
            </div>

            <!-- Stock Level Widgets -->
            <div v-if="viewMode === 'detailed' || showAnalytics" class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
              <LowStockAlerts :refresh-trigger="lowStockRefreshTrigger" />
              <StockLevelOverview :top-items="topItemsByValue" />
              <CriticalStockItems :low-stock-alerts="lowStockAlerts" />
            </div>

            <!-- Filter Panel -->
            <div class="card-glass rounded-2xl overflow-hidden mb-6">
              <div class="p-6">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-lg font-semibold text-white flex items-center space-x-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path>
                    </svg>
                    <span>Filters</span>
                  </h3>
                  <button
                    @click="showFilterPanel = !showFilterPanel"
                    class="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    <svg class="w-5 h-5 transform transition-transform duration-200" :class="{ 'rotate-180': showFilterPanel }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>
                </div>

                <!-- Filter Tags -->
                <div v-if="activeFilters.length > 0" class="flex flex-wrap gap-2 mb-4">
                  <span v-for="filter in activeFilters" :key="filter.key" class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-accent-500/20 text-accent-300 border border-accent-500/30">
                    <span class="font-medium">{{ filter.label }}:</span>
                    <span class="ml-1">{{ filter.value }}</span>
                    <button @click="removeFilter(filter.key)" class="ml-2 hover:bg-accent-500/30 rounded-full p-0.5">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </span>
                  <button @click="clearAllFilters" class="text-sm text-gray-400 hover:text-white underline">
                    Clear all
                  </button>
                </div>

                <!-- Filter Controls -->
                <div v-show="showFilterPanel" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <!-- Category Filter -->
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-2">Categories</label>
                    <div class="relative">
                      <select
                        v-model="tempSelectedCategories"
                        multiple
                        class="input-modern w-full pr-8 focus:ring-accent-400"
                        size="3"
                      >
                        <option v-for="category in categories" :key="category.id" :value="category.id">
                          {{ category.name }}
                        </option>
                      </select>
                      <div class="absolute right-2 top-2 text-gray-400 pointer-events-none">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                  </div>

                  <!-- Stock Status Filter -->
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-2">Stock Status</label>
                    <select
                      v-model="tempStockStatus"
                      class="input-modern w-full focus:ring-accent-400"
                    >
                      <option value="">All Status</option>
                      <option value="in-stock">In Stock</option>
                      <option value="low-stock">Low Stock</option>
                      <option value="out-of-stock">Out of Stock</option>
                    </select>
                  </div>

                  <!-- Price Range Filter -->
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-2">Price Range</label>
                    <div class="flex space-x-2">
                      <input
                        v-model.number="tempPriceRange.min"
                        type="number"
                        step="0.01"
                        placeholder="Min"
                        class="input-modern w-full focus:ring-accent-400"
                      />
                      <input
                        v-model.number="tempPriceRange.max"
                        type="number"
                        step="0.01"
                        placeholder="Max"
                        class="input-modern w-full focus:ring-accent-400"
                      />
                    </div>
                  </div>
                </div>

                <!-- Filter Actions -->
                <div v-show="showFilterPanel" class="flex justify-end space-x-3 mt-4">
                  <button @click="resetFilters" class="btn-secondary">
                    Reset
                  </button>
                  <button @click="applyFilters" class="btn-primary">
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>

            <!-- Inventory Grid -->
            <div class="card-glass rounded-2xl overflow-hidden">
              <div class="p-6 border-b border-white/10">
                <div class="flex items-center justify-between">
                  <h2 class="text-xl font-bold text-white">
                    {{ isLoading ? 'Loading Inventory...' : (selectedCategory === 'All Items' ? `Inventory Items (${totalItemsInSystem})` : `${selectedCategory} (${totalItems})`) }}
                  </h2>
                  <div class="flex items-center space-x-4">
                    <select
                      v-model="sortBy"
                      @change="handleSortChange"
                      class="input-modern px-4 py-2 text-sm w-48 focus:ring-accent-400"
                    >
                      <option value="createdAt">Sort by Date</option>
                      <option value="name">Sort by Name</option>
                      <option value="currentStock">Sort by Stock</option>
                      <option value="sellingPrice">Sort by Price</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6" role="grid" aria-label="Inventory items">
                <div
                  v-for="item in filteredItems"
                  :key="item.id"
                  @click="openItemDetail(item)"
                  class="card-glass-hover p-5 cursor-pointer group animate-scale-in"
                  role="gridcell"
                  :aria-label="'View details for ' + item.name"
                  tabindex="0"
                  @keydown.enter="openItemDetail(item)"
                  @keydown.space.prevent="openItemDetail(item)"
                >
                  <!-- Image container with overlay -->
                  <div class="aspect-square bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl mb-4 overflow-hidden relative">
                    <img
                      :src="item.images?.[0]?.url || '/placeholder.svg'"
                      :alt="item.name"
                      class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <!-- Hover overlay -->
                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <!-- Quick action button -->
                    <button class="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/30">
                      <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </button>
                  </div>

                  <!-- Content -->
                  <div class="space-y-2">
                    <h3 class="font-semibold text-white text-lg leading-tight group-hover:text-accent-300 transition-colors duration-200">{{ item.name }}</h3>
                    <p class="text-sm text-gray-400">{{ item.category?.name || 'No Category' }}</p>

                    <div class="flex items-center justify-between pt-2">
                      <span class="text-xl font-bold text-white">{{ formatCurrency(item.sellingPrice) }}</span>
                      <span :class="[
                        'px-3 py-1 rounded-full text-xs font-semibold',
                        getStockStatusColor(item)
                      ]">
                        {{ getStockStatus(item) }}
                      </span>
                    </div>

                    <div class="flex items-center justify-between text-xs text-gray-400">
                      <span>SKU: {{ item.sku }}</span>
                      <span class="text-gray-400">{{ item.unit }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Pagination -->
              <div v-if="totalPages > 1" class="p-4 md:p-6 border-t border-gray-700">
                <div class="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                  <div class="text-sm text-gray-300 text-center md:text-left">
                    Showing {{ ((currentPage - 1) * itemsPerPage) + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of {{ totalItemsInSystem }} items
                  </div>
                  <div class="flex items-center space-x-2">
                    <button
                      @click="handlePageChange(currentPage - 1)"
                      :disabled="currentPage === 1"
                      class="btn-secondary px-3 md:px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/10 focus-ring"
                    >
                      Previous
                    </button>
                    <span class="px-3 md:px-4 py-2 text-white font-medium text-sm">{{ currentPage }} / {{ totalPages }}</span>
                    <button
                      @click="handlePageChange(currentPage + 1)"
                      :disabled="currentPage === totalPages"
                      class="btn-secondary px-3 md:px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/10 focus-ring"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    <!-- Add Item Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      @click="showAddModal = false"
    >
      <div
        class="modal-modern p-8 w-full max-w-lg mx-4 animate-scale-in scrollbar-modern overflow-y-auto max-h-[90vh]"
        @click.stop
      >
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-2xl font-bold text-white">Add New Item</h3>
          <button
            @click="showAddModal = false; error = ''"
            class="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all duration-200"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Error display in modal -->
        <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-800 text-sm">{{ error }}</p>
          <button @click="error = ''" class="text-red-600 hover:text-red-800 text-xs underline mt-1">
            Dismiss
          </button>
        </div>
        
        <form @submit.prevent="addNewItem" class="space-y-6">
          <div>
            <label class="block text-sm font-semibold text-white mb-2">Item Name</label>
            <input
              v-model="newItem.name"
              type="text"
              class="input-modern focus:ring-accent-400 w-full"
              placeholder="Enter item name..."
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Description</label>
            <textarea
              v-model="newItem.description"
              rows="3"
              class="input-modern focus:ring-accent-400 resize-none w-full"
              placeholder="Enter item description..."
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">SKU <span class="text-sm text-gray-400">(Optional - will be auto-generated if empty)</span></label>
            <input
              v-model="newItem.sku"
              type="text"
              :class="[
                'input-modern focus:ring-accent-400 w-full',
                skuError ? 'border-red-400 focus:ring-red-400' : ''
              ]"
              placeholder="Enter unique SKU or leave empty for auto-generation..."
            />
            <div v-if="skuError" class="mt-2 text-sm text-red-400">
              {{ skuError }}
            </div>
            <div v-else-if="isValidatingSKU" class="mt-2 text-sm text-blue-400">
              Checking SKU availability...
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Category</label>
            <select
              v-model="newItem.categoryId"
              class="input-modern focus:ring-accent-400 w-full"
            >
              <option value="">Select Category</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
              >
                {{ category.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Unit</label>
            <select
              v-model="newItem.unit"
              class="input-modern focus:ring-accent-400 w-full"
            >
              <option v-for="unit in unitOptions" :key="unit.value" :value="unit.value">
                {{ unit.label }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Unit Cost</label>
              <input
                v-model.number="newItem.unitCost"
                type="number"
                step="0.01"
                class="input-modern focus:ring-accent-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Selling Price</label>
              <input
                v-model.number="newItem.sellingPrice"
                type="number"
                step="0.01"
                class="input-modern focus:ring-accent-400"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Current Stock</label>
              <input
                v-model.number="newItem.currentStock"
                type="number"
                class="input-modern focus:ring-accent-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Min Stock</label>
              <input
                v-model.number="newItem.minStock"
                type="number"
                class="input-modern focus:ring-accent-400"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Max Stock (Optional)</label>
            <input
              v-model.number="newItem.maxStock"
              type="number"
              class="input-modern focus:ring-accent-400 w-full"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-white mb-1">Item Image (Optional)</label>
            <div class="space-y-2">
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                @change="handleImageSelect"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
              <p class="text-xs text-gray-400">Supported formats: JPEG, PNG, GIF, WebP (max 5MB)</p>
              <div v-if="imagePreview" class="relative">
                <img
                  :src="imagePreview"
                  alt="Preview"
                  class="w-32 h-32 object-cover rounded-lg border border-gray-300"
                />
                <button
                  @click="resetImageUpload"
                  class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                >
                  ×
                </button>
              </div>
              <div v-if="isUploadingImage" class="text-sm text-blue-400">
                Uploading image...
              </div>
            </div>
          </div>
          
          <div class="flex space-x-4 pt-6">
            <button
              type="button"
              @click="showAddModal = false"
              class="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="!!skuError || isValidatingSKU || isItemOperationLoading"
              :class="[
                'flex-1',
                skuError || isValidatingSKU || isItemOperationLoading
                  ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                  : 'btn-primary'
              ]"
            >
              {{ isItemOperationLoading ? 'Adding...' : isValidatingSKU ? 'Validating...' : 'Add Item' }}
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
        class="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-100">{{ selectedItem.name }}</h3>
          <div class="flex items-center space-x-2">
            <button
              v-if="canManageItems"
              @click="openEditModal(selectedItem)"
              class="text-blue-600 hover:text-blue-800 px-3 py-1 rounded text-sm font-medium"
            >
              Edit
            </button>
            <button
              v-if="canManageItems"
              @click="deleteItem(selectedItem)"
              class="text-red-600 hover:text-red-800 px-3 py-1 rounded text-sm font-medium"
            >
              Delete
            </button>
            <button
              @click="selectedItem = null"
              class="text-gray-400 hover:text-gray-600"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div class="space-y-4">
          <div class="aspect-square bg-gray-800 rounded-lg overflow-hidden">
            <img
              :src="selectedItem.images?.[0]?.url || '/placeholder.svg'"
              :alt="selectedItem.name"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300">Description</label>
              <p class="text-gray-100 mt-1">{{ selectedItem.description || 'No description' }}</p>
            </div>
    
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-300">Category</label>
                <p class="text-gray-100">{{ selectedItem.category?.name || 'No Category' }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">Unit Cost</label>
                <p class="text-gray-100 font-semibold">{{ formatCurrency(selectedItem.unitCost) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">Selling Price</label>
                <p class="text-gray-100 font-semibold">{{ formatCurrency(selectedItem.sellingPrice) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">Current Stock</label>
                <p :class="[
                  'font-semibold',
                  getStockStatusColor(selectedItem)
                ]">
                  {{ selectedItem.currentStock }} {{ selectedItem.unit }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">Min Stock</label>
                <p class="text-gray-100">{{ selectedItem.minStock }} {{ selectedItem.unit }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">Max Stock</label>
                <p class="text-gray-100">{{ selectedItem.maxStock || 'Not set' }} {{ selectedItem.unit }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">SKU</label>
                <p class="text-gray-100">{{ selectedItem.sku }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300">Status</label>
                <p :class="[
                  'font-semibold',
                  selectedItem.isActive ? 'text-green-400' : 'text-red-400'
                ]">
                  {{ selectedItem.isActive ? 'Active' : 'Inactive' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Item Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showEditModal = false"
    >
      <div
        class="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-md mx-4 overflow-y-auto max-h-[90vh]"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-100">Edit Item</h3>
          <button
            @click="showEditModal = false"
            class="text-gray-400 hover:text-gray-600"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="updateItem" class="space-y-4">
           <div>
             <label class="block text-sm font-semibold text-white mb-2">Item Name</label>
             <input
               v-model="editItemForm.name"
               type="text"
               required
               class="input-modern focus:ring-accent-400 w-full"
             />
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">Description</label>
             <textarea
               v-model="editItemForm.description"
               rows="3"
               class="input-modern focus:ring-accent-400 resize-none w-full"
               placeholder="Enter item description..."
             ></textarea>
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">SKU</label>
             <input
               v-model="editItemForm.sku"
               type="text"
               required
               class="input-modern focus:ring-accent-400 w-full"
               placeholder="Enter unique SKU..."
             />
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">Category</label>
             <select
               v-model="editItemForm.categoryId"
               required
               class="input-modern focus:ring-accent-400 w-full"
             >
               <option value="">Select Category</option>
               <option
                 v-for="category in categories"
                 :key="category.id"
                 :value="category.id"
               >
                 {{ category.name }}
               </option>
             </select>
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">Unit</label>
             <select
               v-model="editItemForm.unit"
               required
               class="input-modern focus:ring-accent-400 w-full"
             >
               <option v-for="unit in unitOptions" :key="unit.value" :value="unit.value">
                 {{ unit.label }}
               </option>
             </select>
           </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Unit Cost</label>
              <input
                v-model.number="editItemForm.unitCost"
                type="number"
                step="0.01"
                required
                class="input-modern focus:ring-accent-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Selling Price</label>
              <input
                v-model.number="editItemForm.sellingPrice"
                type="number"
                step="0.01"
                required
                class="input-modern focus:ring-accent-400"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Current Stock</label>
              <input
                v-model.number="editItemForm.currentStock"
                type="number"
                required
                class="input-modern focus:ring-accent-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Min Stock</label>
              <input
                v-model.number="editItemForm.minStock"
                type="number"
                required
                class="input-modern focus:ring-accent-400"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Max Stock (Optional)</label>
            <input
              v-model.number="editItemForm.maxStock"
              type="number"
              class="input-modern focus:ring-accent-400 w-full"
            />
          </div>

          <div class="flex items-center">
            <input
              v-model="editItemForm.isActive"
              type="checkbox"
              id="isActive"
              class="mr-2"
            />
            <label for="isActive" class="text-sm font-medium text-gray-300">Active</label>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-1">Item Image (Optional)</label>
            <div class="space-y-2">
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                @change="handleImageSelect"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
              <p class="text-xs text-gray-400">Supported formats: JPEG, PNG, GIF, WebP (max 5MB)</p>
              <div v-if="imagePreview" class="relative">
                <img
                  :src="imagePreview"
                  alt="Preview"
                  class="w-32 h-32 object-cover rounded-lg border border-gray-300"
                />
                <button
                  @click="resetImageUpload"
                  class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                >
                  ×
                </button>
              </div>
              <div v-else-if="selectedItem?.images?.[0]?.url" class="relative">
                <img
                  :src="selectedItem.images[0].url"
                  :alt="selectedItem.name"
                  class="w-32 h-32 object-cover rounded-lg border border-gray-300"
                />
                <span class="text-xs text-gray-500">Current image</span>
              </div>
              <div v-if="isUploadingImage" class="text-sm text-blue-400">
                Uploading image...
              </div>
            </div>
          </div>

          <div class="flex space-x-3 pt-4">
            <button
              type="button"
              @click="showEditModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-300 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isItemOperationLoading"
              :class="[
                'flex-1 px-4 py-2 rounded-lg',
                isItemOperationLoading
                  ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              ]"
            >
              {{ isItemOperationLoading ? 'Updating...' : 'Update Item' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Add Category Modal -->
    <div
      v-if="showAddCategoryModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showAddCategoryModal = false"
    >
      <div
        class="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-md mx-4"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-100">Add New Category</h3>
          <button
            @click="showAddCategoryModal = false; categoryError = ''"
            class="text-gray-400 hover:text-gray-600"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Error display in modal -->
        <div v-if="categoryError" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-800 text-sm">{{ categoryError }}</p>
          <button @click="categoryError = ''" class="text-red-600 hover:text-red-800 text-xs underline mt-1">
            Dismiss
          </button>
        </div>

        <form @submit.prevent="addNewCategory" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-white mb-1">Category Name</label>
            <input
              v-model="newCategory.name"
              type="text"
              required
              maxlength="100"
              class="input-modern w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter category name..."
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-white mb-1">Description (Optional)</label>
            <textarea
              v-model="newCategory.description"
              rows="3"
              maxlength="500"
              class="input-modern w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter category description..."
            ></textarea>
          </div>

          <div class="flex items-center">
            <input
              v-model="newCategory.isActive"
              type="checkbox"
              id="categoryIsActive"
              class="mr-2"
            />
            <label for="categoryIsActive" class="text-sm font-medium text-white">Active</label>
          </div>

          <div class="flex space-x-3 pt-4">
            <button
              type="button"
              @click="showAddCategoryModal = false"
              class="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isCreatingCategory"
              :class="[
                'flex-1 px-4 py-2 rounded-lg',
                isCreatingCategory
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              ]"
            >
              {{ isCreatingCategory ? 'Creating...' : 'Add Category' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Category Modal -->
    <div
      v-if="showDeleteCategoryModal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      @keydown.escape="closeDeleteCategoryModal"
      @keydown.enter="handleEnterKey"
    >
      <div
        class="modal-modern p-8 w-full max-w-lg mx-4 animate-scale-in scrollbar-modern overflow-y-auto max-h-[90vh]"
        @click.stop
      >
        <!-- Header -->
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
              <AlertTriangle class="w-6 h-6 text-red-400" />
            </div>
            <h3 class="text-2xl font-bold text-white">Delete Category</h3>
          </div>
          <button
            @click="closeDeleteCategoryModal"
            class="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all duration-200"
            :disabled="isDeletingCategory"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Error Display -->
        <div v-if="deleteCategoryError" class="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
          <div class="flex items-start space-x-3">
            <X class="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <p class="text-red-400 font-medium">Error</p>
              <p class="text-red-300 text-sm mt-1">{{ deleteCategoryError }}</p>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="mb-8">
          <!-- Show category selection if no specific category is selected -->
          <div v-if="!categoryToDelete">
            <label class="block text-sm font-semibold text-white mb-3">Select Category to Delete</label>
            <div v-if="deletableCategories.length === 0" class="p-4 bg-gray-800/50 border border-gray-700/50 rounded-xl">
              <div class="flex items-center space-x-3">
                <AlertTriangle class="w-5 h-5 text-amber-400" />
                <div>
                  <p class="text-amber-300 font-semibold">No Categories Available for Deletion</p>
                  <p class="text-amber-200 text-sm mt-1">
                    All categories contain items. You must move or delete all items from a category before you can delete it.
                  </p>
                </div>
              </div>
            </div>
            <div v-else>
              <select
                v-model="selectedCategoryForDeletion"
                class="input-modern focus:ring-red-400 w-full"
                :disabled="isDeletingCategory"
              >
                <option value="">Choose a category...</option>
                <option
                  v-for="category in deletableCategories"
                  :key="category.id"
                  :value="category.id"
                >
                  {{ category.name }}
                </option>
              </select>
              <div class="mt-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div class="flex items-start space-x-2">
                  <AlertTriangle class="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <p class="text-blue-300 text-sm">
                    <strong>Note:</strong> Only categories without items can be deleted. Only empty categories are shown in the dropdown above.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Show category details if a specific category is selected -->
          <div v-else>
            <!-- Category Info Card -->
            <div class="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 mb-4">
              <div class="flex items-center space-x-3 mb-3">
                <div class="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <Package class="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <p class="font-bold text-white text-lg">{{ categoryToDelete.name }}</p>
                  <p class="text-sm text-gray-400">
                    {{ categoryToDelete._count?.items || 0 }} items in this category
                  </p>
                </div>
              </div>
            </div>

            <!-- Warning for categories with items -->
            <div v-if="categoryToDelete._count?.items > 0" class="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4">
              <div class="flex items-start space-x-3">
                <AlertTriangle class="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p class="text-amber-300 font-semibold">Cannot Delete Category</p>
                  <p class="text-amber-200 text-sm mt-1">
                    This category contains {{ categoryToDelete._count.items }} items.
                    You must move or delete all items in this category before you can delete it.
                  </p>
                </div>
              </div>
            </div>

            <!-- Confirmation for empty categories -->
            <div v-else class="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
              <div class="flex items-start space-x-3">
                <AlertTriangle class="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p class="text-red-300 font-semibold">Danger Zone</p>
                  <p class="text-red-200 text-sm mt-1">
                    You are about to permanently delete the category "<strong>{{ categoryToDelete.name }}</strong>".
                    This action cannot be undone and will remove the category from your inventory system.
                  </p>
                  <div class="mt-3 p-2 bg-red-500/20 rounded-lg">
                    <p class="text-red-300 text-xs">
                      <strong>Impact:</strong> This category will be completely removed from the system.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex space-x-4">
          <button
            type="button"
            @click="closeDeleteCategoryModal"
            class="flex-1 btn-secondary"
          >
            Cancel
          </button>
          <button
            v-if="categoryToDelete && categoryToDelete._count?.items === 0"
            @click="confirmDeleteCategory"
            :disabled="isDeletingCategory"
            :class="[
              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2',
              isDeletingCategory
                ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-red-500/25 hover:scale-105'
            ]"
          >
            <svg v-if="isDeletingCategory" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <span>{{ isDeletingCategory ? 'Deleting...' : 'Delete Category' }}</span>
          </button>
          <button
            v-else-if="!categoryToDelete && selectedCategoryForDeletion && deletableCategories.length > 0"
            @click="confirmDeleteSelectedCategory"
            :disabled="isDeletingCategory"
            :class="[
              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2',
              isDeletingCategory
                ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-red-500/25 hover:scale-105'
            ]"
          >
            <svg v-if="isDeletingCategory" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <span>{{ isDeletingCategory ? 'Deleting...' : 'Delete Category' }}</span>
          </button>
        </div>

        <!-- Keyboard Shortcuts Hint -->
        <div class="mt-4 text-center">
          <p class="text-xs text-gray-500">Press <kbd class="px-1 py-0.5 bg-gray-700 rounded text-xs">Enter</kbd> to confirm or <kbd class="px-1 py-0.5 bg-gray-700 rounded text-xs">Esc</kbd> to cancel</p>
        </div>
      </div>
    </div>

    <!-- Logout Confirmation Modal -->
    <div
      v-if="showLogoutModal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      @click="cancelLogout"
    >
      <div
        class="modal-modern p-8 w-full max-w-md mx-4 animate-scale-in"
        @click.stop
      >
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
            </div>
            <h3 class="text-2xl font-bold text-white">Confirm Logout</h3>
          </div>
          <button
            @click="cancelLogout"
            class="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all duration-200"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="mb-8">
          <div class="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4">
            <div class="flex items-start space-x-3">
              <svg class="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
              <div>
                <p class="text-amber-300 font-semibold">Are you sure you want to logout?</p>
                <p class="text-amber-200 text-sm mt-1">
                  Any unsaved changes will be lost and you'll need to log in again to continue.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex space-x-4">
          <button
            type="button"
            @click="cancelLogout"
            class="flex-1 btn-secondary"
          >
            Cancel
          </button>
          <button
            @click="confirmLogout"
            :disabled="isLoggingOut"
            :class="[
              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2',
              isLoggingOut
                ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                : 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg hover:shadow-amber-500/25 hover:scale-105'
            ]"
          >
            <svg v-if="isLoggingOut" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <span>{{ isLoggingOut ? 'Logging out...' : 'Logout' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Category Modal -->
    <div
      v-if="showEditCategoryModal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      @click="showEditCategoryModal = false"
    >
      <div
        class="modal-modern p-8 w-full max-w-lg mx-4 animate-scale-in scrollbar-modern overflow-y-auto max-h-[90vh]"
        @click.stop
      >
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-2xl font-bold text-white">Edit Category</h3>
          <button
            @click="showEditCategoryModal = false; editCategoryError = ''"
            class="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all duration-200"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Error display -->
        <div v-if="editCategoryError" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-800 text-sm">{{ editCategoryError }}</p>
          <button @click="editCategoryError = ''" class="text-red-600 hover:text-red-800 text-xs underline mt-1">
            Dismiss
          </button>
        </div>

        <!-- Category selection -->
        <div v-if="!selectedCategoryForEdit" class="mb-6">
          <label class="block text-sm font-semibold text-white mb-3">Select Category to Edit</label>
          <select
            v-model="selectedCategoryForEdit"
            @change="selectCategoryForEdit(selectedCategoryForEdit)"
            class="input-modern focus:ring-blue-400 w-full"
          >
            <option value="">Choose a category...</option>
            <option
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </option>
          </select>
        </div>

        <!-- Edit form -->
        <div v-else>
          <form @submit.prevent="updateCategory" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-white mb-1">Category Name</label>
              <input
                v-model="editCategory.name"
                type="text"
                required
                maxlength="100"
                class="input-modern w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter category name..."
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-white mb-1">Description (Optional)</label>
              <textarea
                v-model="editCategory.description"
                rows="3"
                maxlength="500"
                class="input-modern w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter category description..."
              ></textarea>
            </div>

            <div class="flex items-center">
              <input
                v-model="editCategory.isActive"
                type="checkbox"
                id="editCategoryIsActive"
                class="mr-2"
              />
              <label for="editCategoryIsActive" class="text-sm font-medium text-white">Active</label>
            </div>

            <div class="flex space-x-3 pt-4">
              <button
                type="button"
                @click="selectedCategoryForEdit = ''; editCategory = { name: '', description: '', isActive: true }"
                class="flex-1 btn-secondary"
              >
                Back to Selection
              </button>
              <button
                type="submit"
                :disabled="isUpdatingCategory"
                :class="[
                  'flex-1 px-4 py-2 rounded-lg',
                  isUpdatingCategory
                    ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                ]"
              >
                {{ isUpdatingCategory ? 'Updating...' : 'Update Category' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Stock Transaction Modal -->
    <div
      v-if="showTransactionModal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      @click="closeTransactionModal"
    >
      <div
        class="modal-modern p-8 w-full max-w-md mx-4 animate-scale-in"
        @click.stop
      >
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-2xl font-bold text-white">Record Stock Movement</h3>
          <button
            @click="closeTransactionModal"
            class="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all duration-200"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="recordTransaction" class="space-y-6">
          <!-- Item Selection -->
          <div>
            <label class="block text-sm font-semibold text-white mb-2">Select Item</label>
            <select
              v-model="selectedTransactionItemId"
              @change="selectTransactionItem"
              class="input-modern focus:ring-accent-400 w-full"
              required
            >
              <option value="">Choose an item...</option>
              <option
                v-for="item in items"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }} ({{ item.sku }}) - Current: {{ item.currentStock }} {{ item.unit }}
              </option>
            </select>
          </div>

          <!-- Item Info -->
          <div v-if="transactionItem" class="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 mb-4">
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden">
                <img
                  :src="transactionItem.images?.[0]?.url || '/placeholder.svg'"
                  :alt="transactionItem.name"
                  class="w-full h-full object-cover"
                />
              </div>
              <div>
                <p class="font-semibold text-white">{{ transactionItem.name }}</p>
                <p class="text-sm text-gray-400">Current Stock: {{ transactionItem.currentStock }} {{ transactionItem.unit }}</p>
              </div>
            </div>
          </div>

          <!-- Transaction Type -->
          <div>
            <label class="block text-sm font-semibold text-white mb-2">Transaction Type</label>
            <div class="grid grid-cols-2 gap-3">
              <button
                type="button"
                @click="transactionForm.type = 'IN'"
                :class="[
                  'p-3 rounded-xl border-2 transition-all duration-200 text-center',
                  transactionForm.type === 'IN'
                    ? 'border-green-500 bg-green-500/20 text-green-300'
                    : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-green-500/50'
                ]"
              >
                <div class="text-lg font-semibold">Stock In</div>
                <div class="text-xs opacity-75">New Arrivals</div>
              </button>
              <button
                type="button"
                @click="transactionForm.type = 'OUT'"
                :class="[
                  'p-3 rounded-xl border-2 transition-all duration-200 text-center',
                  transactionForm.type === 'OUT'
                    ? 'border-red-500 bg-red-500/20 text-red-300'
                    : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-red-500/50'
                ]"
              >
                <div class="text-lg font-semibold">Stock Out</div>
                <div class="text-xs opacity-75">Sales</div>
              </button>
            </div>
          </div>

          <!-- Quantity -->
          <div>
            <label class="block text-sm font-semibold text-white mb-2">Quantity</label>
            <input
              v-model.number="transactionForm.quantity"
              type="number"
              min="1"
              class="input-modern focus:ring-accent-400 w-full"
              placeholder="Enter quantity..."
            />
          </div>

          <!-- Unit Cost (for IN transactions) -->
          <div v-if="transactionForm.type === 'IN'">
            <label class="block text-sm font-semibold text-white mb-2">Unit Cost (Optional)</label>
            <input
              v-model.number="transactionForm.unitCost"
              type="number"
              step="0.01"
              min="0"
              class="input-modern focus:ring-accent-400 w-full"
              placeholder="Enter unit cost..."
            />
          </div>

          <!-- Reference -->
          <div>
            <label class="block text-sm font-semibold text-white mb-2">Reference (Optional)</label>
            <input
              v-model="transactionForm.reference"
              type="text"
              class="input-modern focus:ring-accent-400 w-full"
              placeholder="PO number, invoice, etc."
            />
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-sm font-semibold text-white mb-2">Notes (Optional)</label>
            <textarea
              v-model="transactionForm.notes"
              rows="3"
              class="input-modern focus:ring-accent-400 resize-none w-full"
              placeholder="Additional notes..."
            ></textarea>
          </div>

          <!-- Action Buttons -->
          <div class="flex space-x-4 pt-6">
            <button
              type="button"
              @click="closeTransactionModal"
              class="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="!canSubmitTransaction"
              :class="[
                'flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2',
                canSubmitTransaction
                  ? 'bg-accent-600 hover:bg-accent-700 text-white shadow-lg hover:shadow-accent-500/25 hover:scale-105'
                  : 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
              ]"
            >
              <span>Record Transaction</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Item Confirmation Modal -->
    <div
      v-if="showDeleteItemModal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      @click="cancelDeleteItem"
    >
      <div
        class="modal-modern p-8 w-full max-w-md mx-4 animate-scale-in"
        @click.stop
      >
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
            </div>
            <h3 class="text-2xl font-bold text-white">Delete Item</h3>
          </div>
          <button
            @click="cancelDeleteItem"
            class="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all duration-200"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="mb-8" v-if="itemToDelete">
          <!-- Item Info Card -->
          <div class="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 mb-4">
            <div class="flex items-center space-x-3 mb-3">
              <div class="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center overflow-hidden">
                <img
                  :src="itemToDelete.images?.[0]?.url || '/placeholder.svg'"
                  :alt="itemToDelete.name"
                  class="w-full h-full object-cover"
                />
              </div>
              <div>
                <p class="font-bold text-white text-lg">{{ itemToDelete.name }}</p>
                <p class="text-sm text-gray-400">SKU: {{ itemToDelete.sku }}</p>
              </div>
            </div>
          </div>

          <!-- Warning Message -->
          <div class="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
            <div class="flex items-start space-x-3">
              <svg class="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
              <div>
                <p class="text-red-300 font-semibold">Danger Zone</p>
                <p class="text-red-200 text-sm mt-1">
                  You are about to permanently delete "<strong>{{ itemToDelete.name }}</strong>".
                  This action cannot be undone and will remove the item from your inventory system.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex space-x-4">
          <button
            type="button"
            @click="cancelDeleteItem"
            class="flex-1 btn-secondary"
          >
            Cancel
          </button>
          <button
            @click="confirmDeleteItem"
            :disabled="isDeletingItem || isItemOperationLoading"
            :class="[
              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2',
              isDeletingItem || isItemOperationLoading
                ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-red-500/25 hover:scale-105'
            ]"
          >
            <svg v-if="isDeletingItem || isItemOperationLoading" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <span>{{ isDeletingItem || isItemOperationLoading ? 'Deleting...' : 'Delete Item' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, defineEmits } from 'vue'
import { Package, Search, Plus, X, Shirt, Users, TrendingUp, AlertTriangle, Loader2 } from 'lucide-vue-next'
import CategoryDistributionChart from './CategoryDistributionChart.vue'
import StockStatusChart from './StockStatusChart.vue'
import TopItemsChart from './TopItemsChart.vue'
import LowStockAlerts from './LowStockAlerts.vue'
import StockLevelOverview from './StockLevelOverview.vue'
import CriticalStockItems from './CriticalStockItems.vue'

// Authentication state
const authToken = ref('')
const user = ref(null)
const isLoading = ref(false)
const isItemOperationLoading = ref(false)
const error = ref('')
const success = ref('')

// API base URL
const API_BASE = '/api'

// Reactive data
const searchQuery = ref('')
const selectedCategory = ref('All Items')
const selectedCategoryId = ref(null)
const sortBy = ref('createdAt')
const sortOrder = ref('desc')
const showAddModal = ref(false)

// Dashboard view controls
const viewMode = ref('overview') // 'overview' or 'detailed'
const showAnalytics = ref(false) // collapsible analytics section


// Filter panel data
const selectedFilterCategories = ref([])
const selectedStockStatus = ref('')
const priceRange = ref({ min: '', max: '' })
const showFilterPanel = ref(false)

// Temporary filter values for the panel
const tempSelectedCategories = ref([])
const tempStockStatus = ref('')
const tempPriceRange = ref({ min: '', max: '' })
const showEditModal = ref(false)
const showAddCategoryModal = ref(false)
const showLogoutModal = ref(false)
const showDeleteItemModal = ref(false)
const showUserDropdown = ref(false)
const showManagementDropdown = ref(false)
const selectedItem = ref(null)
const itemToDelete = ref(null)
const editItem = ref(null)
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const totalPages = ref(0)

// Mobile responsiveness
const showMobileSidebar = ref(false)

// Stock transaction modal
const showTransactionModal = ref(false)
const transactionItem = ref(null)
const transactionForm = ref({
  type: 'IN',
  quantity: 1,
  unitCost: 0,
  reference: '',
  notes: ''
})
const selectedTransactionItemId = ref('')

// Categories with low stock detection
const categories = ref([])
const categoriesWithLowStock = ref([])

// Stats - Focused on 4 key actionable metrics
const stats = ref([
  {
    title: 'Items Needing Restock',
    value: '0',
    change: '0%',
    icon: AlertTriangle,
    bgColor: 'bg-gradient-to-br from-red-500/20 to-red-600/30',
    iconColor: 'text-red-400',
    urgent: true
  },
  {
    title: 'Inventory Value',
    value: '$0',
    change: '0%',
    icon: TrendingUp,
    bgColor: 'bg-gradient-to-br from-accent-500/20 to-secondary-600/30',
    iconColor: 'text-accent-400'
  },
  {
    title: "This Month's Activity",
    value: '0',
    change: '0%',
    icon: TrendingUp,
    bgColor: 'bg-gradient-to-br from-green-500/20 to-emerald-600/30',
    iconColor: 'text-green-400'
  },
  {
    title: 'Stock Health',
    value: '0%',
    change: '0%',
    icon: Package,
    bgColor: 'bg-gradient-to-br from-blue-500/20 to-blue-600/30',
    iconColor: 'text-blue-400'
  }
])

// Previous stats for percentage calculations
const previousStats = ref({
  totalItems: 0,
  lowStockItems: 0,
  totalCategories: 0,
  totalInventoryValue: 0,
  totalTransactions: 0,
  recentTransactions: 0
})

// Current stats for reset operations
const currentStatsRef = ref({
  totalItems: 0,
  lowStockItems: 0,
  totalCategories: 0,
  totalInventoryValue: 0
})

// Inventory items
const items = ref([])

// Chart data
const categoryDistribution = ref([])
const stockStatusDistribution = ref({
  inStock: 0,
  lowStock: 0,
  outOfStock: 0
})
const topItemsByValue = ref([])

// Low stock alerts data
const lowStockAlerts = ref([])
const lowStockRefreshTrigger = ref(0)
const showLowStockAlertDismissed = ref(false)

// New item form
const newItem = ref({
  name: '',
  description: '',
  sku: '',
  categoryId: '',
  unit: 'piece',
  minStock: 10,
  maxStock: null,
  currentStock: 0,
  unitCost: 0,
  sellingPrice: 0,
  isActive: true
})

// Edit item form
const editItemForm = ref({
  name: '',
  description: '',
  sku: '',
  categoryId: '',
  unit: 'piece',
  minStock: 10,
  maxStock: null,
  currentStock: 0,
  unitCost: 0,
  sellingPrice: 0,
  isActive: true
})

// New category form
const newCategory = ref({
  name: '',
  description: '',
  isActive: true
})

// Category creation state
 const isCreatingCategory = ref(false)
 const categoryError = ref('')

// Category deletion state
   const showDeleteCategoryModal = ref(false)
   const categoryToDelete = ref(null)
   const selectedCategoryForDeletion = ref('')
   const isDeletingCategory = ref(false)
   const deleteCategoryError = ref('')

// Category edit state
const showEditCategoryModal = ref(false)
const editCategory = ref({
  name: '',
  description: '',
  isActive: true
})
const selectedCategoryForEdit = ref('')
const isUpdatingCategory = ref(false)
const editCategoryError = ref('')

// Logout state
const isLoggingOut = ref(false)

// Delete item state
const isDeletingItem = ref(false)

// Image upload
 const selectedImageFile = ref(null)
 const imagePreview = ref('')
 const isUploadingImage = ref(false)

// SKU validation
 const skuError = ref('')
 const isValidatingSKU = ref(false)

// Utility functions
const calculatePercentageChange = (current, previous) => {
  if (previous === 0) {
    return current > 0 ? '+100%' : '0%'
  }

  const change = ((current - previous) / previous) * 100
  const sign = change >= 0 ? '+' : ''
  return `${sign}${Math.round(change)}%`
}

const loadPreviousStats = () => {
  const saved = localStorage.getItem('previousDashboardStats')
  if (saved) {
    try {
      previousStats.value = JSON.parse(saved)
    } catch (error) {
      console.error('Failed to load previous stats:', error)
      previousStats.value = {
        totalItems: 0,
        lowStockItems: 0,
        totalCategories: 0,
        totalInventoryValue: 0,
        totalTransactions: 0,
        recentTransactions: 0
      }
    }
  }
}

const saveCurrentStats = (currentStats) => {
  const statsToSave = {
    totalItems: currentStats.totalItems || 0,
    lowStockItems: currentStats.lowStockItems || 0,
    totalCategories: currentStats.totalCategories || 0,
    totalInventoryValue: currentStats.totalInventoryValue || 0
  }

  localStorage.setItem('previousDashboardStats', JSON.stringify(statsToSave))
  previousStats.value = statsToSave
}

const resetPreviousStats = () => {
  // Reset previous stats to current values to prevent invalid percentage calculations after deletions
  // Use the current stats that were stored during the last fetchStats call
  const currentStats = {
    totalItems: currentStatsRef.value.totalItems || 0,
    lowStockItems: currentStatsRef.value.lowStockItems || 0,
    totalCategories: currentStatsRef.value.totalCategories || 0,
    totalInventoryValue: currentStatsRef.value.totalInventoryValue || 0
  }

  // Clear localStorage to force fresh baseline on next load
  localStorage.removeItem('previousDashboardStats')

  saveCurrentStats(currentStats)
  console.log('Previous stats reset after deletion:', currentStats)
  console.log('localStorage cleared for fresh baseline')
}

const clearPreviousStats = () => {
  // Clear previous stats completely to establish a fresh baseline
  localStorage.removeItem('previousDashboardStats')
  previousStats.value = {
    totalItems: 0,
    lowStockItems: 0,
    totalCategories: 0,
    totalInventoryValue: 0,
    totalTransactions: 0,
    recentTransactions: 0
  }
  console.log('Previous stats cleared completely for fresh baseline')
}

// API functions
const apiCall = async (endpoint, options = {}) => {
  console.log('=== API CALL DEBUG ===')
  console.log('Endpoint:', endpoint)
  console.log('Method:', options.method || 'GET')
  console.log('Has authToken:', !!authToken.value)
  console.log('authToken length:', authToken.value?.length || 0)
  console.log('authToken starts with:', authToken.value?.substring(0, 20) + '...')
  console.log('user:', user.value)
  console.log('isAuthenticated:', isAuthenticated.value)
  console.log('localStorage authToken exists:', !!localStorage.getItem('authToken'))
  console.log('localStorage user exists:', !!localStorage.getItem('user'))

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken.value && { Authorization: `Bearer ${authToken.value}` })
    },
    ...options
  }

  console.log('Request headers:', {
    'Content-Type': config.headers['Content-Type'],
    'Authorization': config.headers.Authorization ? `Bearer ${config.headers.Authorization.substring(7, 27)}...` : 'none'
  })

  console.log('apiCall: authToken.value exists:', !!authToken.value)
  console.log('apiCall: authToken.value length:', authToken.value?.length || 0)
  console.log('apiCall: Authorization header added:', !!config.headers.Authorization)
  console.log('apiCall: Authorization header starts with:', config.headers.Authorization?.substring(0, 20) + '...')

  try {
    const data = await $fetch(`${API_BASE}${endpoint}`, config)
    console.log('API call successful for:', endpoint)
    return data
  } catch (error) {
    console.error('=== API CALL ERROR ===')
    console.error('Endpoint:', endpoint)
    console.error('Error status:', error?.status || error?.statusCode)
    console.error('Error message:', error?.message)
    console.error('Error data:', error?.data)

    // If unauthorized, try to refresh token
    if (error?.status === 401 || error?.statusCode === 401) {
      console.log('401 error detected, attempting token refresh...')
      console.log('Current authToken before refresh:', authToken.value ? 'present' : 'null')
      console.log('Current user before refresh:', user.value ? 'present' : 'null')
      try {
        await refreshToken()
        console.log('Token refreshed, retrying original request...')
        console.log('New authToken after refresh:', authToken.value ? 'present' : 'null')

        // Retry the original request with new token
        const retryConfig = {
          headers: {
            'Content-Type': 'application/json',
            ...(authToken.value && { Authorization: `Bearer ${authToken.value}` })
          },
          ...options
        }
        const retryData = await $fetch(`${API_BASE}${endpoint}`, retryConfig)
        console.log('Retry successful for:', endpoint)
        return retryData
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)
        console.error('Refresh error details:', {
          message: refreshError?.message,
          status: refreshError?.status || refreshError?.statusCode,
          data: refreshError?.data
        })
        // Clear auth state and redirect to login
        authToken.value = ''
        user.value = null
        localStorage.removeItem('authToken')
        localStorage.removeItem('user')
        localStorage.removeItem('refreshToken')
        throw refreshError
      }
    }

    throw error
  }
}

// Automatic token refresh interval (every 14 minutes to stay ahead of 15-minute expiration)
let tokenRefreshInterval = null

const startTokenRefreshTimer = () => {
  // Clear any existing timer
  if (tokenRefreshInterval) {
    clearInterval(tokenRefreshInterval)
  }

  // Refresh token every 14 minutes (840 seconds)
  tokenRefreshInterval = setInterval(async () => {
    if (authToken.value && user.value) {
      console.log('=== AUTOMATIC TOKEN REFRESH ===')
      try {
        await refreshToken()
        console.log('Automatic token refresh successful')
      } catch (error) {
        console.error('Automatic token refresh failed:', error)
        // Timer will be cleared by logout logic
      }
    }
  }, 14 * 60 * 1000) // 14 minutes
}

const stopTokenRefreshTimer = () => {
  if (tokenRefreshInterval) {
    clearInterval(tokenRefreshInterval)
    tokenRefreshInterval = null
  }
}

// Initialize authentication from localStorage
const initializeAuth = () => {
  console.log('=== INITIALIZE AUTH DEBUG ===')
  const token = localStorage.getItem('authToken')
  const userData = localStorage.getItem('user')
  const refreshTokenData = localStorage.getItem('refreshToken')

  console.log('Stored authToken exists:', !!token)
  console.log('Stored userData exists:', !!userData)
  console.log('Stored refreshToken exists:', !!refreshTokenData)

  if (token) {
    console.log('authToken length:', token.length)
    console.log('authToken starts with:', token.substring(0, 20) + '...')
    console.log('authToken ends with:', token.substring(token.length - 20) + '...')
  }

  if (userData) {
    try {
      const parsedUser = JSON.parse(userData)
      console.log('Parsed user:', parsedUser)
      console.log('User role:', parsedUser.role)
      console.log('User isActive:', parsedUser.isActive)
      user.value = parsedUser
    } catch (error) {
      console.error('Failed to parse user data:', error)
      localStorage.removeItem('user')
    }
  }

  if (token && userData) {
    authToken.value = token
    console.log('Authentication initialized successfully')
    console.log('Current authToken in memory:', authToken.value ? 'set' : 'null')
    console.log('Current user in memory:', user.value ? 'set' : 'null')
  } else {
    console.log('Authentication not initialized - missing token or user data')
    console.log('Missing token:', !token)
    console.log('Missing userData:', !userData)
  }
}

const handleLogout = async () => {
  // Show logout confirmation modal
  showLogoutModal.value = true
}

const confirmLogout = async () => {
  console.log('=== CONFIRM LOGOUT DEBUG ===')
  console.log('confirmLogout: Starting logout process')
  console.log('confirmLogout: authToken before logout:', authToken.value ? 'present' : 'null')
  console.log('confirmLogout: authToken length:', authToken.value?.length || 0)
  console.log('confirmLogout: user before logout:', user.value ? 'present' : 'null')
  console.log('confirmLogout: localStorage authToken exists:', !!localStorage.getItem('authToken'))
  console.log('confirmLogout: localStorage user exists:', !!localStorage.getItem('user'))
  console.log('confirmLogout: localStorage refreshToken exists:', !!localStorage.getItem('refreshToken'))

  try {
    isLoggingOut.value = true

    // Stop automatic token refresh
    stopTokenRefreshTimer()

    console.log('confirmLogout: About to call logout API')

    // Call logout API
    await apiCall('/auth/logout', { method: 'POST' })

    console.log('confirmLogout: Logout API call successful')

    // Clear local state
    authToken.value = ''
    user.value = null
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')

    console.log('confirmLogout: Local state cleared')

    // Close modal
    showLogoutModal.value = false

    // Emit logout event to parent (app.vue)
    emit('logout')

    console.log('confirmLogout: Logout process completed successfully')

  } catch (error) {
    console.error('=== CONFIRM LOGOUT ERROR ===')
    console.error('confirmLogout: Logout failed:', error)
    console.error('confirmLogout: Error type:', error.constructor.name)
    console.error('confirmLogout: Error message:', error.message)
    console.error('confirmLogout: Error status:', error?.status || error?.statusCode)
    console.error('confirmLogout: Error data:', error?.data)
    console.error('confirmLogout: authToken after error:', authToken.value ? 'present' : 'null')
    console.error('confirmLogout: user after error:', user.value ? 'present' : 'null')
    error.value = 'Failed to logout. Please try again.'

    // Close modal on error
    showLogoutModal.value = false

    // Clear error after 5 seconds
    setTimeout(() => {
      error.value = ''
    }, 5000)
  } finally {
    isLoggingOut.value = false
  }
}

const cancelLogout = () => {
  showLogoutModal.value = false
}

const toggleUserDropdown = () => {
  showUserDropdown.value = !showUserDropdown.value
}

const toggleManagementDropdown = () => {
  showManagementDropdown.value = !showManagementDropdown.value
}





// Define emits
const emit = defineEmits(['logout'])


const refreshToken = async () => {
  console.log('=== REFRESH TOKEN DEBUG ===')
  const storedRefreshToken = localStorage.getItem('refreshToken')
  console.log('Stored refreshToken exists:', !!storedRefreshToken)
  console.log('Stored refreshToken length:', storedRefreshToken?.length || 0)

  if (!storedRefreshToken) {
    console.error('No refresh token found in localStorage')
    throw new Error('No refresh token available')
  }

  try {
    console.log('Making refresh token request...')
    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: storedRefreshToken })
    })

    console.log('Refresh response status:', response.status)
    const data = await response.json()
    console.log('Refresh response data:', data)

    if (!response.ok) {
      console.error('Refresh token request failed:', response.status, data)
      throw new Error('Token refresh failed')
    }

    if (!data.data?.accessToken) {
      console.error('No access token in refresh response:', data)
      throw new Error('Invalid refresh response')
    }

    // Update both access token and refresh token if provided
    authToken.value = data.data.accessToken
    localStorage.setItem('authToken', authToken.value)

    if (data.data.refreshToken) {
      localStorage.setItem('refreshToken', data.data.refreshToken)
      console.log('Refresh token also updated')
    }

    console.log('Token refreshed successfully')
    return data
  } catch (error) {
    console.error('Refresh token error:', error)
    // Clear auth state and redirect to login on refresh failure
    authToken.value = ''
    user.value = null
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')
    throw error
  }
}

// Data fetching functions
const fetchCategories = async () => {
  try {
    const data = await apiCall('/categories')
    categories.value = data.data

    // Detect categories with low stock items
    await detectCategoriesWithLowStock()

    return data.data
  } catch (error) {
    error.value = 'Failed to load categories'
    throw error
  }
}

// Detect categories that have low stock items
const detectCategoriesWithLowStock = async () => {
  try {
    const lowStockItems = await apiCall('/reports/low-stock')
    const lowStockItemIds = new Set(lowStockItems.data.alerts.map(alert => alert.itemId))

    // Get all items to map them to categories
    const allItemsResponse = await apiCall('/items?limit=1000') // Get all items
    const allItems = allItemsResponse.data.items || []

    // Create a map of category IDs to their items
    const categoryItemsMap = new Map()
    allItems.forEach(item => {
      if (!categoryItemsMap.has(item.categoryId)) {
        categoryItemsMap.set(item.categoryId, [])
      }
      categoryItemsMap.get(item.categoryId).push(item)
    })

    // Mark categories that have low stock items
    categoriesWithLowStock.value = categories.value.map(category => {
      const categoryItems = categoryItemsMap.get(category.id) || []
      const hasLowStock = categoryItems.some(item => lowStockItemIds.has(item.id))

      return {
        ...category,
        items: categoryItems, // Include items for reference
        hasLowStock
      }
    })

    console.log('Categories with low stock detected:', categoriesWithLowStock.value.filter(c => c.hasLowStock))
  } catch (error) {
    console.error('Failed to detect categories with low stock:', error)
    // Fallback: just copy categories without low stock detection
    categoriesWithLowStock.value = categories.value.map(category => ({
      ...category,
      hasLowStock: false
    }))
  }
}

 // SKU validation function
 const existingSKUs = ref(new Set())

 const checkSKUExists = async (sku) => {
   if (!sku || sku.trim() === '') return false

   console.log(`=== SKU CHECK START ===`)
   console.log(`Checking if SKU exists: "${sku}"`)

   try {
     // Check against existing items in memory first
     if (existingSKUs.value.has(sku.toUpperCase())) {
       console.log(`SKU "${sku}" found in memory cache`)
       console.log(`=== SKU CHECK END (CACHED) ===`)
       return true
     }

     console.log(`SKU "${sku}" not in cache, checking with server...`)

     // If not in memory, check with server
     const data = await apiCall(`/items?search=${encodeURIComponent(sku)}&limit=1`)
     const items = data.data?.items || []

     console.log(`Server returned ${items.length} items for SKU search`)

     // Check if any item has this SKU
     const skuExists = items.some(item => item.sku.toUpperCase() === sku.toUpperCase())

     if (skuExists) {
       console.log(`SKU "${sku}" exists in database`)
       existingSKUs.value.add(sku.toUpperCase())
       console.log(`Added SKU "${sku}" to memory cache`)
     } else {
       console.log(`SKU "${sku}" is available`)
     }

     console.log(`=== SKU CHECK END (${skuExists ? 'EXISTS' : 'AVAILABLE'}) ===`)
     return skuExists
   } catch (error) {
     console.error('=== SKU CHECK ERROR ===')
     console.error('Error checking SKU existence:', error)
     console.error('Error details:', {
       message: error?.message,
       status: error?.status || error?.statusCode,
       response: error?.response || error?.data
     })
     console.error('=== SKU CHECK ERROR END ===')
     // If we can't check, assume it might exist to be safe
     return true
   }
 }

 const validateSKU = async (sku) => {
   console.log(`=== SKU VALIDATION START ===`)
   console.log(`Validating SKU: "${sku}"`)

   if (!sku || sku.trim() === '') {
     console.log('SKU validation failed: SKU is required')
     console.log(`=== SKU VALIDATION END (REQUIRED) ===`)
     return 'SKU is required'
   }

   if (sku.length > 50) {
     console.log(`SKU validation failed: SKU too long (${sku.length} characters)`)
     console.log(`=== SKU VALIDATION END (TOO LONG) ===`)
     return 'SKU must be 50 characters or less'
   }

   console.log('SKU passed basic validation, checking existence...')
   const exists = await checkSKUExists(sku)
   if (exists) {
     console.log('SKU validation failed: SKU already exists')
     console.log(`=== SKU VALIDATION END (EXISTS) ===`)
     return 'This SKU already exists. Please choose a different one.'
   }

   console.log('SKU validation passed: SKU is valid and available')
   console.log(`=== SKU VALIDATION END (VALID) ===`)
   return null // Valid SKU
 }

const fetchItems = async (page = 1, search = '', categoryId = null, filters = {}) => {
  try {
    console.log('=== FETCH ITEMS START ===')
    console.log('fetchItems: Parameters - page:', page, 'search:', search, 'categoryId:', categoryId, 'filters:', filters)
    console.log('fetchItems: Current auth state - isAuthenticated:', isAuthenticated.value, 'hasToken:', !!authToken.value)
    isLoading.value = true
    error.value = ''

    const params = new URLSearchParams({
      page: page.toString(),
      limit: itemsPerPage.value.toString(),
      sortBy: sortBy.value,
      sortOrder: sortOrder.value
    })

    if (search) params.append('search', search)

    // Handle category filtering
    if (filters.categoryIds && filters.categoryIds.length > 0) {
      // Multiple categories selected
      params.append('categoryIds', filters.categoryIds.join(','))
    } else if (categoryId) {
      // Single category from sidebar - categoryId is already the ID
      params.append('categoryId', categoryId)
    }

    // Add advanced filters
    if (filters.priceMin !== undefined && filters.priceMin !== '') {
      params.append('priceMin', filters.priceMin.toString())
    }
    if (filters.priceMax !== undefined && filters.priceMax !== '') {
      params.append('priceMax', filters.priceMax.toString())
    }

    console.log('fetchItems: Final URL params:', params.toString())
    const data = await apiCall(`/items?${params}`)
    console.log('fetchItems: Full API response:', data)
    console.log('fetchItems: Response type:', typeof data)
    console.log('fetchItems: Response keys:', Object.keys(data || {}))
    console.log('fetchItems: Response success:', data?.success)
    console.log('fetchItems: Response message:', data?.message)
    console.log('fetchItems: Response statusCode:', data?.statusCode)
    console.log('fetchItems: data.data exists:', !!data?.data)
    console.log('fetchItems: data.data type:', typeof data?.data)
    console.log('fetchItems: data.data keys:', Object.keys(data?.data || {}))
    console.log('fetchItems: data.data.items exists:', !!data?.data?.items)
    console.log('fetchItems: data.data.items type:', typeof data?.data?.items)
    console.log('fetchItems: data.data.items length:', data?.data?.items?.length)
    console.log('fetchItems: data.data.pagination exists:', !!data?.data?.pagination)
    console.log('fetchItems: data.data.pagination keys:', Object.keys(data?.data?.pagination || {}))

    // Enhanced debugging for error cases
    if (!data?.success) {
      console.error('fetchItems: API returned unsuccessful response:', {
        success: data?.success,
        message: data?.message,
        statusCode: data?.statusCode,
        fullResponse: data
      })
    }

    // Debug: Check if response is an error response
    if (data?.success === false) {
      console.error('fetchItems: API returned error response:', data)
      throw new Error(data?.message || 'API returned error response')
    }

    // Check if response has error structure instead
    if (data?.error || data?.message?.includes('error') || data?.success === false) {
      console.error('fetchItems: API returned error response:', data)
      throw new Error(data?.message || 'API returned error response')
    }

    // Check if data.data exists
    if (!data?.data) {
      console.error('fetchItems: No data property in response:', data)
      throw new Error('Invalid API response: missing data property')
    }

    // Check if items exists in data.data
    if (!data.data.items) {
      console.error('fetchItems: No items property in data.data:', data.data)
      throw new Error('Invalid API response: missing items property')
    }

    items.value = data.data.items
    totalItems.value = data.data.pagination.total
    totalPages.value = data.data.pagination.totalPages
    currentPage.value = page

    console.log('fetchItems: Successfully loaded items:', items.value.length)
    console.log('=== FETCH ITEMS END (SUCCESS) ===')
    return data.data
  } catch (error) {
    console.error('=== FETCH ITEMS ERROR ===')
    console.error('Failed to fetch items:', error)
    error.value = 'Failed to load items'
    console.error('=== FETCH ITEMS END (ERROR) ===')
    throw error
  } finally {
    isLoading.value = false
  }
}

const fetchStats = async () => {
  try {
    const data = await apiCall('/dashboard/stats')
    console.log('fetchStats: data=', data)

    if (!data.success) {
      throw new Error(data.message || 'API request failed')
    }

    if (!data.data) {
      throw new Error('API response missing data')
    }

    const statsData = data.data.overview || data.data

    if (!statsData) {
      throw new Error('Failed to get stats data')
    }

    // Store current values for next calculation
    const currentStats = {
      totalItems: statsData.totalItems || 0,
      lowStockItems: statsData.lowStockItems || 0,
      totalCategories: statsData.totalCategories || 0,
      totalInventoryValue: statsData.totalInventoryValue || 0,
      totalTransactions: statsData.totalTransactions || 0,
      recentTransactions: statsData.recentTransactions || 0
    }

    // Store current stats for reset operations
    currentStatsRef.value = { ...currentStats }

    // Calculate percentage changes for new metrics
    stats.value[0].change = calculatePercentageChange(currentStats.lowStockItems, previousStats.value.lowStockItems)
    stats.value[1].change = calculatePercentageChange(currentStats.totalInventoryValue, previousStats.value.totalInventoryValue)
    stats.value[2].change = calculatePercentageChange(currentStats.recentTransactions, previousStats.value.recentTransactions)

    // Calculate stock health percentage (in stock items / total active items)
    const stockHealthPercentage = currentStats.totalItems > 0
      ? Math.round(((currentStats.totalItems - currentStats.lowStockItems) / currentStats.totalItems) * 100)
      : 0
    const previousStockHealth = previousStats.value.totalItems > 0
      ? Math.round(((previousStats.value.totalItems - previousStats.value.lowStockItems) / previousStats.value.totalItems) * 100)
      : 0
    stats.value[3].change = calculatePercentageChange(stockHealthPercentage, previousStockHealth)

    // Update current values for new metrics
    stats.value[0].value = currentStats.lowStockItems.toString()
    stats.value[1].value = currentStats.totalInventoryValue ? `$${currentStats.totalInventoryValue.toLocaleString()}` : '$0'
    stats.value[2].value = currentStats.recentTransactions.toString()
    stats.value[3].value = `${stockHealthPercentage}%`

    // Save current stats for next calculation
    saveCurrentStats(currentStats)

    // Store chart data
    categoryDistribution.value = data.data.categoryDistribution || []
    stockStatusDistribution.value = data.data.stockStatusDistribution || {
      inStock: 0,
      lowStock: 0,
      outOfStock: 0
    }
    topItemsByValue.value = data.data.topItemsByValue || []

    return data.data
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    error.value = 'Failed to load dashboard statistics'
    throw error
  }
}

const fetchLowStockAlerts = async () => {
  console.log('=== FETCH LOW STOCK ALERTS DEBUG ===')
  console.log('fetchLowStockAlerts: authToken.value:', authToken.value)
  console.log('fetchLowStockAlerts: user.value:', user.value)
  console.log('fetchLowStockAlerts: isAuthenticated.value:', isAuthenticated.value)
  console.log('fetchLowStockAlerts: localStorage authToken:', localStorage.getItem('authToken'))
  console.log('fetchLowStockAlerts: localStorage user:', localStorage.getItem('user'))

  try {
    const data = await apiCall('/reports/low-stock')
    if (data.success) {
      const previousAlertCount = lowStockAlerts.value.length
      lowStockAlerts.value = data.data.alerts || []
      lowStockRefreshTrigger.value++

      // Reset dismissal state if there are new low stock alerts
      if (lowStockAlerts.value.length > 0 && lowStockAlerts.value.length !== previousAlertCount) {
        showLowStockAlertDismissed.value = false
      }
    }
  } catch (error) {
    console.error('Failed to fetch low stock alerts:', error)
    // Don't set main error for low stock alerts, just log it
  }
}

const createItem = async (itemData) => {
  try {
    // Filter out null/undefined optional fields to prevent Zod validation issues
    const cleanedData = { ...itemData }
    if (cleanedData.maxStock === null || cleanedData.maxStock === undefined) {
      delete cleanedData.maxStock
    }
    if (cleanedData.description === '') {
      delete cleanedData.description
    }
    if (cleanedData.sku === '') {
      cleanedData.sku = undefined
    }

    console.log('=== CLIENT CREATE ITEM DEBUG ===')
    console.log('Original itemData:', JSON.stringify(itemData, null, 2))
    console.log('Cleaned itemData being sent:', JSON.stringify(cleanedData, null, 2))
    console.log('itemData types:', {
      name: typeof cleanedData.name,
      description: typeof cleanedData.description,
      sku: typeof cleanedData.sku,
      categoryId: typeof cleanedData.categoryId,
      unit: typeof cleanedData.unit,
      minStock: typeof cleanedData.minStock,
      maxStock: typeof cleanedData.maxStock,
      currentStock: typeof cleanedData.currentStock,
      unitCost: typeof cleanedData.unitCost,
      sellingPrice: typeof cleanedData.sellingPrice,
      isActive: typeof cleanedData.isActive
    })
    console.log('=== CLIENT CREATE ITEM DEBUG END ===')

    isLoading.value = true
    const data = await apiCall('/items', {
      method: 'POST',
      body: JSON.stringify(cleanedData)
    })

    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || ''
    }
    await fetchItems(currentPage.value, searchQuery.value, selectedCategory.value, filters)
    await fetchStats()
    await fetchLowStockAlerts()
    return data.data
  } catch (error) {
    console.error('Failed to create item:', error)

    // Handle specific error types with better user feedback
    const statusCode = error?.status || error?.statusCode || error?.data?.statusCode
    if (statusCode === 409) {
      const errorMessage = error?.data?.message || error?.message || 'SKU already exists'
      error.value = `Cannot create item: ${errorMessage}. Please choose a different SKU.`
      console.log('=== 409 ERROR HANDLED ===')
      console.log('Error message set to:', error.value)
    } else if (statusCode === 400) {
      const errorMessage = error?.data?.message || error?.message || 'Invalid item data'
      error.value = `Cannot create item: ${errorMessage}. Please check your input.`
      console.log('=== 400 ERROR HANDLED ===')
      console.log('Error message set to:', error.value)
    } else {
      error.value = error?.data?.message || error?.message || 'Failed to create item'
      console.log('=== GENERIC ERROR HANDLED ===')
      console.log('Error message set to:', error.value)
    }

    throw error
  } finally {
    isLoading.value = false
  }
}

const updateItemAPI = async (id, itemData) => {
  try {
    isLoading.value = true
    console.log('=== UPDATE ITEM API START ===')
    console.log('updateItemAPI: id:', id)
    console.log('updateItemAPI: itemData:', itemData)
    console.log('updateItemAPI: authToken exists:', !!authToken.value)

    const data = await apiCall(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData)
    })

    console.log('updateItemAPI: API response:', data)
    console.log('updateItemAPI: Response success:', data?.success)
    console.log('updateItemAPI: Response message:', data?.message)
    console.log('updateItemAPI: Response data:', data?.data)

    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || ''
    }
    await fetchItems(currentPage.value, searchQuery.value, selectedCategory.value, filters)
    await fetchStats()
    await fetchLowStockAlerts()
    console.log('=== UPDATE ITEM API END (SUCCESS) ===')
    return data.data
  } catch (error) {
    console.error('=== UPDATE ITEM API ERROR ===')
    console.error('Failed to update item:', error)
    console.error('Error details:', {
      message: error?.message,
      status: error?.status || error?.statusCode,
      response: error?.response || error?.data
    })
    error.value = error.message || 'Failed to update item'
    console.log('=== UPDATE ITEM API END (ERROR) ===')
    throw error
  } finally {
    isLoading.value = false
  }
}

const deleteItemAPI = async (id) => {
  try {
    isLoading.value = true
    console.log('=== DELETE ITEM API START ===')
    console.log('deleteItemAPI: Deleting item with ID:', id)
    console.log('deleteItemAPI: Current page:', currentPage.value)
    console.log('deleteItemAPI: Total items before deletion:', totalItems.value)

    await apiCall(`/items/${id}`, { method: 'DELETE' })

    console.log('deleteItemAPI: Item deleted successfully from database')

    // Refresh stats and categories first
    await Promise.all([
      fetchStats(),
      fetchCategories(),
      fetchLowStockAlerts()
    ])

    // Update low stock detection for categories
    await detectCategoriesWithLowStock()

    // Clear previous stats to establish fresh baseline for percentage calculations
    clearPreviousStats()

    // Check if we need to adjust pagination
    const wasLastItemOnPage = items.value.length === 1 && currentPage.value > 1

    console.log('deleteItemAPI: Was last item on page:', wasLastItemOnPage)
    console.log('deleteItemAPI: Items on current page before refresh:', items.value.length)

    // Refresh items with pagination adjustment if needed
    if (wasLastItemOnPage) {
      // If we deleted the last item on the page, go to the previous page
      const newPage = Math.max(1, currentPage.value - 1)
      console.log('deleteItemAPI: Adjusting to previous page:', newPage)
      const filters = {
        categoryIds: selectedFilterCategories.value,
        priceMin: priceRange.value.min || '',
        priceMax: priceRange.value.max || ''
      }

      // Special handling for "Needs Restock" category
      let categoryId = selectedCategoryId.value
      if (selectedCategory.value === 'Needs Restock') {
        // Apply low stock filter
        filters.stockStatus = 'low-stock'
        categoryId = null // Search across all items for low stock
      }

      await fetchItems(newPage, searchQuery.value, categoryId, filters)
    } else {
      // Otherwise, refresh the current page
      console.log('deleteItemAPI: Refreshing current page:', currentPage.value)
      const filters = {
        categoryIds: selectedFilterCategories.value,
        priceMin: priceRange.value.min || '',
        priceMax: priceRange.value.max || ''
      }

      // Special handling for "Needs Restock" category
      let categoryId = selectedCategoryId.value
      if (selectedCategory.value === 'Needs Restock') {
        // Apply low stock filter
        filters.stockStatus = 'low-stock'
        categoryId = null // Search across all items for low stock
      }

      await fetchItems(currentPage.value, searchQuery.value, categoryId, filters)
    }

    console.log('deleteItemAPI: Items refreshed successfully')
    console.log('deleteItemAPI: Total items after deletion:', totalItems.value)
    console.log('=== DELETE ITEM API END (SUCCESS) ===')
  } catch (error) {
    console.error('=== DELETE ITEM API ERROR ===')
    console.error('Failed to delete item:', error)
    console.error('Error details:', {
      message: error?.message,
      status: error?.status || error?.statusCode,
      response: error?.response || error?.data
    })

    // Clear any existing success message
    success.value = ''

    error.value = error.message || 'Failed to delete item'

    // Clear error after 5 seconds
    setTimeout(() => {
      error.value = ''
    }, 5000)

    console.log('=== DELETE ITEM API END (ERROR) ===')
    throw error
  } finally {
    isLoading.value = false
  }
}

const createCategoryAPI = async (categoryData) => {
  try {
    isCreatingCategory.value = true
    categoryError.value = ''

    // DEBUG: Log the data being sent to the server
    console.log('=== FRONTEND CATEGORY CREATION DEBUG ===')
    console.log('Category data being sent:', JSON.stringify(categoryData, null, 2))
    console.log('Category name being sent:', categoryData.name)
    console.log('Category description being sent:', categoryData.description)
    console.log('Category isActive being sent:', categoryData.isActive)

    const data = await apiCall('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData)
    })

    console.log('Category created successfully:', data)
    console.log('=== FRONTEND CATEGORY CREATION SUCCESS ===')
    return data.data
  } catch (error) {
    console.error('=== FRONTEND CATEGORY CREATION ERROR ===')
    console.error('Failed to create category:', error)
    console.error('Error status:', error?.status || error?.statusCode)
    console.error('Error message:', error?.message)
    console.error('Error data:', error?.data)
    console.error('=== FRONTEND CATEGORY CREATION ERROR END ===')

    // Handle specific error types with better user feedback
    const statusCode = error?.status || error?.statusCode || error?.data?.statusCode
    if (statusCode === 409) {
      const errorMessage = error?.data?.message || error?.message || 'Category name already exists'
      categoryError.value = `Cannot create category: ${errorMessage}. Please choose a different name.`
    } else if (statusCode === 400) {
      const errorMessage = error?.data?.message || error?.message || 'Invalid category data'
      categoryError.value = `Cannot create category: ${errorMessage}. Please check your input.`
    } else if (statusCode === 403) {
      const errorMessage = error?.data?.message || error?.message || 'Insufficient permissions'
      categoryError.value = `Cannot create category: ${errorMessage}. Admin or manager role required.`
    } else {
      categoryError.value = error?.data?.message || error?.message || 'Failed to create category'
    }

    throw error
  } finally {
    isCreatingCategory.value = false
  }
}

const updateCategoryAPI = async (categoryId, categoryData) => {
  try {
    isUpdatingCategory.value = true
    editCategoryError.value = ''

    const data = await apiCall(`/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData)
    })

    console.log('Category updated successfully:', data)
    return data.data
  } catch (error) {
    console.error('Failed to update category:', error)
    console.error('Error status:', error?.status || error?.statusCode)
    console.error('Error message:', error?.message)
    console.error('Error data:', error?.data)

    // Handle specific error types with better user feedback
    const statusCode = error?.status || error?.statusCode || error?.data?.statusCode
    if (statusCode === 409) {
      const errorMessage = error?.data?.message || error?.message || 'Category name already exists'
      editCategoryError.value = `Cannot update category: ${errorMessage}. Please choose a different name.`
    } else if (statusCode === 400) {
      const errorMessage = error?.data?.message || error?.message || 'Invalid category data'
      editCategoryError.value = `Cannot update category: ${errorMessage}. Please check your input.`
    } else if (statusCode === 403) {
      const errorMessage = error?.data?.message || error?.message || 'Insufficient permissions'
      editCategoryError.value = `Cannot update category: ${errorMessage}. Admin or manager role required.`
    } else if (statusCode === 404) {
      const errorMessage = error?.data?.message || error?.message || 'Category not found'
      editCategoryError.value = `Category not found: ${errorMessage}`
    } else {
      editCategoryError.value = error?.data?.message || error?.message || 'Failed to update category'
    }

    throw error
  } finally {
    isUpdatingCategory.value = false
  }
}

const deleteCategoryAPI = async (categoryId) => {
  try {
    isDeletingCategory.value = true

    const data = await apiCall(`/categories/${categoryId}`, {
      method: 'DELETE'
    })

    console.log('Category deleted successfully:', data)
    return data
  } catch (error) {
    console.error('Failed to delete category:', error)

    // Handle specific error types with better user feedback
    const statusCode = error?.status || error?.statusCode || error?.data?.statusCode
    if (statusCode === 409) {
      const errorMessage = error?.data?.message || error?.message || 'Category has items'
      throw new Error(`Cannot delete category: ${errorMessage}. Please move or delete all items first.`)
    } else if (statusCode === 404) {
      const errorMessage = error?.data?.message || error?.message || 'Category not found'
      throw new Error(`Category not found: ${errorMessage}`)
    } else if (statusCode === 403) {
      const errorMessage = error?.data?.message || error?.message || 'Insufficient permissions'
      throw new Error(`Cannot delete category: ${errorMessage}. Admin or manager role required.`)
    } else {
      throw new Error(error?.data?.message || error?.message || 'Failed to delete category')
    }
  } finally {
    isDeletingCategory.value = false
  }
}


const initializeData = async () => {
  try {
    await Promise.all([
      fetchCategories(),
      fetchItems(1, '', null, {}),
      fetchStats(),
      fetchLowStockAlerts()
    ])
  } catch (error) {
    console.error('Failed to initialize data:', error)
    error.value = 'Failed to load initial data'
  }
}

// SKU validation watcher
 watch(() => newItem.value.sku, async (newSKU) => {
   if (newSKU && newSKU.trim() !== '') {
     isValidatingSKU.value = true
     skuError.value = ''

     try {
       const validationError = await validateSKU(newSKU)
       skuError.value = validationError || ''
     } catch (error) {
       console.error('SKU validation error:', error)
       skuError.value = 'Error validating SKU'
     } finally {
       isValidatingSKU.value = false
     }
   } else {
     skuError.value = ''
   }
 })

// Lifecycle
onMounted(async () => {
  await initializeAuth()

  // Start automatic token refresh timer if authenticated
  if (authToken.value && user.value) {
    startTokenRefreshTimer()
  }

  await initializeData()

  // Add click outside handler for dropdown
  const handleClickOutside = (event) => {
    const dropdown = event.target.closest('.relative')
    if (!dropdown) {
      showUserDropdown.value = false
      showManagementDropdown.value = false
    }
  }

  document.addEventListener('click', handleClickOutside)
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
    stopTokenRefreshTimer()
  })
})

// Computed properties
const totalItemsInSystem = computed(() => currentStatsRef.value.totalItems || 0)

const filteredItems = computed(() => {
  let filtered = items.value

  // Only apply stock status filter client-side (other filters are handled server-side)
  if (selectedStockStatus.value) {
    filtered = filtered.filter(item => {
      const status = getStockStatus(item).toLowerCase().replace(' ', '-')
      return status === selectedStockStatus.value
    })
  }

  return filtered
})

const isAuthenticated = computed(() => !!user.value)

// Role-based computed properties
const isAdmin = computed(() => user.value?.role === 'admin')
const isManager = computed(() => user.value?.role === 'manager')
const isUser = computed(() => user.value?.role === 'user')
const canManageItems = computed(() => isAdmin.value || isManager.value)
const canManageCategories = computed(() => isAdmin.value || isManager.value)

const categoryOptions = computed(() => {
  const options = [{ value: '', label: 'Select Category' }]
  categories.value.forEach(category => {
    options.push({
      value: category.id,
      label: category.name
    })
  })
  return options
})

const deletableCategories = computed(() => {
  return categories.value.filter(category => category._count?.items === 0)
})

const activeFilters = computed(() => {
  const filters = []

  // Category filters
  if (selectedFilterCategories.value.length > 0) {
    const categoryNames = selectedFilterCategories.value.map(catId => {
      const category = categories.value.find(c => c.id === catId)
      return category ? category.name : catId
    }).join(', ')
    filters.push({
      key: 'categories',
      label: 'Categories',
      value: categoryNames
    })
  }

  // Stock status filter
  if (selectedStockStatus.value) {
    const statusLabels = {
      'in-stock': 'In Stock',
      'low-stock': 'Low Stock',
      'out-of-stock': 'Out of Stock'
    }
    filters.push({
      key: 'stockStatus',
      label: 'Stock Status',
      value: statusLabels[selectedStockStatus.value] || selectedStockStatus.value
    })
  }

  // Price range filter
  if (priceRange.value.min !== '' || priceRange.value.max !== '') {
    const min = priceRange.value.min ? `$${priceRange.value.min}` : '0'
    const max = priceRange.value.max ? `$${priceRange.value.max}` : '∞'
    filters.push({
      key: 'priceRange',
      label: 'Price Range',
      value: `${min} - ${max}`
    })
  }

  return filters
})

const unitOptions = computed(() => [
  { value: 'piece', label: 'Piece' },
  { value: 'kg', label: 'Kilogram' },
  { value: 'liter', label: 'Liter' },
  { value: 'box', label: 'Box' },
  { value: 'pack', label: 'Pack' },
  { value: 'set', label: 'Set' }
])

// Filter methods
const applyFilters = () => {
  selectedFilterCategories.value = [...tempSelectedCategories.value]
  selectedStockStatus.value = tempStockStatus.value
  priceRange.value = { ...tempPriceRange.value }

  // Build filter object for server-side filtering
  const filters = {
    categoryIds: selectedFilterCategories.value,
    priceMin: priceRange.value.min || '',
    priceMax: priceRange.value.max || ''
  }

  // Special handling for "Needs Restock" category
  let categoryId = selectedCategoryId.value
  if (selectedCategory.value === 'Needs Restock') {
    // Apply low stock filter
    filters.stockStatus = 'low-stock'
    categoryId = null // Search across all items for low stock
  }

  // Fetch items with server-side filters
  fetchItems(1, searchQuery.value, categoryId, filters)
}

// Watch for category changes and apply filters
watch(() => selectedCategory.value, () => {
  const filters = {
    categoryIds: selectedFilterCategories.value,
    priceMin: priceRange.value.min || '',
    priceMax: priceRange.value.max || ''
  }

  // Special handling for "Needs Restock" category
  let categoryId = selectedCategoryId.value
  if (selectedCategory.value === 'Needs Restock') {
    // Apply low stock filter
    selectedStockStatus.value = 'low-stock'
    categoryId = null // Search across all items for low stock
  } else {
    // Reset stock status filter when selecting other categories
    selectedStockStatus.value = ''
  }

  fetchItems(1, searchQuery.value, categoryId, filters)
})

const resetFilters = () => {
  tempSelectedCategories.value = []
  tempStockStatus.value = ''
  tempPriceRange.value = { min: '', max: '' }
}

const removeFilter = (filterKey) => {
  if (filterKey === 'categories') {
    selectedFilterCategories.value = []
    tempSelectedCategories.value = []
  } else if (filterKey === 'stockStatus') {
    selectedStockStatus.value = ''
    tempStockStatus.value = ''
  } else if (filterKey === 'priceRange') {
    priceRange.value = { min: '', max: '' }
    tempPriceRange.value = { min: '', max: '' }
  }

  // Special handling for "Needs Restock" category
  let categoryId = selectedCategoryId.value
  if (selectedCategory.value === 'Needs Restock') {
    // Apply low stock filter
    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || '',
      stockStatus: 'low-stock'
    }
    fetchItems(1, searchQuery.value, null, filters)
    return
  }

  // If removing stock status filter and not in "Needs Restock" category, reset it
  if (filterKey === 'stockStatus' && selectedCategory.value !== 'Needs Restock') {
    selectedStockStatus.value = ''
  }

  applyFilters()
}

const clearAllFilters = () => {
  selectedFilterCategories.value = []
  selectedStockStatus.value = ''
  priceRange.value = { min: '', max: '' }
  tempSelectedCategories.value = []
  tempStockStatus.value = ''
  tempPriceRange.value = { min: '', max: '' }

  // Special handling for "Needs Restock" category
  let categoryId = selectedCategoryId.value
  if (selectedCategory.value === 'Needs Restock') {
    // Apply low stock filter
    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || '',
      stockStatus: 'low-stock'
    }
    fetchItems(1, searchQuery.value, null, filters)
    return
  }

  // If clearing all filters and not in "Needs Restock" category, reset stock status
  if (selectedCategory.value !== 'Needs Restock') {
    selectedStockStatus.value = ''
  }

  applyFilters()
}

// Methods
const addNewItem = async () => {
  // Clear any previous error
  error.value = ''

  // Validate required fields
  if (!newItem.value.name || !newItem.value.name.trim()) {
    error.value = 'Item name is required'
    return
  }

  if (!newItem.value.categoryId) {
    error.value = 'Category is required'
    return
  }

  if (!newItem.value.unit) {
    error.value = 'Unit is required'
    return
  }

  if (!newItem.value.unitCost || newItem.value.unitCost <= 0) {
    error.value = 'Unit cost must be a positive number'
    return
  }

  if (!newItem.value.sellingPrice || newItem.value.sellingPrice <= 0) {
    error.value = 'Selling price must be a positive number'
    return
  }

  if (newItem.value.currentStock < 0) {
    error.value = 'Current stock cannot be negative'
    return
  }

  if (newItem.value.minStock < 0) {
    error.value = 'Minimum stock cannot be negative'
    return
  }

  // Prevent submission if there's a SKU error
  if (skuError.value) {
    console.log('Cannot submit form: SKU validation error exists')
    return
  }

  try {
    // Show loading overlay
    isItemOperationLoading.value = true
    const itemData = await createItem(newItem.value)

    // Upload image if selected
    if (selectedImageFile.value) {
      try {
        await uploadImage(itemData.id)
        // Refresh the items list to show the new image
        const filters = {
          categoryIds: selectedFilterCategories.value,
          priceMin: priceRange.value.min || '',
          priceMax: priceRange.value.max || ''
        }
   
        // Special handling for "Needs Restock" category
        let categoryId = selectedCategoryId.value
        if (selectedCategory.value === 'Needs Restock') {
          // Apply low stock filter
          filters.stockStatus = 'low-stock'
          categoryId = null // Search across all items for low stock
        }
   
        await fetchItems(currentPage.value, searchQuery.value, categoryId, filters)
        success.value = 'Item and image uploaded successfully!'
      } catch (imageError) {
        console.error('Image upload failed:', imageError)
        error.value = 'Item created but image upload failed. You can try uploading the image later.'
        // Don't fail the whole operation if image upload fails
      }
    } else {
      success.value = 'Item added successfully!'
    }

    // Reset form
    newItem.value = {
      name: '',
      description: '',
      sku: '',
      categoryId: '',
      unit: 'piece',
      minStock: 10,
      maxStock: null,
      currentStock: 0,
      unitCost: 0,
      sellingPrice: 0,
      isActive: true
    }

    // Clear SKU validation state
    skuError.value = ''
    existingSKUs.value.clear()

    resetImageUpload()
    showAddModal.value = false
  } catch (error) {
    console.error('Failed to add item:', error)

    // Show user-friendly error message instead of alert
    // The error message is already set in createItem function
    // Don't close the modal so user can fix the issue
    console.log('Add item failed, modal will remain open for user to fix issues')
  } finally {
    // Hide loading overlay
    isItemOperationLoading.value = false
  }
}

const addNewCategory = async () => {
  try {
    const categoryData = await createCategoryAPI(newCategory.value)

    // Reset form
    newCategory.value = {
      name: '',
      description: '',
      isActive: true
    }

    // Clear any existing errors
    categoryError.value = ''

    // Close modal
    showAddCategoryModal.value = false

    // Refresh categories and stats to show the new category
    await fetchCategories()
    await fetchStats()
    await fetchLowStockAlerts()

    console.log('Category added successfully:', categoryData)
  } catch (error) {
    console.error('Failed to add category:', error)

    // Show user-friendly error message
    // The error message is already set in createCategoryAPI function
    // Don't close the modal so user can fix the issue
    console.log('Add category failed, modal will remain open for user to fix issues')
  }
}

const selectCategoryForEdit = (categoryId) => {
  selectedCategoryForEdit.value = categoryId
  const category = categories.value.find(c => c.id === categoryId)
  if (category) {
    editCategory.value = {
      name: category.name,
      description: category.description || '',
      isActive: category.isActive
    }
  }
}

const updateCategory = async () => {
  if (!selectedCategoryForEdit.value) return

  try {
    const categoryData = {
      name: editCategory.value.name,
      description: editCategory.value.description,
      isActive: editCategory.value.isActive
    }

    await updateCategoryAPI(selectedCategoryForEdit.value, categoryData)

    // Reset form
    editCategory.value = {
      name: '',
      description: '',
      isActive: true
    }
    selectedCategoryForEdit.value = ''
    editCategoryError.value = ''

    // Close modal
    showEditCategoryModal.value = false

    // Refresh categories and stats
    await fetchCategories()
    await fetchStats()
    await fetchLowStockAlerts()

    // Update low stock detection for categories
    await detectCategoriesWithLowStock()

    console.log('Category updated successfully')
  } catch (error) {
    console.error('Failed to update category:', error)
  }
}

const openDeleteCategoryModal = (category) => {
  console.log('=== OPEN DELETE CATEGORY MODAL ===')
  console.log('Opening delete modal for category:', category)
  console.log('Category has items:', category._count?.items || 0)

  categoryToDelete.value = category
  showDeleteCategoryModal.value = true

  console.log('Delete modal opened, categoryToDelete set to:', categoryToDelete.value)
  console.log('=== OPEN DELETE CATEGORY MODAL END ===')
}

const deleteCategory = async () => {
  console.log('=== DELETE CATEGORY DEBUG START ===')
  console.log('deleteCategory: categoryToDelete.value:', categoryToDelete.value)
  console.log('deleteCategory: categoryToDelete.value type:', typeof categoryToDelete.value)
  console.log('deleteCategory: categoryToDelete.value is null:', categoryToDelete.value === null)
  console.log('deleteCategory: categoryToDelete.value is undefined:', categoryToDelete.value === undefined)

  if (!categoryToDelete.value) {
    console.error('deleteCategory: No category selected for deletion - categoryToDelete.value is:', categoryToDelete.value)
    return
  }

  // Additional safety check: ensure the category has required properties
  if (!categoryToDelete.value.id || !categoryToDelete.value.name) {
    console.error('deleteCategory: Category is missing required properties:', categoryToDelete.value)
    console.error('deleteCategory: categoryToDelete.value.id:', categoryToDelete.value.id)
    console.error('deleteCategory: categoryToDelete.value.name:', categoryToDelete.value.name)
    return
  }

  try {
    console.log('=== DELETE CATEGORY START ===')
    console.log('deleteCategory: About to access categoryToDelete.value.name')
    console.log('deleteCategory: categoryToDelete.value at access time:', categoryToDelete.value)
    console.log('deleteCategory: Deleting category:', categoryToDelete.value.name)
    console.log('deleteCategory: Category ID:', categoryToDelete.value.id)
    console.log('deleteCategory: Category has items:', categoryToDelete.value._count?.items || 0)

    // Clear any previous error
    deleteCategoryError.value = ''

    await deleteCategoryAPI(categoryToDelete.value.id)

    // Store the category name before clearing the reference
    const deletedCategoryName = categoryToDelete.value.name

    console.log('deleteCategory: API call successful, category deleted')

    // Show success message
    success.value = `Category "${deletedCategoryName}" has been successfully deleted`

    // Close modal
    showDeleteCategoryModal.value = false
    categoryToDelete.value = null

    // Refresh categories and stats to reflect the deletion
    await fetchCategories()
    await fetchStats()
    await fetchLowStockAlerts()

    // Update low stock detection for categories
    await detectCategoriesWithLowStock()

    // Clear previous stats to establish fresh baseline for percentage calculations
    clearPreviousStats()

    // If the deleted category was selected, reset to "All Items"
    if (selectedCategory.value === deletedCategoryName) {
      selectedCategory.value = 'All Items'
      selectedCategoryId.value = null
      const filters = {
        categoryIds: selectedFilterCategories.value,
        priceMin: priceRange.value.min || '',
        priceMax: priceRange.value.max || ''
      }
      await fetchItems(1, searchQuery.value, null, filters)
    }

    // Clear success message after 3 seconds
    setTimeout(() => {
      success.value = ''
    }, 3000)

    console.log('=== DELETE CATEGORY END (SUCCESS) ===')
  } catch (error) {
    console.error('=== DELETE CATEGORY ERROR ===')
    console.error('Failed to delete category:', error)
    console.error('Error type:', error.constructor.name)
    console.error('Error message:', error.message)
    console.error('Error status:', error?.status || error?.statusCode)
    console.error('Error data:', error?.data)

    // Show error message in modal (don't close modal)
    deleteCategoryError.value = error.message || 'Failed to delete category'

    console.log('=== DELETE CATEGORY END (ERROR) ===')
  }
}

const deleteSelectedCategory = async () => {
  console.log('=== DELETE SELECTED CATEGORY DEBUG START ===')
  console.log('deleteSelectedCategory: selectedCategoryForDeletion.value:', selectedCategoryForDeletion.value)
  console.log('deleteSelectedCategory: categories.value length:', categories.value.length)
  console.log('deleteSelectedCategory: categories.value:', categories.value)

  if (!selectedCategoryForDeletion.value) {
    console.error('deleteSelectedCategory: No category selected for deletion')
    return
  }

  // Find the selected category
  const category = categories.value.find(c => c.id === selectedCategoryForDeletion.value)
  console.log('deleteSelectedCategory: Found category:', category)
  console.log('deleteSelectedCategory: category type:', typeof category)
  console.log('deleteSelectedCategory: category is null:', category === null)
  console.log('deleteSelectedCategory: category is undefined:', category === undefined)

  if (!category) {
    console.error('deleteSelectedCategory: Selected category not found')
    return
  }

  // Additional validation: ensure category has required properties
  if (!category.id || !category.name) {
    console.error('deleteSelectedCategory: Category is missing required properties:', category)
    return
  }

  // Set the category to delete and use the existing delete method
  console.log('deleteSelectedCategory: Setting categoryToDelete.value to:', category)
  categoryToDelete.value = category
  console.log('deleteSelectedCategory: categoryToDelete.value after assignment:', categoryToDelete.value)
  selectedCategoryForDeletion.value = ''

  // Small delay to ensure Vue reactivity has processed the assignment
  await new Promise(resolve => setTimeout(resolve, 0))

  // Call the existing delete method
  console.log('deleteSelectedCategory: About to call deleteCategory()')
  await deleteCategory()
  console.log('=== DELETE SELECTED CATEGORY DEBUG END ===')
}

const closeDeleteCategoryModal = () => {
  showDeleteCategoryModal.value = false
  categoryToDelete.value = null
  selectedCategoryForDeletion.value = ''
  deleteCategoryError.value = ''
}

const handleEnterKey = () => {
  if (categoryToDelete.value && categoryToDelete.value._count?.items === 0) {
    confirmDeleteCategory()
  } else if (!categoryToDelete.value && selectedCategoryForDeletion.value && deletableCategories.value.length > 0) {
    confirmDeleteSelectedCategory()
  }
}

const confirmDeleteCategory = async () => {
  await deleteCategory()
}

const confirmDeleteSelectedCategory = async () => {
  await deleteSelectedCategory()
}

const openItemDetail = (item) => {
  selectedItem.value = item
}

const openEditModal = (item) => {
  console.log('=== OPEN EDIT MODAL START ===')
  console.log('openEditModal: item data:', item)
  console.log('openEditModal: item.categoryId:', item.categoryId)
  console.log('openEditModal: item.category:', item.category)
  console.log('openEditModal: selectedItem before opening modal:', selectedItem.value)

  editItemForm.value = {
    name: item.name,
    description: item.description || '',
    sku: item.sku,
    categoryId: item.categoryId,
    unit: item.unit,
    minStock: item.minStock,
    maxStock: item.maxStock,
    currentStock: item.currentStock,
    unitCost: item.unitCost,
    sellingPrice: item.sellingPrice,
    isActive: item.isActive
  }

  console.log('openEditModal: editItemForm populated:', editItemForm.value)
  console.log('=== OPEN EDIT MODAL END ===')

  showEditModal.value = true
  // DEBUG: Don't clear selectedItem to preserve it for update operation
  console.log('openEditModal: NOT clearing selectedItem - keeping it for update operation')
  console.log('openEditModal: selectedItem after opening modal:', selectedItem.value)
}

const updateItem = async () => {
  try {
    // Show loading overlay
    isItemOperationLoading.value = true

    console.log('=== UPDATE ITEM START ===')
    console.log('updateItem: selectedItem exists:', !!selectedItem.value)
    console.log('updateItem: selectedItem.id:', selectedItem.value?.id)
    console.log('updateItem: editItemForm data:', editItemForm.value)

    if (!selectedItem.value) {
      console.error('updateItem: No item selected for update - this should not happen with the fix')
      alert('No item selected for update')
      return
    }

    console.log('updateItem: Proceeding with update operation')

    // Validate required fields
    if (!editItemForm.value.name || !editItemForm.value.sku || !editItemForm.value.categoryId) {
      alert('Please fill in all required fields')
      return
    }

    await updateItemAPI(selectedItem.value.id, editItemForm.value)

    // Upload image if selected
    if (selectedImageFile.value) {
      try {
        await uploadImage(selectedItem.value.id)
        // Refresh the items list to show the updated image
        const filters = {
          categoryIds: selectedFilterCategories.value,
          priceMin: priceRange.value.min || '',
          priceMax: priceRange.value.max || ''
        }

        // Special handling for "Needs Restock" category
        let categoryId = selectedCategoryId.value
        if (selectedCategory.value === 'Needs Restock') {
          // Apply low stock filter
          filters.stockStatus = 'low-stock'
          categoryId = null // Search across all items for low stock
        }

        await fetchItems(currentPage.value, searchQuery.value, categoryId, filters)
        success.value = 'Item and image updated successfully!'
      } catch (imageError) {
        console.error('Image upload failed:', imageError)
        error.value = 'Item updated but image upload failed. You can try uploading the image later.'
        // Don't fail the whole operation if image upload fails
      }
    } else {
      success.value = 'Item updated successfully!'
    }

    resetImageUpload()
    showEditModal.value = false
    selectedItem.value = null
    console.log('=== UPDATE ITEM END (SUCCESS) ===')
  } catch (error) {
    console.error('=== UPDATE ITEM ERROR ===')
    console.error('Failed to update item:', error)
    console.error('Error details:', {
      message: error?.message,
      status: error?.status || error?.statusCode,
      response: error?.response || error?.data
    })
    alert(error.message || 'Failed to update item')
    console.log('=== UPDATE ITEM END (ERROR) ===')
  } finally {
    // Hide loading overlay
    isItemOperationLoading.value = false
  }
}

const deleteItem = async (item) => {
  itemToDelete.value = item
  showDeleteItemModal.value = true
}

const confirmDeleteItem = async () => {
  if (!itemToDelete.value) return

  try {
    // Show loading overlay
    isItemOperationLoading.value = true

    isDeletingItem.value = true
    console.log('=== DELETE ITEM START ===')
    console.log('confirmDeleteItem: Deleting item:', itemToDelete.value.name, 'ID:', itemToDelete.value.id)

    await deleteItemAPI(itemToDelete.value.id)

    // Close both modals
    showDeleteItemModal.value = false
    selectedItem.value = null
    itemToDelete.value = null

    // Show success message
    success.value = `"${itemToDelete.value.name}" has been successfully deleted`
    console.log('=== DELETE ITEM END (SUCCESS) ===')
    console.log('Item deleted successfully, modals closed')

    // Clear success message after 3 seconds
    setTimeout(() => {
      success.value = ''
    }, 3000)
  } catch (error) {
    console.error('=== DELETE ITEM ERROR ===')
    console.error('Failed to delete item:', error)

    // Show error message to user
    error.value = error.message || 'Failed to delete item'

    // Clear error after 5 seconds
    setTimeout(() => {
      error.value = ''
    }, 5000)

    console.log('=== DELETE ITEM END (ERROR) ===')
  } finally {
    isDeletingItem.value = false
    // Hide loading overlay
    isItemOperationLoading.value = false
  }
}

const cancelDeleteItem = () => {
  showDeleteItemModal.value = false
  itemToDelete.value = null
}

const handleSearch = async () => {
  try {
    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || ''
    }

    // Special handling for "Needs Restock" category
    let categoryId = selectedCategoryId.value
    if (selectedCategory.value === 'Needs Restock') {
      // Apply low stock filter
      filters.stockStatus = 'low-stock'
      categoryId = null // Search across all items for low stock
    }

    await fetchItems(1, searchQuery.value, categoryId, filters)
  } catch (error) {
    console.error('Search failed:', error)
  }
}

// Debounced search to avoid too many API calls
let searchTimeout = null
const debouncedSearch = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  searchTimeout = setTimeout(() => {
    handleSearch()
  }, 300) // 300ms delay
}

const handleCategoryChange = async () => {
  try {
    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || ''
    }

    // Special handling for "Needs Restock" category
    if (selectedCategory.value === 'Needs Restock') {
      // Apply low stock filter
      selectedStockStatus.value = 'low-stock'
      await fetchItems(1, searchQuery.value, null, filters) // Search across all items for low stock
    } else {
      // Reset stock status filter when selecting other categories
      selectedStockStatus.value = ''
      await fetchItems(1, searchQuery.value, selectedCategoryId.value, filters)
    }
  } catch (error) {
    console.error('Category filter failed:', error)
  }
}

const handlePageChange = async (page) => {
  try {
    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || ''
    }

    // Special handling for "Needs Restock" category
    let categoryId = selectedCategoryId.value
    if (selectedCategory.value === 'Needs Restock') {
      // Apply low stock filter
      filters.stockStatus = 'low-stock'
      categoryId = null // Search across all items for low stock
    }

    await fetchItems(page, searchQuery.value, categoryId, filters)
  } catch (error) {
    console.error('Page change failed:', error)
  }
}

const handleSortChange = async () => {
  try {
    const filters = {
      categoryIds: selectedFilterCategories.value,
      priceMin: priceRange.value.min || '',
      priceMax: priceRange.value.max || ''
    }

    // Special handling for "Needs Restock" category
    let categoryId = selectedCategoryId.value
    if (selectedCategory.value === 'Needs Restock') {
      // Apply low stock filter
      filters.stockStatus = 'low-stock'
      categoryId = null // Search across all items for low stock
    }

    await fetchItems(1, searchQuery.value, categoryId, filters)
  } catch (error) {
    console.error('Sort change failed:', error)
  }
}

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

const getStockStatus = (item) => {
  if (item.currentStock <= 0) return 'Out of Stock'
  if (item.currentStock <= 10) return 'Low Stock'
  return 'In Stock'
}

const getStockStatusColor = (item) => {
  if (item.currentStock <= 0) return 'bg-red-100 text-red-800'
  if (item.currentStock <= 10) return 'bg-yellow-100 text-yellow-800'
  return 'bg-green-100 text-green-800'
}

// Image upload functions
const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedImageFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const uploadImage = async (itemId) => {
  if (!selectedImageFile.value) return null

  try {
    isUploadingImage.value = true

    // Create FormData for file upload
    const formData = new FormData()
    formData.append('image', selectedImageFile.value)
    formData.append('alt', newItem.value.name || 'Item image')
    formData.append('isPrimary', 'true')
    formData.append('sortOrder', '0')

    const response = await fetch(`${API_BASE}/items/${itemId}/images`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken.value}`
        // Don't set Content-Type, let browser set it with boundary for FormData
      },
      body: formData
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Image upload failed')
    }

    return data.data
  } catch (error) {
    console.error('Image upload failed:', error)
    // Show error to user
    error.value = error.message || 'Failed to upload image'
    throw error
  } finally {
    isUploadingImage.value = false
  }
}

const resetImageUpload = () => {
  selectedImageFile.value = null
  imagePreview.value = ''
}

// Stock transaction functions
const openStockInModal = () => {
  transactionForm.value = {
    type: 'IN',
    quantity: 1,
    unitCost: 0,
    reference: '',
    notes: ''
  }
  transactionItem.value = null
  showTransactionModal.value = true
}

const closeTransactionModal = () => {
  showTransactionModal.value = false
  transactionItem.value = null
  selectedTransactionItemId.value = ''
  transactionForm.value = {
    type: 'IN',
    quantity: 1,
    unitCost: 0,
    reference: '',
    notes: ''
  }
}

const selectTransactionItem = () => {
  if (selectedTransactionItemId.value) {
    transactionItem.value = items.value.find(item => item.id === selectedTransactionItemId.value) || null
  } else {
    transactionItem.value = null
  }
}

const recordTransaction = async () => {
  try {
    // Validate required fields
    if (!selectedTransactionItemId.value) {
      error.value = 'Please select an item'
      return
    }

    if (!transactionForm.value.quantity || transactionForm.value.quantity < 1) {
      error.value = 'Quantity must be at least 1'
      return
    }

    if (transactionForm.value.type === 'IN' && (transactionForm.value.unitCost < 0)) {
      error.value = 'Unit cost must be non-negative for stock in transactions'
      return
    }

    const transactionData = {
      itemId: selectedTransactionItemId.value,
      type: transactionForm.value.type,
      quantity: transactionForm.value.quantity,
      unitCost: transactionForm.value.type === 'IN' ? transactionForm.value.unitCost : undefined,
      reference: transactionForm.value.reference || undefined,
      notes: transactionForm.value.notes || undefined
    }

    const response = await apiCall('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData)
    })

    if (response.success) {
      success.value = `Stock ${transactionForm.value.type.toLowerCase()} transaction recorded successfully`
      closeTransactionModal()

      // Refresh data with proper category handling
      const filters = {
        categoryIds: selectedFilterCategories.value,
        priceMin: priceRange.value.min || '',
        priceMax: priceRange.value.max || ''
      }

      // Special handling for "Needs Restock" category
      let categoryId = selectedCategoryId.value
      if (selectedCategory.value === 'Needs Restock') {
        // Apply low stock filter
        filters.stockStatus = 'low-stock'
        categoryId = null // Search across all items for low stock
      }

      await fetchItems(currentPage.value, searchQuery.value, categoryId, filters)
      await fetchStats()
      await fetchLowStockAlerts()

      // Update low stock detection for categories
      await detectCategoriesWithLowStock()

      // Clear success message after 3 seconds
      setTimeout(() => {
        success.value = ''
      }, 3000)
    }
  } catch (error) {
    console.error('Failed to record transaction:', error)
    error.value = error?.data?.message || error?.message || 'Failed to record transaction'
  }
}

// Computed property for transaction form validation
const canSubmitTransaction = computed(() => {
  return transactionForm.value.quantity >= 1 &&
         (transactionForm.value.type !== 'IN' || transactionForm.value.unitCost >= 0)
})

// Low stock alert methods
const dismissLowStockAlert = () => {
  showLowStockAlertDismissed.value = true
}

const goToLowStockCategory = () => {
  selectedCategory.value = 'Needs Restock'
  selectedCategoryId.value = null
  handleCategoryChange()
  dismissLowStockAlert()
}
</script>

<style scoped>
/* File input styling to match dark theme */
input[type="file"] {
  color: white;
}

input[type="file"]::-webkit-file-upload-button {
  background: #ea580c; /* accent-600 */
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

input[type="file"]::-webkit-file-upload-button:hover {
  background: #c2410c; /* accent-700 */
}

/* Select dropdown styling to match dark theme */
select.input-modern {
  color: white;
  background-color: rgba(255, 255, 255, 0.05);
}

select.input-modern option {
  color: white;
  background-color: rgba(38, 38, 38, 0.95);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 8px 12px;
}

select.input-modern option:hover,
select.input-modern option:focus {
  background-color: rgba(147, 51, 234, 0.2);
  color: white;
}

/* Modern filter dropdowns */
select[multiple] {
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.5rem;
  color: white;
  padding: 0.5rem;
  backdrop-filter: blur(8px);
}

select[multiple] option {
  background-color: rgba(38, 38, 38, 0.95);
  color: white;
  padding: 8px 12px;
  border-radius: 4px;
  margin: 2px 0;
}

select[multiple] option:checked {
  background-color: rgba(147, 51, 234, 0.3);
  color: white;
}

select[multiple]:focus {
  outline: none;
  border-color: rgba(147, 51, 234, 0.5);
  box-shadow: 0 0 0 2px rgba(147, 51, 234, 0.2);
}

/* Filter panel animations */
.filter-panel-enter-active,
.filter-panel-leave-active {
  transition: all 0.3s ease;
}

.filter-panel-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.filter-panel-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Analytics section animations */
.animate-fade-in {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Mobile-specific improvements */
@media (max-width: 640px) {
  /* Ensure proper spacing on mobile */
  .card-glass, .card-glass-hover {
    @apply mx-2;
  }

  /* Improve touch targets */
  button, .btn-primary, .btn-secondary, .btn-danger {
    @apply min-h-[44px];
  }

  /* Better text scaling */
  .text-3xl {
    @apply text-2xl;
  }

  /* Improve grid spacing on mobile */
  .grid {
    @apply gap-3;
  }

  /* Mobile filter panel */
  select[multiple] {
    font-size: 14px;
  }
}
</style>