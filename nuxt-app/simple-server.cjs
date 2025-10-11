const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3002;
const prisma = new PrismaClient();

// JWT Secret (should be in environment variables)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// Helper functions
const generateAccessToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
};

const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Simple test endpoint
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Express server is working!',
    timestamp: new Date().toISOString()
  });
});

// Categories endpoint
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { items: true }
        }
      },
      where: { isActive: true }
    });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
});

// Items endpoint
app.get('/api/items', async (req, res) => {
  try {
    const items = await prisma.item.findMany({
      include: {
        category: true,
        images: true
      },
      where: { isActive: true },
      take: 50
    });

    res.json({
      success: true,
      data: {
        items,
        pagination: {
          page: 1,
          limit: 50,
          total: items.length,
          totalPages: 1,
          hasNext: false,
          hasPrev: false
        }
      }
    });
  } catch (error) {
    console.error('Items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch items'
    });
  }
});

// Dashboard stats endpoint
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const totalItems = await prisma.item.count();
    const totalCategories = await prisma.category.count();
    const lowStockItems = await prisma.item.count({
      where: {
        currentStock: {
          lte: prisma.item.fields.minStock
        }
      }
    });

    // Calculate total inventory value (simplified)
    const items = await prisma.item.findMany({
      select: { sellingPrice: true, currentStock: true }
    });
    const totalInventoryValue = items.reduce((sum, item) =>
      sum + (item.sellingPrice * item.currentStock), 0
    );

    res.json({
      success: true,
      data: {
        overview: {
          totalItems,
          totalCategories,
          lowStockItems,
          totalInventoryValue
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        name: true,
        role: true,
        isActive: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        ...userWithoutPassword,
        accessToken,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Serve the Vue.js frontend
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>StyleStock Inventory Management</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
      <script src="https://unpkg.com/@vue/runtime-dom@3"></script>
      <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    </head>
    <body>
      <div id="app" class="min-h-screen bg-gray-50">
        <!-- Authentication Check -->
        <div v-if="!isAuthenticated" class="flex items-center justify-center min-h-screen">
          <div class="bg-white p-8 rounded-lg shadow-md">
            <h2 class="text-xl font-semibold mb-4">Authentication Required</h2>
            <p class="text-gray-600 mb-4">Please log in to access the inventory system.</p>
            <button
              @click="login('admin@example.com', 'password')"
              class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              Login as Admin
            </button>
          </div>
        </div>

        <!-- Main Application -->
        <div v-else>
          <!-- Header -->
          <header class="bg-white border-b border-gray-200 px-6 py-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <div class="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <i class="fas fa-box text-white text-sm"></i>
                </div>
                <div>
                  <h1 class="text-xl font-semibold text-gray-900">StyleStock</h1>
                  <p class="text-sm text-gray-500">Inventory Management</p>
                </div>
              </div>
              <div class="flex items-center space-x-4">
                <div class="relative">
                  <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  <input
                    v-model="searchQuery"
                    @keyup.enter="handleSearch"
                    type="text"
                    placeholder="Search inventory..."
                    class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <button
                  @click="showAddModal = true"
                  :disabled="isLoading"
                  class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i class="fas fa-plus"></i>
                  <span>Add Item</span>
                </button>
                <button
                  @click="logout"
                  class="text-gray-600 hover:text-gray-800 px-3 py-2"
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          <div class="flex">
            <!-- Sidebar -->
            <aside class="w-64 bg-white border-r border-gray-200 min-h-screen">
              <nav class="p-4 space-y-2">
                <button
                  @click="selectedCategory = 'All Items'; handleCategoryChange()"
                  :class="[
                    'w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors',
                    selectedCategory === 'All Items'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  ]"
                >
                  <i class="fas fa-box"></i>
                  <span>All Items</span>
                  <span class="ml-auto text-sm bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                    {{ totalItems }}
                  </span>
                </button>
                <button
                  v-for="category in categories"
                  :key="category.id"
                  @click="selectedCategory = category.name; handleCategoryChange()"
                  :class="[
                    'w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors',
                    selectedCategory === category.name
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  ]"
                >
                  <i class="fas fa-box"></i>
                  <span>{{ category.name }}</span>
                  <span class="ml-auto text-sm bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                    {{ category._count?.items || 0 }}
                  </span>
                </button>
              </nav>
            </aside>

            <!-- Main Content -->
            <main class="flex-1 p-6">
              <!-- Loading State -->
              <div v-if="isLoading" class="flex items-center justify-center py-12">
                <i class="fas fa-spinner fa-spin text-purple-600 text-2xl"></i>
                <span class="ml-2 text-gray-600">Loading...</span>
              </div>

              <!-- Content -->
              <div v-else>
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div
                    v-for="stat in stats"
                    :key="stat.title"
                    class="bg-white p-6 rounded-xl border border-gray-200"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <p class="text-sm font-medium text-gray-600">{{ stat.title }}</p>
                        <p class="text-2xl font-bold text-gray-900 mt-1">{{ stat.value }}</p>
                        <p :class="[
                          'text-sm mt-1',
                          stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        ]">
                          {{ stat.change }}
                        </p>
                      </div>
                      <div :class="[
                        'w-12 h-12 rounded-lg flex items-center justify-center',
                        stat.bgColor
                      ]">
                        <i :class="['text-lg', stat.iconColor]" v-html="stat.icon"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Inventory Grid -->
                <div class="bg-white rounded-xl border border-gray-200">
                  <div class="p-6 border-b border-gray-200">
                    <div class="flex items-center justify-between">
                      <h2 class="text-lg font-semibold text-gray-900">Inventory Items</h2>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
                    <div
                      v-for="item in filteredItems"
                      :key="item.id"
                      @click="openItemDetail(item)"
                      class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    >
                      <div class="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                        <img
                          :src="item.images?.[0]?.url || '/placeholder.svg'"
                          :alt="item.name"
                          class="w-full h-full object-cover"
                        />
                      </div>
                      <h3 class="font-medium text-gray-900 mb-1">{{ item.name }}</h3>
                      <p class="text-sm text-gray-500 mb-2">{{ item.category?.name || 'No Category' }}</p>
                      <div class="flex items-center justify-between">
                        <span class="text-lg font-bold text-gray-900">{{ formatCurrency(item.sellingPrice) }}</span>
                        <span :class="[
                          'px-2 py-1 rounded-full text-xs font-medium',
                          getStockStatusColor(item)
                        ]">
                          {{ getStockStatus(item) }}
                        </span>
                      </div>
                      <p class="text-xs text-gray-500 mt-1">SKU: {{ item.sku }}</p>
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
            class="bg-white rounded-xl p-6 w-full max-w-md mx-4"
            @click.stop
          >
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900">Add New Item</h3>
              <button
                @click="showAddModal = false"
                class="text-gray-400 hover:text-gray-600"
              >
                <i class="fas fa-times"></i>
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
                <label class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                <input
                  v-model="newItem.sku"
                  type="text"
                  required
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter unique SKU..."
                />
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
                  class="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <script>
        const { createApp, ref, computed, onMounted } = Vue;

        createApp({
          setup() {
            // Authentication state
            const isAuthenticated = ref(false);
            const authToken = ref('');
            const isLoading = ref(false);

            // API base URL
            const API_BASE = '/api';

            // Reactive data
            const searchQuery = ref('');
            const selectedCategory = ref('All Items');
            const showAddModal = ref(false);
            const totalItems = ref(0);

            // Categories
            const categories = ref([]);

            // Stats
            const stats = ref([
              {
                title: 'Total Items',
                value: '0',
                change: '0%',
                icon: '<i class=\"fas fa-box\"></i>',
                bgColor: 'bg-blue-100',
                iconColor: 'text-blue-600'
              },
              {
                title: 'Low Stock',
                value: '0',
                change: '0%',
                icon: '<i class=\"fas fa-exclamation-triangle\"></i>',
                bgColor: 'bg-yellow-100',
                iconColor: 'text-yellow-600'
              },
              {
                title: 'Categories',
                value: '0',
                change: '0%',
                icon: '<i class=\"fas fa-tags\"></i>',
                bgColor: 'bg-green-100',
                iconColor: 'text-green-600'
              },
              {
                title: 'Total Value',
                value: '$0',
                change: '0%',
                icon: '<i class=\"fas fa-chart-line\"></i>',
                bgColor: 'bg-purple-100',
                iconColor: 'text-purple-600'
              }
            ]);

            // Inventory items
            const items = ref([]);

            // New item form
            const newItem = ref({
              name: '',
              sku: '',
              categoryId: '',
              minStock: 0,
              currentStock: 0,
              unitCost: 0,
              sellingPrice: 0,
              isActive: true
            });

            // API functions
            const apiCall = async (endpoint, options = {}) => {
              const config = {
                headers: {
                  'Content-Type': 'application/json',
                  ...(authToken.value && { Authorization: \`Bearer \${authToken.value}\` })
                },
                ...options
              };

              const response = await fetch(\`\${API_BASE}\${endpoint}\`, config);
              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.message || 'API request failed');
              }

              return data;
            };

            // Authentication functions
            const login = async (email, password) => {
              try {
                const response = await fetch(\`\${API_BASE}/auth/login\`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                  throw new Error(data.message || 'Login failed');
                }

                authToken.value = data.data.accessToken;
                isAuthenticated.value = true;

                // Store token in localStorage
                localStorage.setItem('authToken', authToken.value);

                return data;
              } catch (error) {
                console.error('Login failed:', error);
                alert(error.message || 'Login failed');
                throw error;
              }
            };

            const logout = async () => {
              try {
                await apiCall('/auth/logout', { method: 'POST' });
              } catch (error) {
                console.error('Logout error:', error);
              } finally {
                // Clear local state
                authToken.value = '';
                isAuthenticated.value = false;
                localStorage.removeItem('authToken');
              }
            };

            // Data fetching functions
            const fetchCategories = async () => {
              try {
                const data = await apiCall('/categories');
                categories.value = data.data;
                return data.data;
              } catch (error) {
                console.error('Failed to fetch categories:', error);
                throw error;
              }
            };

            const fetchItems = async () => {
              try {
                isLoading.value = true;
                const data = await apiCall('/items');
                items.value = data.data.items;
                totalItems.value = data.data.pagination.total;
                return data.data;
              } catch (error) {
                console.error('Failed to fetch items:', error);
                throw error;
              } finally {
                isLoading.value = false;
              }
            };

            const fetchStats = async () => {
              try {
                const data = await apiCall('/dashboard/stats');
                const statsData = data.data.overview;

                stats.value[0].value = statsData.totalItems.toString();
                stats.value[1].value = statsData.lowStockItems.toString();
                stats.value[2].value = statsData.totalCategories.toString();
                stats.value[3].value = \`$$\${statsData.totalInventoryValue.toLocaleString()}\`;

                return data.data;
              } catch (error) {
                console.error('Failed to fetch stats:', error);
                throw error;
              }
            };

            const createItem = async (itemData) => {
              try {
                isLoading.value = true;
                const data = await apiCall('/items', {
                  method: 'POST',
                  body: JSON.stringify(itemData)
                });

                await fetchItems();
                await fetchStats();
                return data.data;
              } catch (error) {
                console.error('Failed to create item:', error);
                throw error;
              } finally {
                isLoading.value = false;
              }
            };

            // Initialize authentication and data
            const initializeAuth = () => {
              const token = localStorage.getItem('authToken');
              if (token) {
                authToken.value = token;
                isAuthenticated.value = true;
              }
            };

            const initializeData = async () => {
              if (isAuthenticated.value) {
                try {
                  await Promise.all([
                    fetchCategories(),
                    fetchItems(),
                    fetchStats()
                  ]);
                } catch (error) {
                  console.error('Failed to initialize data:', error);
                }
              }
            };

            // Lifecycle
            onMounted(() => {
              initializeAuth();
              initializeData();
            });

            // Computed properties
            const filteredItems = computed(() => {
              return items.value;
            });

            // Methods
            const addNewItem = async () => {
              try {
                await createItem(newItem.value);

                // Reset form
                newItem.value = {
                  name: '',
                  sku: '',
                  categoryId: '',
                  minStock: 0,
                  currentStock: 0,
                  unitCost: 0,
                  sellingPrice: 0,
                  isActive: true
                };

                showAddModal.value = false;
              } catch (error) {
                console.error('Failed to add item:', error);
                alert(error.message || 'Failed to add item');
              }
            };

            const handleSearch = async () => {
              try {
                await fetchItems();
              } catch (error) {
                console.error('Search failed:', error);
              }
            };

            const handleCategoryChange = async () => {
              try {
                await fetchItems();
              } catch (error) {
                console.error('Category filter failed:', error);
              }
            };

            const formatCurrency = (amount) => {
              return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
              }).format(amount);
            };

            const getStockStatus = (item) => {
              if (item.currentStock <= 0) return 'Out of Stock';
              if (item.currentStock <= item.minStock) return 'Low Stock';
              return 'In Stock';
            };

            const getStockStatusColor = (item) => {
              if (item.currentStock <= 0) return 'bg-red-100 text-red-800';
              if (item.currentStock <= item.minStock) return 'bg-yellow-100 text-yellow-800';
              return 'bg-green-100 text-green-800';
            };

            return {
              isAuthenticated,
              isLoading,
              searchQuery,
              selectedCategory,
              showAddModal,
              totalItems,
              categories,
              stats,
              items,
              filteredItems,
              newItem,
              login,
              logout,
              addNewItem,
              handleSearch,
              handleCategoryChange,
              formatCurrency,
              getStockStatus,
              getStockStatusColor
            };
          }
        }).mount('#app');
      </script>
    </body>
    </html>
  `);
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log('🚀 Express server running on http://localhost:' + PORT);
  console.log('📊 API available at http://localhost:' + PORT + '/api');
  console.log('🌐 Frontend available at http://localhost:' + PORT);
  console.log('📝 Test the API endpoints using the buttons above!');
});