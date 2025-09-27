import { requireAuth, requireRole } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for deleting categories
    await requireRole(['admin', 'manager'])(event)

    const id = getRouterParam(event, 'id')
    if (!id) {
      throw new AppError('Category ID is required', 400)
    }

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id },
      include: {
        items: {
          select: { id: true },
          take: 1
        }
      }
    })

    if (!existingCategory) {
      throw new AppError('Category not found', 404)
    }

    // Check if category has items
    if (existingCategory.items.length > 0) {
      throw new AppError('Cannot delete category with existing items', 409)
    }

    await prisma.category.delete({
      where: { id }
    })

    return {
      success: true,
      message: 'Category deleted successfully'
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('Failed to delete category', 500)
  }
})