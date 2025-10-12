import { requireAuth, requireRole } from '../../middleware/auth'
import { createItemSchema, type CreateItemInput } from '../../utils/validation'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'
import { generateUniqueSku } from '../../utils/sku'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for creating items
    await requireRole(['admin', 'manager'])(event)

    const body = await readBody<CreateItemInput>(event)

    // Preprocess: treat empty SKU as not provided for auto-generation
    if (body.sku === "") {
      body.sku = undefined
    }

    console.log('=== SERVER CREATE ITEM DEBUG ===')
    console.log('Raw body received:', JSON.stringify(body, null, 2))
    console.log('Body types:', {
      name: typeof body.name,
      description: typeof body.description,
      sku: typeof body.sku,
      categoryId: typeof body.categoryId,
      unit: typeof body.unit,
      minStock: typeof body.minStock,
      maxStock: typeof body.maxStock,
      currentStock: typeof body.currentStock,
      unitCost: typeof body.unitCost,
      sellingPrice: typeof body.sellingPrice,
      isActive: typeof body.isActive
    })
    console.log('=== SERVER CREATE ITEM DEBUG END ===')

    let validatedData
    try {
      validatedData = createItemSchema.parse(body)
    } catch (zodError) {
      console.log('=== ZOD VALIDATION FAILURE ===')
      console.log('ZodError details:', (zodError as any).issues)
      console.log('ZodError message:', (zodError as any).message)
      console.log('Body that failed validation:', JSON.stringify(body, null, 2))
      console.log('=== ZOD VALIDATION FAILURE END ===')
      throw zodError
    }

    // Auto-generate SKU if not provided
    if (!validatedData.sku) {
      validatedData.sku = await generateUniqueSku()
    }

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
    console.log('=== CATEGORY VALIDATION ===')
    console.log('Looking for category ID:', validatedData.categoryId)
    const category = await prisma.category.findUnique({
      where: { id: validatedData.categoryId }
    })

    console.log('Category found:', !!category)
    if (category) {
      console.log('Category details:', {
        id: category.id,
        name: category.name,
        isActive: category.isActive
      })
    }

    if (!category) {
      console.log('=== CATEGORY NOT FOUND ===')
      throw new AppError('Category not found', 404)
    }

    if (!category.isActive) {
      console.log('=== CATEGORY INACTIVE ===')
      throw new AppError('Category is inactive', 400)
    }
    console.log('=== CATEGORY VALIDATION END ===')

    console.log('=== ITEM CREATION ===')
    console.log('Creating item with data:', JSON.stringify({ ...validatedData, sku: validatedData.sku as string }, null, 2))

    const item = await prisma.item.create({
      data: { ...validatedData, sku: validatedData.sku as string },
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

    console.log('Item created successfully:', {
      id: item.id,
      name: item.name,
      sku: item.sku,
      categoryId: item.categoryId
    })
    console.log('=== ITEM CREATION END ===')

    // Record initial stock as IN transaction if currentStock > 0
    if (validatedData.currentStock > 0) {
      console.log('=== INITIAL STOCK TRANSACTION ===')
      console.log('Recording initial stock transaction for item:', item.id)
      const user = event.context.user
      console.log('User context:', { id: user?.id, role: user?.role })

      if (user?.id) {
        await prisma.inventoryTransaction.create({
          data: {
            itemId: item.id,
            userId: user.id,
            type: 'IN',
            quantity: validatedData.currentStock,
            previousStock: 0,
            newStock: validatedData.currentStock,
            unitCost: validatedData.unitCost,
            reference: 'Initial Stock',
            notes: 'Item creation with initial stock'
          }
        })
        console.log('Initial stock transaction recorded successfully')
      } else {
        console.log('WARNING: No user context found, skipping initial stock transaction')
      }
      console.log('=== INITIAL STOCK TRANSACTION END ===')
    }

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
      console.log('=== ZOD VALIDATION ERROR ===')
      console.log('ZodError details:', (error as any).issues)
      console.log('Raw error:', error)
      console.log('=== ZOD VALIDATION ERROR END ===')
      throw new AppError('Invalid input data', 400)
    }

    console.log('=== UNEXPECTED ERROR ===')
    console.log('Error type:', (error as any).constructor?.name || 'Unknown')
    console.log('Error message:', (error as any).message || 'No message')
    console.log('Error stack:', (error as any).stack || 'No stack')
    console.log('=== UNEXPECTED ERROR END ===')
    throw new AppError('Failed to create item', 500)
  }
})