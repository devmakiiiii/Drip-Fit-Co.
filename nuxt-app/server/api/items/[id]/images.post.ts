import { requireAuth, requireRole } from '../../../middleware/auth'
import { uploadImageSchema, type UploadImageInput } from '../../../utils/validation'
import { AppError } from '../../../utils/error'
import { prisma } from '../../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for uploading images
    await requireRole(['admin', 'manager'])(event)

    const itemId = getRouterParam(event, 'id')
    if (!itemId) {
      throw new AppError('Item ID is required', 400)
    }

    const body = await readBody<UploadImageInput & { url: string }>(event)
    const validatedData = uploadImageSchema.parse(body)

    // Verify item exists
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    })

    if (!item) {
      throw new AppError('Item not found', 404)
    }

    // If this is set as primary, unset other primary images for this item
    if (validatedData.isPrimary) {
      await prisma.itemImage.updateMany({
        where: {
          itemId,
          isPrimary: true
        },
        data: { isPrimary: false }
      })
    }

    const image = await prisma.itemImage.create({
      data: {
        itemId,
        url: validatedData.url,
        alt: validatedData.alt,
        isPrimary: validatedData.isPrimary,
        sortOrder: validatedData.sortOrder
      },
      select: {
        id: true,
        itemId: true,
        url: true,
        alt: true,
        isPrimary: true,
        sortOrder: true,
        createdAt: true
      }
    })

    return {
      success: true,
      message: 'Image uploaded successfully',
      data: image
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Failed to upload image', 500)
  }
})