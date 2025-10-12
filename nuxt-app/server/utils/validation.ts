import { z } from 'zod'

// Authentication schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
})

// Category schemas
export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long'),
  description: z.string().optional(),
  isActive: z.boolean().optional().default(true)
})

export const updateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long').optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional()
})

// Item schemas
export const createItemSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(200, 'Item name too long'),
  description: z.string().optional(),
  sku: z.string().min(1, 'SKU must be at least 1 character').max(50, 'SKU too long').optional(),
  barcode: z.string().optional(),
  categoryId: z.string().min(1, 'Category is required'),
  unit: z.string().min(1, 'Unit is required').max(20, 'Unit too long'),
  minStock: z.number().int().min(0, 'Minimum stock must be non-negative').default(0),
  maxStock: z.number().int().min(0, 'Maximum stock must be non-negative').optional(),
  currentStock: z.number().int().min(0, 'Current stock must be non-negative').default(0),
  unitCost: z.number().positive('Unit cost must be positive'),
  sellingPrice: z.number().positive('Selling price must be positive'),
  isActive: z.boolean().optional().default(true)
})

export const updateItemSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(200, 'Item name too long').optional(),
  description: z.string().optional(),
  sku: z.string().min(1, 'SKU is required').max(50, 'SKU too long').optional(),
  barcode: z.string().optional(),
  categoryId: z.string().min(1, 'Category is required').optional(),
  unit: z.string().min(1, 'Unit is required').max(20, 'Unit too long').optional(),
  minStock: z.number().int().min(0, 'Minimum stock must be non-negative').optional(),
  maxStock: z.number().int().min(0, 'Maximum stock must be non-negative').optional(),
  currentStock: z.number().int().min(0, 'Current stock must be non-negative').optional(),
  unitCost: z.number().positive('Unit cost must be positive').optional(),
  sellingPrice: z.number().positive('Selling price must be positive').optional(),
  isActive: z.boolean().optional()
})

// Query parameter schemas
export const itemQuerySchema = z.object({
  page: z.string().transform(Number).optional().default(1),
  limit: z.string().transform(Number).optional().default(10),
  search: z.string().optional(),
  categoryId: z.string().optional(),
  categoryIds: z.string().optional(), // comma-separated category IDs for multiple selection
  stockStatus: z.enum(['in-stock', 'low-stock', 'out-of-stock']).optional(),
  priceMin: z.string().transform(val => val ? parseFloat(val) : undefined).optional(),
  priceMax: z.string().transform(val => val ? parseFloat(val) : undefined).optional(),
  isActive: z.string().transform(val => val === 'true').optional(),
  sortBy: z.enum(['name', 'sku', 'createdAt', 'currentStock', 'sellingPrice']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
})

// Image schema
export const uploadImageSchema = z.object({
  url: z.string().refine((val) => {
    // Allow both regular URLs and base64 data URLs
    return val.startsWith('data:') || /^https?:\/\/.+/.test(val)
  }, 'Invalid URL format - must be a valid URL or base64 data URL'),
  alt: z.string().optional(),
  isPrimary: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0)
})

// Transaction schemas
export const createTransactionSchema = z.object({
  itemId: z.string().min(1, 'Item ID is required'),
  type: z.enum(['IN', 'OUT', 'ADJUSTMENT', 'TRANSFER']),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  unitCost: z.number().min(0, 'Unit cost must be non-negative').optional(),
  reference: z.string().max(100, 'Reference too long').optional(),
  notes: z.string().max(500, 'Notes too long').optional()
})

// Type exports
export type LoginInput = z.infer<typeof loginSchema>
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>
export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type CreateItemInput = z.infer<typeof createItemSchema>
export type UpdateItemInput = z.infer<typeof updateItemSchema>
export type ItemQueryParams = z.infer<typeof itemQuerySchema>
export type UploadImageInput = z.infer<typeof uploadImageSchema>
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>