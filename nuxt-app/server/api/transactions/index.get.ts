import { requireAuth } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require authentication
    await requireAuth(event)

    const query = getQuery(event)
    const { itemId, type, page = 1, limit = 10 } = query

    const pageNum = Math.max(1, parseInt(page as string) || 1)
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 10))
    const skip = (pageNum - 1) * limitNum

    // Build where clause
    const where: any = {}
    if (itemId) {
      where.itemId = itemId
    }
    if (type && ['IN', 'OUT', 'ADJUSTMENT', 'TRANSFER'].includes(type as string)) {
      where.type = type
    }

    // Get transactions with pagination
    const [transactions, total] = await Promise.all([
      prisma.inventoryTransaction.findMany({
        where,
        include: {
          item: {
            select: {
              id: true,
              name: true,
              sku: true,
              unit: true
            }
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          transactionDate: 'desc'
        },
        skip,
        take: limitNum
      }),
      prisma.inventoryTransaction.count({ where })
    ])

    const totalPages = Math.ceil(total / limitNum)

    return {
      success: true,
      message: 'Transactions retrieved successfully',
      data: {
        transactions,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      }
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    console.error('Failed to retrieve transactions:', error)
    throw new AppError('Failed to retrieve transactions', 500)
  }
})