<template>
  <div class="min-h-screen overflow-y-auto">
    <!-- Main Application -->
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
      <header class="relative overflow-visible bg-gray-900/80 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 py-4 md:py-5 z-10">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3 md:space-x-4">
            <div class="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-2xl flex items-center justify-center overflow-hidden shadow-lg border border-primary-300">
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
                @keyup.enter="handleSearch"
                type="text"
                placeholder="Search inventory..."
                class="input-modern pl-14 pr-4 py-3 w-64 md:w-80 focus:ring-purple-400 focus-ring"
                aria-label="Search inventory items"
                role="searchbox"
              />
            </div>
            <button
              v-if="canManageItems"
              @click="showAddModal = true"
              :disabled="isLoading"
              class="btn-primary flex items-center space-x-1 md:space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 px-3 md:px-4 py-2 text-sm md:text-base"
            >
              <Plus class="w-4 h-4" />
              <span class="hidden sm:inline">Add Item</span>
              <span class="sm:hidden">Add</span>
            </button>
            <button
              v-if="canManageCategories"
              @click="showAddCategoryModal = true"
              :disabled="isLoading"
              class="bg-gradient-to-r from-emerald-600 to-green-600 text-white px-3 md:px-4 py-2 rounded-xl shadow-lg hover:shadow-emerald-500/25 hover:scale-105 transition-all duration-200 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-900 flex items-center space-x-1 md:space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm md:text-base"
            >
              <Plus class="w-4 h-4" />
              <span class="hidden sm:inline">Add Category</span>
              <span class="sm:hidden">Category</span>
            </button>
            <button
              v-if="canManageCategories"
              @click="showDeleteCategoryModal = true"
              :disabled="!deletableCategories.length || isLoading"
              class="btn-danger flex items-center space-x-1 md:space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 px-3 md:px-4 py-2 text-sm md:text-base"
              :title="`Delete a category (Role: ${user?.role || 'none'})`"
            >
              <X class="w-4 h-4" />
              <span class="hidden sm:inline">Delete Category</span>
              <span class="sm:hidden">Delete</span>
            </button>
            <!-- User Dropdown -->
            <div class="relative">
              <button
                @click="toggleUserDropdown"
                class="btn-secondary flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 text-sm md:text-base"
              >
                <div class="flex items-center space-x-2">
                  <div class="w-6 h-6 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center">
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
                    <div class="w-10 h-10 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center">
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
          <!-- Sidebar -->
            <aside class="w-64 md:w-64 bg-gray-900/80 backdrop-blur-xl border-r border-white/10 min-h-screen">
              <nav class="p-4 md:p-6 space-y-3">
              <button
                @click="selectedCategory = 'All Items'; handleCategoryChange()"
                :class="[
                  'w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 transition-all duration-200 group',
                  selectedCategory === 'All Items'
                    ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-purple-300 border border-purple-500/30'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                ]"
                :aria-pressed="selectedCategory === 'All Items'"
                aria-label="Show all items"
              >
                <Package class="w-5 h-5 group-hover:scale-110 transition-transform duration-200" aria-hidden="true" />
                <span class="font-medium">All Items</span>
                <span class="ml-auto text-sm bg-white/10 text-gray-300 px-3 py-1 rounded-full border border-white/10" aria-label="{{ totalItems }} items">
                  {{ totalItems }}
                </span>
              </button>
              <button
                v-for="category in categories"
                :key="category.id"
                @click="selectedCategory = category.name; handleCategoryChange()"
                :class="[
                  'w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 transition-all duration-200 group',
                  selectedCategory === category.name
                    ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-purple-300 border border-purple-500/30'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                ]"
              >
                <Package class="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                <span class="font-medium">{{ category.name }}</span>
                <span class="ml-auto text-sm bg-white/10 text-gray-300 px-3 py-1 rounded-full border border-white/10">
                  {{ category._count?.items || 0 }}
                </span>
              </button>
            </nav>
          </aside>

        <!-- Main Content -->
        <main class="flex-1 p-4 md:p-6">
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
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div
                v-for="stat in stats"
                :key="stat.title"
                class="card-glass-hover p-6 relative overflow-hidden group animate-fade-in"
              >
                <!-- Animated background gradient -->
                <div class="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-blue-600/5 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <!-- Decorative elements -->
                <div class="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-6 translate-x-6"></div>
                <div class="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-purple-500/10 to-transparent rounded-full translate-y-4 -translate-x-4"></div>

                <div class="relative z-10 flex items-center justify-between">
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-300 mb-2">{{ stat.title }}</p>
                    <p class="text-3xl font-bold text-white mb-1 tracking-tight">{{ stat.value }}</p>
                    <div class="flex items-center space-x-1">
                      <span :class="[
                        'text-sm font-medium px-2 py-1 rounded-full',
                        stat.change.startsWith('+') ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      ]">
                        {{ stat.change }}
                      </span>
                    </div>
                  </div>
                  <div class="relative">
                    <div :class="[
                      'w-14 h-14 rounded-2xl flex items-center justify-center relative overflow-hidden',
                      stat.bgColor
                    ]">
                      <!-- Icon glow effect -->
                      <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                      <component :is="stat.icon" :class="['w-7 h-7 relative z-10', stat.iconColor]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Inventory Grid -->
            <div class="card-glass rounded-2xl overflow-hidden">
              <div class="p-6 border-b border-white/10">
                <div class="flex items-center justify-between">
                  <h2 class="text-xl font-bold text-white">Inventory Items</h2>
                  <div class="flex items-center space-x-4">
                    <select
                      v-model="sortBy"
                      @change="handleSortChange"
                      class="input-modern px-4 py-2 text-sm w-48 focus:ring-purple-400"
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
                    <h3 class="font-semibold text-white text-lg leading-tight group-hover:text-purple-300 transition-colors duration-200">{{ item.name }}</h3>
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

                    <div class="flex items-center justify-between text-xs text-gray-500">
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
                    Showing {{ ((currentPage - 1) * itemsPerPage) + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of {{ totalItems }} items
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
              class="input-modern focus:ring-purple-400 w-full"
              placeholder="Enter item name..."
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Description</label>
            <textarea
              v-model="newItem.description"
              rows="3"
              class="input-modern focus:ring-purple-400 resize-none w-full"
              placeholder="Enter item description..."
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">SKU <span class="text-sm text-gray-400">(Optional - will be auto-generated if empty)</span></label>
            <input
              v-model="newItem.sku"
              type="text"
              :class="[
                'input-modern focus:ring-purple-400 w-full',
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
              class="input-modern focus:ring-purple-400 w-full"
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
              class="input-modern focus:ring-purple-400 w-full"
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
                class="input-modern focus:ring-purple-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Selling Price</label>
              <input
                v-model.number="newItem.sellingPrice"
                type="number"
                step="0.01"
                class="input-modern focus:ring-purple-400"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Current Stock</label>
              <input
                v-model.number="newItem.currentStock"
                type="number"
                class="input-modern focus:ring-purple-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Min Stock</label>
              <input
                v-model.number="newItem.minStock"
                type="number"
                class="input-modern focus:ring-purple-400"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Max Stock (Optional)</label>
            <input
              v-model.number="newItem.maxStock"
              type="number"
              class="input-modern focus:ring-purple-400 w-full"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-white mb-1">Item Image (Optional)</label>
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
              :disabled="!!skuError || isValidatingSKU"
              :class="[
                'flex-1',
                skuError || isValidatingSKU
                  ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                  : 'btn-primary'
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

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
               class="input-modern focus:ring-purple-400 w-full"
             />
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">Description</label>
             <textarea
               v-model="editItemForm.description"
               rows="3"
               class="input-modern focus:ring-purple-400 resize-none w-full"
               placeholder="Enter item description..."
             ></textarea>
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">SKU</label>
             <input
               v-model="editItemForm.sku"
               type="text"
               required
               class="input-modern focus:ring-purple-400 w-full"
               placeholder="Enter unique SKU..."
             />
           </div>

           <div>
             <label class="block text-sm font-semibold text-white mb-2">Category</label>
             <select
               v-model="editItemForm.categoryId"
               required
               class="input-modern focus:ring-purple-400 w-full"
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
               class="input-modern focus:ring-purple-400 w-full"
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
                class="input-modern focus:ring-purple-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Selling Price</label>
              <input
                v-model.number="editItemForm.sellingPrice"
                type="number"
                step="0.01"
                required
                class="input-modern focus:ring-purple-400"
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
                class="input-modern focus:ring-purple-400"
              />
            </div>
            <div class="flex flex-col">
              <label class="block text-sm font-semibold text-white mb-2 w-32">Min Stock</label>
              <input
                v-model.number="editItemForm.minStock"
                type="number"
                required
                class="input-modern focus:ring-purple-400"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-white mb-2">Max Stock (Optional)</label>
            <input
              v-model.number="editItemForm.maxStock"
              type="number"
              class="input-modern focus:ring-purple-400 w-full"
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
            :disabled="isDeletingItem"
            :class="[
              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2',
              isDeletingItem
                ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-red-500/25 hover:scale-105'
            ]"
          >
            <svg v-if="isDeletingItem" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <span>{{ isDeletingItem ? 'Deleting...' : 'Delete Item' }}</span>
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
const authToken = ref('')
const user = ref(null)
const isLoading = ref(false)
const error = ref('')
const success = ref('')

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
const showLogoutModal = ref(false)
const showDeleteItemModal = ref(false)
const showUserDropdown = ref(false)
const selectedItem = ref(null)
const itemToDelete = ref(null)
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
    bgColor: 'bg-gradient-to-br from-blue-500/20 to-blue-600/30',
    iconColor: 'text-blue-400'
  },
  {
    title: 'Low Stock',
    value: '0',
    change: '0%',
    icon: AlertTriangle,
    bgColor: 'bg-gradient-to-br from-amber-500/20 to-orange-600/30',
    iconColor: 'text-amber-400'
  },
  {
    title: 'Categories',
    value: '0',
    change: '0%',
    icon: Users,
    bgColor: 'bg-gradient-to-br from-emerald-500/20 to-green-600/30',
    iconColor: 'text-emerald-400'
  },
  {
    title: 'Total Value',
    value: '$0',
    change: '0%',
    icon: TrendingUp,
    bgColor: 'bg-gradient-to-br from-purple-500/20 to-pink-600/30',
    iconColor: 'text-purple-400'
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
  const deleteCategoryError = ref('')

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

// Initialize authentication from localStorage
const initializeAuth = () => {
  const token = localStorage.getItem('authToken')
  const userData = localStorage.getItem('user')

  if (token && userData) {
    authToken.value = token
    user.value = JSON.parse(userData)
  }
}

const handleLogout = async () => {
  // Show logout confirmation modal
  showLogoutModal.value = true
}

const confirmLogout = async () => {
  try {
    isLoggingOut.value = true

    // Call logout API
    await apiCall('/auth/logout', { method: 'POST' })

    // Clear local state
    authToken.value = ''
    user.value = null
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')

    // Close modal
    showLogoutModal.value = false

    // Emit logout event to parent (app.vue)
    emit('logout')

  } catch (error) {
    console.error('Logout failed:', error)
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

// Define emits
const emit = defineEmits(['logout'])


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
    console.log('=== CLIENT CREATE ITEM DEBUG ===')
    console.log('itemData being sent:', JSON.stringify(itemData, null, 2))
    console.log('itemData types:', {
      name: typeof itemData.name,
      description: typeof itemData.description,
      sku: typeof itemData.sku,
      categoryId: typeof itemData.categoryId,
      unit: typeof itemData.unit,
      minStock: typeof itemData.minStock,
      maxStock: typeof itemData.maxStock,
      currentStock: typeof itemData.currentStock,
      unitCost: typeof itemData.unitCost,
      sellingPrice: typeof itemData.sellingPrice,
      isActive: typeof itemData.isActive
    })
    console.log('=== CLIENT CREATE ITEM DEBUG END ===')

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


const initializeData = async () => {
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

  // Add click outside handler for dropdown
  const handleClickOutside = (event) => {
    const dropdown = event.target.closest('.relative')
    if (!dropdown) {
      showUserDropdown.value = false
    }
  }

  document.addEventListener('click', handleClickOutside)
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
  })
})

// Computed properties
const filteredItems = computed(() => {
  return items.value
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

    // Clear previous stats to establish fresh baseline for percentage calculations
    clearPreviousStats()

    // If the deleted category was selected, reset to "All Items"
    if (selectedCategory.value === deletedCategoryName) {
      selectedCategory.value = 'All Items'
      await fetchItems(1, searchQuery.value, selectedCategory.value)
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
  itemToDelete.value = item
  showDeleteItemModal.value = true
}

const confirmDeleteItem = async () => {
  if (!itemToDelete.value) return

  try {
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
  }
}

const cancelDeleteItem = () => {
  showDeleteItemModal.value = false
  itemToDelete.value = null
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
/* File input styling to match dark theme */
input[type="file"] {
  color: white;
}

input[type="file"]::-webkit-file-upload-button {
  background: #7c3aed; /* purple-600 */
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
  background: #6d28d9; /* purple-700 */
}
</style>