import { requireAuth, requireRole } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for deleting items
    await requireRole(['admin', 'manager'])(event)

    const id = getRouterParam(event, 'id')
    if (!id) {
      throw new AppError('Item ID is required', 400)
    }

    // Check if item exists
    const existingItem = await prisma.item.findUnique({
      where: { id },
      include: {
        images: {
          select: { id: true },
          take: 1
        },
        inventoryTransactions: {
          select: { id: true },
          take: 1
        }
      }
    })

    if (!existingItem) {
      throw new AppError('Item not found', 404)
    }

    // Check if item has transaction history
    if (existingItem.inventoryTransactions.length > 0) {
      throw new AppError('Cannot delete item with transaction history', 409)
    }

    // Delete item images first (cascade will handle this, but being explicit)
    if (existingItem.images.length > 0) {
      await prisma.itemImage.deleteMany({
        where: { itemId: id }
      })
    }

    // Delete the item
    await prisma.item.delete({
      where: { id }
    })

    return {
      success: true,
      message: 'Item deleted successfully'
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('Failed to delete item', 500)
  }
})