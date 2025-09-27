import { requireAuth, requireRole } from '../../middleware/auth'
import { updateItemSchema, type UpdateItemInput } from '../../utils/validation'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    console.log('=== UPDATE ITEM API START ===')
    console.log('Update item: Request method:', event.node.req.method)
    console.log('Update item: Request URL:', event.node.req.url)

    // Require admin or manager role for updating items
    console.log('Update item: Checking user role...')
    await requireRole(['admin', 'manager'])(event)
    console.log('Update item: Role check passed')

    const id = getRouterParam(event, 'id')
    console.log('Update item: Item ID from URL:', id)
    if (!id) {
      console.log('Update item: No ID provided')
      throw new AppError('Item ID is required', 400)
    }

    const body = await readBody<UpdateItemInput>(event)
    console.log('Update item: Request body:', body)
    const validatedData = updateItemSchema.parse(body)
    console.log('Update item: Validation passed, validated data:', validatedData)

    // Check if item exists
    console.log('Update item: Checking if item exists...')
    const existingItem = await prisma.item.findUnique({
      where: { id }
    })
    console.log('Update item: Existing item found:', !!existingItem)
    console.log('Update item: Existing item data:', existingItem)

    if (!existingItem) {
      console.log('Update item: Item not found')
      throw new AppError('Item not found', 404)
    }

    // Check if SKU is being updated and if it already exists
    if (validatedData.sku && validatedData.sku !== existingItem.sku) {
      console.log('Update item: Checking SKU uniqueness...')
      console.log('Update item: New SKU:', validatedData.sku)
      console.log('Update item: Existing SKU:', existingItem.sku)
      const skuExists = await prisma.item.findUnique({
        where: { sku: validatedData.sku }
      })
      console.log('Update item: SKU exists check result:', !!skuExists)

      if (skuExists) {
        console.log('Update item: SKU already exists')
        throw new AppError('SKU already exists', 409)
      }
    }

    // Verify category exists and is active if categoryId is being updated
    if (validatedData.categoryId) {
      console.log('Update item: Checking category...')
      console.log('Update item: Category ID:', validatedData.categoryId)
      const category = await prisma.category.findUnique({
        where: { id: validatedData.categoryId }
      })
      console.log('Update item: Category found:', !!category)
      console.log('Update item: Category data:', category)

      if (!category) {
        console.log('Update item: Category not found')
        throw new AppError('Category not found', 404)
      }

      if (!category.isActive) {
        console.log('Update item: Category is inactive')
        throw new AppError('Category is inactive', 400)
      }
    }

    console.log('Update item: Preparing to update item in database...')
    console.log('Update item: Update data:', validatedData)
    console.log('Update item: Item ID:', id)

    const item = await prisma.item.update({
      where: { id },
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

    console.log('Update item: Database update successful')
    console.log('Update item: Updated item data:', item)

    const response = {
      success: true,
      message: 'Item updated successfully',
      data: item
    }

    console.log('Update item: Response prepared:', response)
    console.log('=== UPDATE ITEM API END (SUCCESS) ===')
    return response

  } catch (error) {
    console.error('=== UPDATE ITEM API ERROR ===')
    console.error('Update item: Error occurred:', error)
    console.error('Update item: Error type:', typeof error)
    console.error('Update item: Error message:', (error as Error)?.message)
    console.error('Update item: Error stack:', (error as Error)?.stack)

    if (error instanceof AppError) {
      console.error('Update item: AppError details:', {
        message: error.message,
        statusCode: error.statusCode
      })
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      console.error('Update item: Zod validation error:', error.message)
      throw new AppError('Invalid input data', 400)
    }

    console.error('Update item: Unexpected error, throwing 500')
    throw new AppError('Failed to update item', 500)
  }
})