import { requireAuth } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    console.log('GET /api/items/[id] - Request received for item:', getRouterParam(event, 'id'))
    await requireAuth(event)
    console.log('Authentication passed')

    const id = getRouterParam(event, 'id')
    if (!id) {
      console.error('Item ID is missing from request')
      throw new AppError('Item ID is required', 400)
    }

    console.log('Fetching item from database:', id)
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true
          }
        },
        images: {
          select: {
            id: true,
            url: true,
            alt: true,
            isPrimary: true,
            sortOrder: true,
            createdAt: true
          },
          orderBy: { sortOrder: 'asc' }
        },
        inventoryTransactions: {
          select: {
            id: true,
            type: true,
            quantity: true,
            previousStock: true,
            newStock: true,
            unitCost: true,
            reference: true,
            notes: true,
            transactionDate: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: {
          select: { inventoryTransactions: true }
        }
      }
    })

    if (!item) {
      console.error('Item not found in database:', id)
      throw new AppError('Item not found', 404)
    }

    console.log('Item retrieved successfully:', item.name)
    return {
      success: true,
      message: 'Item retrieved successfully',
      data: item
    }

  } catch (error) {
    console.error('Error retrieving item:', error)
    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('Failed to retrieve item', 500)
  }
})