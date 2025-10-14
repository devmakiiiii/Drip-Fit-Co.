import { requireAuth, requireRole } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    console.log(`[DELETE ITEM START] Attempting to delete item with ID: ${getRouterParam(event, 'id')}`)
    // Require admin or manager role for deleting items
    await requireRole(['admin', 'manager'])(event)
    console.log(`[DELETE ITEM] Auth passed`)

    const id = getRouterParam(event, 'id')
    console.log(`[DELETE ITEM] Retrieved ID: ${id}`)
    if (!id) {
      console.log(`[DELETE ITEM] ID is null or empty`)
      throw new AppError('Item ID is required', 400)
    }

    // Check if item exists
    console.log(`[DELETE ITEM] Querying item from database`)
    const existingItem = await prisma.item.findUnique({
      where: { id },
      include: {
        images: {
          select: { id: true },
          take: 1
        },
        inventoryTransactions: {
          select: { id: true, type: true }
        }
      }
    })
    console.log(`[DELETE ITEM] Item query result: ${existingItem ? 'found' : 'not found'}`)

    if (!existingItem) {
      console.log(`[DELETE ITEM] Item not found, throwing 404`)
      throw new AppError('Item not found', 404)
    }

    // Check if item has outbound transaction history (OUT, ADJUSTMENT, TRANSFER)
    const outboundTypes = ['OUT', 'ADJUSTMENT', 'TRANSFER']
    const hasOutboundTransactions = existingItem.inventoryTransactions.some(tx => outboundTypes.includes(tx.type))
    console.log(`[DELETE ITEM] Item ID: ${id}, Total transactions: ${existingItem.inventoryTransactions.length}`)
    console.log(`[DELETE ITEM] Transaction details:`, existingItem.inventoryTransactions.map(tx => ({ id: tx.id, type: tx.type })))
    console.log(`[DELETE ITEM] Outbound types checked: ${outboundTypes.join(', ')}`)
    console.log(`[DELETE ITEM] Has outbound: ${hasOutboundTransactions}`)
    if (hasOutboundTransactions) {
      console.log(`[DELETE ITEM] Cannot delete item ${id} due to outbound transaction history`)
      throw new AppError('Cannot delete item with outbound transaction history', 409)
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