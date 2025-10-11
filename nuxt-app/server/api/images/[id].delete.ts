import { requireAuth, requireRole } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for deleting images
    await requireRole(['admin', 'manager'])(event)

    const id = getRouterParam(event, 'id')
    if (!id) {
      throw new AppError('Image ID is required', 400)
    }

    // Check if image exists
    const image = await prisma.itemImage.findUnique({
      where: { id },
      select: {
        id: true,
        itemId: true,
        isPrimary: true
      }
    })

    if (!image) {
      throw new AppError('Image not found', 404)
    }

    // If this is a primary image, we should set another image as primary
    // or let the client handle this logic
    await prisma.itemImage.delete({
      where: { id }
    })

    return {
      success: true,
      message: 'Image deleted successfully'
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('Failed to delete image', 500)
  }
})