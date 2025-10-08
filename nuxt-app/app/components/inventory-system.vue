<template>
  <div class="min-h-screen">
    <!-- Authentication Check -->
    <div v-if="!isAuthenticated" class="flex items-center justify-center min-h-screen">
      <div class="bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-lg w-full max-w-md mx-4">
        <div class="text-center mb-6">
          <div class="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border-2 border-purple-200 overflow-hidden">
            <img src="/images/logo.png" alt="DRIP FIT CO. Logo" class="w-24 h-24 rounded-full object-cover" />
          </div>
          <h2 class="text-4xl font-bold text-gray-900" style="font-family: 'Creepster', cursive; color: #000000; text-shadow: 3px 3px 6px rgba(0,0,0,0.4);">DRIP FIT CO.</h2>
          <p class="text-gray-600 mt-2">Inventory Management System</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <!-- Error display -->
          <div v-if="loginError" class="bg-red-50 border border-red-200 rounded-lg p-3">
            <p class="text-red-800 text-sm">{{ loginError }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              v-model="loginEmail"
              type="email"
              required
              placeholder="Enter your email"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              :disabled="isLoggingIn"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              v-model="loginPassword"
              type="password"
              required
              placeholder="Enter your password"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              :disabled="isLoggingIn"
            />
          </div>

          <button
            type="submit"
            :disabled="isLoggingIn || !loginEmail || !loginPassword"
            class="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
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

    <!-- Main Application -->
    <div v-else>
      <!-- Error Alert -->
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-6 mt-4">
        {{ error }}
        <button @click="error = ''" class="float-right font-bold">×</button>
      </div>

      <!-- Success Alert -->
      <div v-if="success" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mx-6 mt-4">
        {{ success }}
        <button @click="success = ''" class="float-right font-bold">×</button>
      </div>

      <!-- Header -->
      <header class="bg-gray-900/90 backdrop-blur-sm border-b border-gray-700/50 px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center overflow-hidden border-2 border-purple-200 shadow-sm">
              <img src="/images/logo.png" alt="DRIP FIT CO. Logo" class="w-12 h-12 rounded-full object-cover" />
            </div>
            <div>
              <h1 class="text-3xl font-semibold text-gray-100" style="font-family: 'Creepster', cursive; color: #ffffff; text-shadow: 3px 3px 6px rgba(0,0,0,0.4);">DRIP FIT CO.</h1>
              <p class="text-sm text-gray-300">Inventory Management</p>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                v-model="searchQuery"
                @keyup.enter="handleSearch"
                type="text"
                placeholder="Search inventory..."
                class="pl-10 pr-4 py-2 border border-gray-600 rounded-lg bg-gray-800 text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <button
              v-if="canManageItems"
              @click="showAddModal = true"
              :disabled="isLoading"
              class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus class="w-4 h-4" />
              <span>Add Item</span>
            </button>
            <button
              v-if="canManageCategories"
              @click="showAddCategoryModal = true"
              :disabled="isLoading"
              class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus class="w-4 h-4" />
              <span>Add Category</span>
            </button>
            <button
              v-if="isAuthenticated && canManageCategories"
              @click="showDeleteCategoryModal = true"
              :disabled="!categories.length || isLoading"
              class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              :title="`Delete a category (Role: ${user?.role || 'none'})`"
            >
              <X class="w-4 h-4" />
              <span>Delete Category</span>
            </button>
            <div class="relative user-menu-container">
              <button
                @click="showUserMenu = !showUserMenu"
                class="flex items-center space-x-2 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 hover:bg-gray-700 hover:border-gray-500 transition-colors text-gray-100"
              >
                <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span class="text-sm font-medium text-purple-700">
                    {{ user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U' }}
                  </span>
                </div>
                <span class="text-gray-700 font-medium">{{ user?.name || user?.email || 'User' }}</span>
                <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>

              <!-- User Dropdown Menu -->
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-600 py-1 z-50"
                @click.stop
              >
                <div class="px-4 py-2 border-b border-gray-600">
                  <p class="text-sm font-medium text-gray-100">{{ user?.name || 'User' }}</p>
                  <p class="text-xs text-gray-400">{{ user?.email }}</p>
                  <p class="text-xs text-purple-400 capitalize">{{ user?.role || 'user' }}</p>
                </div>
                <button
                  @click="handleLogout"
                  :disabled="isLoggingOut"
                  class="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="isLoggingOut" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                  </svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                  </svg>
                  <span>{{ isLoggingOut ? 'Logging out...' : 'Logout' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

        <div class="flex">
          <!-- Sidebar -->
            <aside class="w-64 bg-gray-900/90 backdrop-blur-sm border-r border-gray-700/50 min-h-screen">
            <nav class="p-4 space-y-2">
              <button
                @click="selectedCategory = 'All Items'; handleCategoryChange()"
                :class="[
                  'w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors',
                  selectedCategory === 'All Items'
                    ? 'bg-purple-900 text-purple-300'
                    : 'text-gray-300 hover:bg-gray-700'
                ]"
              >
                <Package class="w-5 h-5" />
                <span>All Items</span>
                <span class="ml-auto text-sm bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
                  {{ totalItems }}
                </span>
              </button>
              <button
                v-for="category in categories"
                :key="category.id"
                @click="selectedCategory = category.name; handleCategoryChange()"
                :class="[
                  'w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors group',
                  selectedCategory === category.name
                    ? 'bg-purple-900 text-purple-300'
                    : 'text-gray-300 hover:bg-gray-700'
                ]"
              >
                <Package class="w-5 h-5" />
                <span>{{ category.name }}</span>
                <span class="ml-auto text-sm bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
                  {{ category._count?.items || 0 }}
                </span>
              </button>
            </nav>
          </aside>

        <!-- Main Content -->
        <main class="flex-1 p-6">
          <!-- Loading State -->
          <div v-if="isLoading" class="flex items-center justify-center py-12">
            <Loader2 class="w-8 h-8 animate-spin text-purple-400" />
            <span class="ml-2 text-gray-300">Loading...</span>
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
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div
                v-for="stat in stats"
                :key="stat.title"
                class="bg-gray-900/90 backdrop-blur-sm p-6 rounded-xl border border-gray-700/50"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-sm font-medium text-gray-300">{{ stat.title }}</p>
                    <p class="text-2xl font-bold text-gray-100 mt-1">{{ stat.value }}</p>
                    <p :class="[
                      'text-sm mt-1',
                      stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'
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
            <div class="bg-gray-900/90 backdrop-blur-sm rounded-xl border border-gray-700/50">
              <div class="p-6 border-b border-gray-700">
                <div class="flex items-center justify-between">
                  <h2 class="text-lg font-semibold text-gray-100">Inventory Items</h2>
                  <div class="flex items-center space-x-4">
                    <select
                      v-model="sortBy"
                      @change="handleSortChange"
                      class="border border-gray-600 rounded-lg px-3 py-2 text-sm bg-gray-800 text-gray-100"
                    >
                      <option value="createdAt">Sort by Date</option>
                      <option value="name">Sort by Name</option>
                      <option value="currentStock">Sort by Stock</option>
                      <option value="sellingPrice">Sort by Price</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
                <div
                  v-for="item in filteredItems"
                  :key="item.id"
                  @click="openItemDetail(item)"
                  class="border border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer bg-gray-800/50"
                >
                  <div class="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                    <img
                      :src="item.images?.[0]?.url || '/placeholder.svg'"
                      :alt="item.name"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <h3 class="font-medium text-gray-100 mb-1">{{ item.name }}</h3>
                  <p class="text-sm text-gray-400 mb-2">{{ item.category?.name || 'No Category' }}</p>
                  <div class="flex items-center justify-between">
                    <span class="text-lg font-bold text-gray-100">{{ formatCurrency(item.sellingPrice) }}</span>
                    <span :class="[
                      'px-2 py-1 rounded-full text-xs font-medium',
                      getStockStatusColor(item)
                    ]">
                      {{ getStockStatus(item) }}
                    </span>
                  </div>
                  <p class="text-xs text-gray-400 mt-1">SKU: {{ item.sku }}</p>
                </div>
              </div>

              <!-- Pagination -->
              <div v-if="totalPages > 1" class="p-6 border-t border-gray-700">
                <div class="flex items-center justify-between">
                  <div class="text-sm text-gray-300">
                    Showing {{ ((currentPage - 1) * itemsPerPage) + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of {{ totalItems }} items
                  </div>
                  <div class="flex items-center space-x-2">
                    <button
                      @click="handlePageChange(currentPage - 1)"
                      :disabled="currentPage === 1"
                      class="px-3 py-2 border border-gray-600 rounded-lg bg-gray-800 text-gray-100 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span class="px-3 py-2 text-gray-100">{{ currentPage }} / {{ totalPages }}</span>
                    <button
                      @click="handlePageChange(currentPage + 1)"
                      :disabled="currentPage === totalPages"
                      class="px-3 py-2 border border-gray-600 rounded-lg bg-gray-800 text-gray-100 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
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
    </div>

    <!-- Add Item Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showAddModal = false"
    >
      <div
        class="bg-white/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-md mx-4"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-100">Add New Item</h3>
          <button
            @click="showAddModal = false; error = ''"
            class="text-gray-400 hover:text-gray-600"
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
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              v-model="newItem.description"
              rows="3"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter item description..."
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
            <input
              v-model="newItem.sku"
              type="text"
              required
              :class="[
                'w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent',
                skuError ? 'border-red-300' : 'border-gray-300'
              ]"
              placeholder="Enter unique SKU..."
            />
            <div v-if="skuError" class="mt-1 text-sm text-red-600">
              {{ skuError }}
            </div>
            <div v-else-if="isValidatingSKU" class="mt-1 text-sm text-blue-600">
              Checking SKU availability...
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              v-model="newItem.categoryId"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
            <label class="block text-sm font-medium text-gray-700 mb-1">Unit</label>
            <select
              v-model="newItem.unit"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option v-for="unit in unitOptions" :key="unit.value" :value="unit.value">
                {{ unit.label }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Unit Cost</label>
              <input
                v-model.number="newItem.unitCost"
                type="number"
                step="0.01"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Selling Price</label>
              <input
                v-model.number="newItem.sellingPrice"
                type="number"
                step="0.01"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
              <input
                v-model.number="newItem.currentStock"
                type="number"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Min Stock</label>
              <input
                v-model.number="newItem.minStock"
                type="number"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Max Stock (Optional)</label>
            <input
              v-model.number="newItem.maxStock"
              type="number"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Item Image (Optional)</label>
            <div class="space-y-2">
              <input
                type="file"
                accept="image/*"
                @change="handleImageSelect"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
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
              :disabled="!!skuError || isValidatingSKU"
              :class="[
                'flex-1 px-4 py-2 rounded-lg',
                skuError || isValidatingSKU
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              ]"
            >
              {{ isValidatingSKU ? 'Validating...' : 'Add Item' }}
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
        class="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-lg mx-4"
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
          <div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img
              :src="selectedItem.images?.[0]?.url || '/placeholder.svg'"
              :alt="selectedItem.name"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Description</label>
              <p class="text-gray-900 mt-1">{{ selectedItem.description || 'No description' }}</p>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Category</label>
                <p class="text-gray-900">{{ selectedItem.category?.name || 'No Category' }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Unit Cost</label>
                <p class="text-gray-900 font-semibold">{{ formatCurrency(selectedItem.unitCost) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Selling Price</label>
                <p class="text-gray-900 font-semibold">{{ formatCurrency(selectedItem.sellingPrice) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Current Stock</label>
                <p :class="[
                  'font-semibold',
                  getStockStatusColor(selectedItem)
                ]">
                  {{ selectedItem.currentStock }} {{ selectedItem.unit }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Min Stock</label>
                <p class="text-gray-900">{{ selectedItem.minStock }} {{ selectedItem.unit }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Max Stock</label>
                <p class="text-gray-900">{{ selectedItem.maxStock || 'Not set' }} {{ selectedItem.unit }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">SKU</label>
                <p class="text-gray-900">{{ selectedItem.sku }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Status</label>
                <p :class="[
                  'font-semibold',
                  selectedItem.isActive ? 'text-green-600' : 'text-red-600'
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
        class="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-md mx-4"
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
            <label class="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
            <input
              v-model="editItemForm.name"
              type="text"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              v-model="editItemForm.description"
              rows="3"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter item description..."
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
            <input
              v-model="editItemForm.sku"
              type="text"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter unique SKU..."
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              v-model="editItemForm.categoryId"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
            <label class="block text-sm font-medium text-gray-700 mb-1">Unit</label>
            <select
              v-model="editItemForm.unit"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option v-for="unit in unitOptions" :key="unit.value" :value="unit.value">
                {{ unit.label }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Unit Cost</label>
              <input
                v-model.number="editItemForm.unitCost"
                type="number"
                step="0.01"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Selling Price</label>
              <input
                v-model.number="editItemForm.sellingPrice"
                type="number"
                step="0.01"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
              <input
                v-model.number="editItemForm.currentStock"
                type="number"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Min Stock</label>
              <input
                v-model.number="editItemForm.minStock"
                type="number"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Max Stock (Optional)</label>
            <input
              v-model.number="editItemForm.maxStock"
              type="number"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div class="flex items-center">
            <input
              v-model="editItemForm.isActive"
              type="checkbox"
              id="isActive"
              class="mr-2"
            />
            <label for="isActive" class="text-sm font-medium text-gray-700">Active</label>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Item Image (Optional)</label>
            <div class="space-y-2">
              <input
                type="file"
                accept="image/*"
                @change="handleImageSelect"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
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
            </div>
          </div>

          <div class="flex space-x-3 pt-4">
            <button
              type="button"
              @click="showEditModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Update Item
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
            <label class="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
            <input
              v-model="newCategory.name"
              type="text"
              required
              maxlength="100"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter category name..."
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
            <textarea
              v-model="newCategory.description"
              rows="3"
              maxlength="500"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
            <label for="categoryIsActive" class="text-sm font-medium text-gray-700">Active</label>
          </div>

          <div class="flex space-x-3 pt-4">
            <button
              type="button"
              @click="showAddCategoryModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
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
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showDeleteCategoryModal = false"
    >
      <div
        class="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 w-full max-w-md mx-4"
        @click.stop
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-100">Delete Category</h3>
          <button
            @click="showDeleteCategoryModal = false"
            class="text-gray-400 hover:text-gray-600"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="mb-4">
          <!-- Show category selection if no specific category is selected -->
          <div v-if="!categoryToDelete">
            <label class="block text-sm font-medium text-gray-700 mb-2">Select Category to Delete</label>
            <select
              v-model="selectedCategoryForDeletion"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="">Choose a category...</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
                :disabled="category._count?.items > 0"
              >
                {{ category.name }} ({{ category._count?.items || 0 }} items)
              </option>
            </select>
            <p class="text-sm text-gray-500 mt-2">
              Note: Only categories without items can be deleted.
            </p>
          </div>

          <!-- Show category details if a specific category is selected -->
          <div v-else>
            <div class="flex items-center space-x-3 mb-3">
              <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle class="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p class="font-medium text-gray-900">{{ categoryToDelete.name }}</p>
                <p class="text-sm text-gray-500">
                  {{ categoryToDelete._count?.items || 0 }} items in this category
                </p>
              </div>
            </div>

            <div v-if="categoryToDelete._count?.items > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p class="text-yellow-800 text-sm">
                <strong>Warning:</strong> This category contains {{ categoryToDelete._count.items }} items.
                You cannot delete a category that has items. Please move or delete all items first.
              </p>
            </div>

            <div v-else class="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p class="text-red-800 text-sm">
                Are you sure you want to delete this category? This action cannot be undone.
              </p>
            </div>
          </div>
        </div>

        <div class="flex space-x-3">
          <button
            type="button"
            @click="showDeleteCategoryModal = false"
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            v-if="categoryToDelete && categoryToDelete._count?.items === 0"
            @click="deleteCategory"
            :disabled="isDeletingCategory"
            :class="[
              'flex-1 px-4 py-2 rounded-lg',
              isDeletingCategory
                ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700'
            ]"
          >
            {{ isDeletingCategory ? 'Deleting...' : 'Delete Category' }}
          </button>
          <button
            v-else-if="!categoryToDelete && selectedCategoryForDeletion"
            @click="deleteSelectedCategory"
            :disabled="isDeletingCategory"
            :class="[
              'flex-1 px-4 py-2 rounded-lg',
              isDeletingCategory
                ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700'
            ]"
          >
            {{ isDeletingCategory ? 'Deleting...' : 'Delete Category' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Package, Search, Plus, X, Shirt, Users, TrendingUp, AlertTriangle, Loader2 } from 'lucide-vue-next'

// Authentication state
const isAuthenticated = ref(false)
const authToken = ref('')
const user = ref(null)
const isLoading = ref(false)
const error = ref('')
const success = ref('')

// Login form state
const loginEmail = ref('')
const loginPassword = ref('')
const loginError = ref('')
const isLoggingIn = ref(false)

// API base URL
const API_BASE = '/api'

// Reactive data
const searchQuery = ref('')
const selectedCategory = ref('All Items')
const sortBy = ref('createdAt')
const sortOrder = ref('desc')
const showAddModal = ref(false)
const showEditModal = ref(false)
const showAddCategoryModal = ref(false)
const selectedItem = ref(null)
const editItem = ref(null)
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const totalPages = ref(0)

// Categories
const categories = ref([])

// Stats
const stats = ref([
  {
    title: 'Total Items',
    value: '0',
    change: '0%',
    icon: Package,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    title: 'Low Stock',
    value: '0',
    change: '0%',
    icon: AlertTriangle,
    bgColor: 'bg-yellow-100',
    iconColor: 'text-yellow-600'
  },
  {
    title: 'Categories',
    value: '0',
    change: '0%',
    icon: Users,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600'
  },
  {
    title: 'Total Value',
    value: '$0',
    change: '0%',
    icon: TrendingUp,
    bgColor: 'bg-purple-100',
    iconColor: 'text-purple-600'
  }
])

// Previous stats for percentage calculations
const previousStats = ref({
  totalItems: 0,
  lowStockItems: 0,
  totalCategories: 0,
  totalInventoryValue: 0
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

// New item form
const newItem = ref({
  name: '',
  description: '',
  sku: '',
  categoryId: '',
  unit: 'piece',
  minStock: 0,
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
  minStock: 0,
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

// User menu state
  const showUserMenu = ref(false)
  const isLoggingOut = ref(false)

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
        totalInventoryValue: 0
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
    totalInventoryValue: 0
  }
  console.log('Previous stats cleared completely for fresh baseline')
}

// API functions
const apiCall = async (endpoint, options = {}) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken.value && { Authorization: `Bearer ${authToken.value}` })
    },
    ...options
  }

  try {
    const data = await $fetch(`${API_BASE}${endpoint}`, config)
    return data
  } catch (error) {
    throw error
  }
}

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

    // Debug: Log the full response to see the structure
    console.log('=== LOGIN DEBUG ===')
    console.log('Full login response:', data)
    console.log('Response data type:', typeof data)
    console.log('Response data keys:', Object.keys(data || {}))
    console.log('Data.data exists:', !!data?.data)
    console.log('Data.data type:', typeof data?.data)
    console.log('Data.data keys:', Object.keys(data?.data || {}))

    // The user data is at data.data, not data.data.user
    // Note: password is not included in response for security (removed server-side)
    const { accessToken, refreshToken, ...userData } = data.data

    console.log('=== LOGIN DESTRUCTURE DEBUG ===')
    console.log('Login response structure:', Object.keys(data.data))
    console.log('User data extracted:', userData)
    console.log('User data type:', typeof userData)
    console.log('Access token exists:', !!accessToken)
    console.log('Refresh token exists:', !!refreshToken)

    authToken.value = accessToken
    user.value = userData
    isAuthenticated.value = true

    console.log('User value after assignment:', user.value)
    console.log('User role:', user.value?.role)
    console.log('User name:', user.value?.name)

    // Store token and user data in localStorage
    localStorage.setItem('authToken', authToken.value)
    localStorage.setItem('user', JSON.stringify(user.value))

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

    // Show loading state while initializing data
    isLoading.value = true

    // Load the inventory data after successful login
    await initializeData()

  } catch (error) {
    console.error('Login failed:', error)
    loginError.value = error.message || 'Login failed. Please check your credentials and try again.'
  } finally {
    isLoggingIn.value = false
    isLoading.value = false
  }
}

const handleLogout = async () => {
  // Close the dropdown menu
  showUserMenu.value = false

  // Show confirmation dialog
  if (!confirm('Are you sure you want to logout? Any unsaved changes will be lost.')) {
    return
  }

  try {
    isLoggingOut.value = true
    error.value = ''
    success.value = ''

    // Call logout API
    await apiCall('/auth/logout', { method: 'POST' })

    // Show success message
    success.value = 'Logged out successfully'

    // Small delay to show the success message
    setTimeout(() => {
      // Clear local state
      authToken.value = ''
      user.value = null
      isAuthenticated.value = false
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      localStorage.removeItem('refreshToken')

      // Clear success message
      success.value = ''
    }, 1000)

  } catch (error) {
    console.error('Logout failed:', error)
    error.value = 'Failed to logout. Please try again.'

    // Clear error after 5 seconds
    setTimeout(() => {
      error.value = ''
    }, 5000)
  } finally {
    isLoggingOut.value = false
  }
}

// Close user menu when clicking outside
const closeUserMenu = (event) => {
  if (showUserMenu.value && !event.target.closest('.user-menu-container')) {
    showUserMenu.value = false
  }
}

// Add click outside listener
onMounted(() => {
  document.addEventListener('click', closeUserMenu)
})

// Cleanup listener
onUnmounted(() => {
  document.removeEventListener('click', closeUserMenu)
})

const refreshToken = async () => {
  try {
    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refreshToken') })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error('Token refresh failed')
    }

    authToken.value = data.data.accessToken
    localStorage.setItem('authToken', authToken.value)

    return data
  } catch (error) {
    await logout()
    throw error
  }
}

// Data fetching functions
 const fetchCategories = async () => {
   try {
     const data = await apiCall('/categories')
     categories.value = data.data
     return data.data
   } catch (error) {
     error.value = 'Failed to load categories'
     throw error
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

const fetchItems = async (page = 1, search = '', categoryId = null) => {
  try {
    console.log('=== FETCH ITEMS START ===')
    console.log('fetchItems: Parameters - page:', page, 'search:', search, 'categoryId:', categoryId)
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
    if (categoryId && categoryId !== 'All Items') {
      const category = categories.value.find(c => c.name === categoryId)
      if (category) params.append('categoryId', category.id)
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
      totalInventoryValue: statsData.totalInventoryValue || 0
    }

    // Store current stats for reset operations
    currentStatsRef.value = { ...currentStats }

    // Calculate percentage changes
    stats.value[0].change = calculatePercentageChange(currentStats.totalItems, previousStats.value.totalItems)
    stats.value[1].change = calculatePercentageChange(currentStats.lowStockItems, previousStats.value.lowStockItems)
    stats.value[2].change = calculatePercentageChange(currentStats.totalCategories, previousStats.value.totalCategories)
    stats.value[3].change = calculatePercentageChange(currentStats.totalInventoryValue, previousStats.value.totalInventoryValue)

    // Update current values
    stats.value[0].value = currentStats.totalItems.toString()
    stats.value[1].value = currentStats.lowStockItems.toString()
    stats.value[2].value = currentStats.totalCategories.toString()
    stats.value[3].value = currentStats.totalInventoryValue ? `$${currentStats.totalInventoryValue.toLocaleString()}` : '$0'

    // Save current stats for next calculation
    saveCurrentStats(currentStats)

    return data.data
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    error.value = 'Failed to load dashboard statistics'
    throw error
  }
}

const createItem = async (itemData) => {
  try {
    isLoading.value = true
    const data = await apiCall('/items', {
      method: 'POST',
      body: JSON.stringify(itemData)
    })

    await fetchItems(currentPage.value, searchQuery.value, selectedCategory.value)
    await fetchStats()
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

    await fetchItems(currentPage.value, searchQuery.value, selectedCategory.value)
    await fetchStats()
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
      fetchCategories()
    ])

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
      await fetchItems(newPage, searchQuery.value, selectedCategory.value)
    } else {
      // Otherwise, refresh the current page
      console.log('deleteItemAPI: Refreshing current page:', currentPage.value)
      await fetchItems(currentPage.value, searchQuery.value, selectedCategory.value)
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

// Initialize authentication and data
const initializeAuth = async () => {
  const token = localStorage.getItem('authToken')
  const userData = localStorage.getItem('user')

  // Load previous stats for percentage calculations
  loadPreviousStats()

  console.log('=== INITIALIZE AUTH START ===')
  console.log('initializeAuth: token exists:', !!token)
  console.log('initializeAuth: token value:', token ? '[TOKEN PRESENT]' : '[NO TOKEN]')
  console.log('initializeAuth: userData exists:', !!userData)
  console.log('initializeAuth: userData value:', userData)

  if (token && userData && userData !== 'undefined' && userData !== 'null') {
    try {
      console.log('initializeAuth: Attempting to verify token with test API call')

      // Verify token is still valid by making a test API call
      const testResponse = await fetch(`${API_BASE}/categories`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('initializeAuth: Test response status:', testResponse.status)
      console.log('initializeAuth: Test response ok:', testResponse.ok)

      if (testResponse.ok) {
        const testData = await testResponse.json()
        console.log('initializeAuth: Test response data:', testData)
        authToken.value = token
        user.value = JSON.parse(userData)
        isAuthenticated.value = true
        console.log('Authentication restored from localStorage successfully')
        console.log('InitializeAuth: Restored user data:', user.value)
        console.log('InitializeAuth: Restored user role:', user.value?.role)
        console.log('InitializeAuth: Restored user email:', user.value?.email)
        console.log('=== INITIALIZE AUTH END (SUCCESS) ===')
      } else {
        console.log('initializeAuth: Token verification failed, clearing localStorage')
        const errorText = await testResponse.text()
        console.log('initializeAuth: Error response:', errorText)
        // Token is invalid, clear localStorage
        localStorage.removeItem('authToken')
        localStorage.removeItem('user')
        console.log('Invalid token found, cleared localStorage')
        console.log('=== INITIALIZE AUTH END (FAILED) ===')
      }
    } catch (error) {
      console.error('Error verifying token:', error)
      console.error('Error details:', {
        message: error?.message,
        stack: error?.stack
      })
      // Token is invalid, clear localStorage
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      console.log('=== INITIALIZE AUTH END (ERROR) ===')
    }
  } else if (token || userData) {
    console.log('initializeAuth: Clearing corrupted data')
    // Clear corrupted data
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    console.log('=== INITIALIZE AUTH END (CORRUPTED) ===')
  } else {
    console.log('initializeAuth: No existing authentication data found')
    console.log('=== INITIALIZE AUTH END (NO DATA) ===')
  }
}

const initializeData = async () => {
  if (isAuthenticated.value) {
    try {
      await Promise.all([
        fetchCategories(),
        fetchItems(),
        fetchStats()
      ])
    } catch (error) {
      console.error('Failed to initialize data:', error)
      error.value = 'Failed to load initial data'
    }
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
   await initializeData()
 })

// Computed properties
const filteredItems = computed(() => {
  return items.value
})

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

const unitOptions = computed(() => [
  { value: 'piece', label: 'Piece' },
  { value: 'kg', label: 'Kilogram' },
  { value: 'liter', label: 'Liter' },
  { value: 'box', label: 'Box' },
  { value: 'pack', label: 'Pack' },
  { value: 'set', label: 'Set' }
])

// Methods
const addNewItem = async () => {
  // Prevent submission if there's a SKU error
  if (skuError.value) {
    console.log('Cannot submit form: SKU validation error exists')
    return
  }

  try {
    const itemData = await createItem(newItem.value)

    // Upload image if selected
    if (selectedImageFile.value) {
      try {
        await uploadImage(itemData.id)
      } catch (imageError) {
        console.error('Image upload failed:', imageError)
        // Don't fail the whole operation if image upload fails
      }
    }

    // Reset form
    newItem.value = {
      name: '',
      description: '',
      sku: '',
      categoryId: '',
      unit: 'piece',
      minStock: 0,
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

    console.log('Category added successfully:', categoryData)
  } catch (error) {
    console.error('Failed to add category:', error)

    // Show user-friendly error message
    // The error message is already set in createCategoryAPI function
    // Don't close the modal so user can fix the issue
    console.log('Add category failed, modal will remain open for user to fix issues')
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

    await deleteCategoryAPI(categoryToDelete.value.id)

    // Store the category name before clearing the reference
    const deletedCategoryName = categoryToDelete.value.name

    // Close modal
    showDeleteCategoryModal.value = false
    categoryToDelete.value = null

    // Refresh categories and stats to reflect the deletion
    await fetchCategories()
    await fetchStats()

    // Clear previous stats to establish fresh baseline for percentage calculations
    clearPreviousStats()

    // If the deleted category was selected, reset to "All Items"
    if (selectedCategory.value === deletedCategoryName) {
      selectedCategory.value = 'All Items'
      await fetchItems(1, searchQuery.value, selectedCategory.value)
    }

    console.log('=== DELETE CATEGORY END (SUCCESS) ===')
  } catch (error) {
    console.error('=== DELETE CATEGORY ERROR ===')
    console.error('Failed to delete category:', error)

    // Show error message to user
    error.value = error.message || 'Failed to delete category'

    // Close modal on error
    showDeleteCategoryModal.value = false
    categoryToDelete.value = null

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
      } catch (imageError) {
        console.error('Image upload failed:', imageError)
        // Don't fail the whole operation if image upload fails
      }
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
  }
}

const deleteItem = async (item) => {
  if (confirm(`Are you sure you want to delete "${item.name}"? This action cannot be undone.`)) {
    try {
      console.log('=== DELETE ITEM START ===')
      console.log('deleteItem: Deleting item:', item.name, 'ID:', item.id)

      await deleteItemAPI(item.id)

      // Close the item detail modal
      selectedItem.value = null

      // Show success message
      success.value = `"${item.name}" has been successfully deleted`
      console.log('=== DELETE ITEM END (SUCCESS) ===')
      console.log('Item deleted successfully, modal closed')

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
    }
  }
}

const handleSearch = async () => {
  try {
    await fetchItems(1, searchQuery.value, selectedCategory.value)
  } catch (error) {
    console.error('Search failed:', error)
  }
}

const handleCategoryChange = async () => {
  try {
    await fetchItems(1, searchQuery.value, selectedCategory.value)
  } catch (error) {
    console.error('Category filter failed:', error)
  }
}

const handlePageChange = async (page) => {
  try {
    await fetchItems(page, searchQuery.value, selectedCategory.value)
  } catch (error) {
    console.error('Page change failed:', error)
  }
}

const handleSortChange = async () => {
  try {
    await fetchItems(1, searchQuery.value, selectedCategory.value)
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
  if (item.currentStock <= item.minStock) return 'Low Stock'
  return 'In Stock'
}

const getStockStatusColor = (item) => {
  if (item.currentStock <= 0) return 'bg-red-100 text-red-800'
  if (item.currentStock <= item.minStock) return 'bg-yellow-100 text-yellow-800'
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

    // Convert image to base64 for demo purposes
    // In a real application, you would upload to a cloud storage service
    const reader = new FileReader()
    return new Promise((resolve) => {
      reader.onload = async (e) => {
        const base64Image = e.target.result

        const response = await fetch(`${API_BASE}/items/${itemId}/images`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken.value}`
          },
          body: JSON.stringify({
            url: base64Image,
            alt: newItem.value.name || 'Item image',
            isPrimary: true,
            sortOrder: 0
          })
        })

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.message || 'Image upload failed')
        }

        resolve(data.data)
      }
      reader.readAsDataURL(selectedImageFile.value)
    })
  } catch (error) {
    console.error('Image upload failed:', error)
    throw error
  } finally {
    isUploadingImage.value = false
  }
}

const resetImageUpload = () => {
  selectedImageFile.value = null
  imagePreview.value = ''
}
</script>

<style scoped>
/* Additional custom styles if needed */
</style>