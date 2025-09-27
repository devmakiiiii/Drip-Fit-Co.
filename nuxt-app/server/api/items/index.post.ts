import { requireAuth, requireRole } from '../../middleware/auth'
import { createItemSchema, type CreateItemInput } from '../../utils/validation'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for creating items
    await requireRole(['admin', 'manager'])(event)

    const body = await readBody<CreateItemInput>(event)
    const validatedData = createItemSchema.parse(body)

    // Check if SKU already exists
    console.log(`=== SKU VALIDATION ===`)
    console.log(`Checking SKU: "${validatedData.sku}"`)
    const existingItem = await prisma.item.findUnique({
      where: { sku: validatedData.sku }
    })

    if (existingItem) {
      console.log(`SKU CONFLICT DETECTED:`)
      console.log(`- Attempted SKU: "${validatedData.sku}"`)
      console.log(`- Existing item ID: ${existingItem.id}`)
      console.log(`- Existing item name: "${existingItem.name}"`)
      console.log(`- Existing item SKU: "${existingItem.sku}"`)
      console.log(`=== SKU CONFLICT END ===`)
      throw new AppError('SKU already exists', 409)
    }

    console.log(`SKU "${validatedData.sku}" is available for use`)
    console.log(`=== SKU VALIDATION END ===`)

    // Verify category exists and is active
    const category = await prisma.category.findUnique({
      where: { id: validatedData.categoryId }
    })

    if (!category) {
      throw new AppError('Category not found', 404)
    }

    if (!category.isActive) {
      throw new AppError('Category is inactive', 400)
    }

    const item = await prisma.item.create({
      data: validatedData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        },
        images: {
          select: {
            id: true,
            url: true,
            alt: true,
            isPrimary: true,
            sortOrder: true
          }
        }
      }
    })

    return {
      success: true,
      message: 'Item created successfully',
      data: item
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Failed to create item', 500)
  }
})