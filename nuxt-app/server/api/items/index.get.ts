import { requireAuth } from '../../middleware/auth'
import { itemQuerySchema, type ItemQueryParams } from '../../utils/validation'
import { AppError, createErrorResponse } from '../../utils/error'
import { prisma } from '../../utils/db'
import { getQuery } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    await requireAuth(event)

    // Parse and validate query parameters
    const query = getQuery(event)
    const validatedQuery = itemQuerySchema.parse(query)

    const {
      page,
      limit,
      search,
      categoryId,
      categoryIds,
      stockStatus,
      priceMin,
      priceMax,
      isActive,
      sortBy,
      sortOrder
    } = validatedQuery

    // Default to showing only active items if not specified
    const activeFilter = isActive !== undefined ? isActive : true

    // Build where clause
    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    // Handle category filtering - prefer categoryIds for multiple selection, fallback to categoryId
    if (categoryIds) {
      const categoryIdArray = categoryIds.split(',').filter(id => id.trim())
      if (categoryIdArray.length > 0) {
        where.categoryId = { in: categoryIdArray }
      }
    } else if (categoryId) {
      where.categoryId = categoryId
    }

    // Price range filter
    if (priceMin !== undefined || priceMax !== undefined) {
      where.sellingPrice = {}
      if (priceMin !== undefined) {
        where.sellingPrice.gte = priceMin
      }
      if (priceMax !== undefined) {
        where.sellingPrice.lte = priceMax
      }
    }

    // Note: Stock status filtering is handled client-side since it depends on the relationship
    // between currentStock and minStock which varies per item

    // Always apply active filter (defaults to true)
    where.isActive = activeFilter

    // Calculate pagination
    const skip = (page - 1) * limit
    const take = limit

    // Build order by clause
    const orderBy: any = {}
    orderBy[sortBy] = sortOrder

    // Execute queries in parallel

    try {
      const [items, totalCount] = await Promise.all([
        prisma.item.findMany({
          where,
          select: {
            id: true,
            name: true,
            sku: true,
            barcode: true,
            description: true,
            unit: true,
            minStock: true,
            maxStock: true,
            currentStock: true,
            unitCost: true,
            sellingPrice: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            category: {
              select: {
                id: true,
                name: true
              }
            },
            images: {
              where: { isPrimary: true },
              select: {
                id: true,
                url: true,
                alt: true
              },
              take: 1
            }
          },
          orderBy,
          skip,
          take
        }),
        prisma.item.count({ where })
      ])

      // Calculate pagination metadata
      const totalPages = Math.ceil(totalCount / limit)
      const hasNextPage = page < totalPages
      const hasPrevPage = page > 1

      const response = {
        success: true,
        message: 'Items retrieved successfully',
        data: {
          items,
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages,
            hasNextPage,
            hasPrevPage
          }
        }
      }

      return response
    } catch (dbError) {
      throw dbError
    }

  } catch (error) {
    // Use createErrorResponse to ensure consistent error format
    const errorResponse = createErrorResponse(error, 'Failed to retrieve items')

    return {
      success: errorResponse.success,
      message: errorResponse.message,
      statusCode: errorResponse.statusCode,
      data: null
    }
  }
})