import { requireAuth, requireRole } from '../../middleware/auth'
import { createTransactionSchema, type CreateTransactionInput } from '../../utils/validation'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for creating transactions
    await requireRole(['admin', 'manager'])(event)

    const body = await readBody<CreateTransactionInput>(event)
    const validatedData = createTransactionSchema.parse(body)

    // Get user ID from auth context
    const user = event.context.user
    if (!user?.id) {
      throw new AppError('User not authenticated', 401)
    }

    // Verify item exists and is active
    const item = await prisma.item.findUnique({
      where: { id: validatedData.itemId }
    })

    if (!item) {
      throw new AppError('Item not found', 404)
    }

    if (!item.isActive) {
      throw new AppError('Item is inactive', 400)
    }

    // Calculate new stock level based on transaction type
    let newStock: number
    if (validatedData.type === 'IN') {
      newStock = item.currentStock + validatedData.quantity
    } else if (validatedData.type === 'OUT') {
      if (item.currentStock < validatedData.quantity) {
        throw new AppError('Insufficient stock for this transaction', 400)
      }
      newStock = item.currentStock - validatedData.quantity
    } else {
      // For ADJUSTMENT and TRANSFER, we'll handle differently
      // For now, treat as direct stock adjustment
      newStock = validatedData.type === 'ADJUSTMENT' ? validatedData.quantity : item.currentStock
    }

    // Create transaction record
    const transaction = await prisma.inventoryTransaction.create({
      data: {
        itemId: validatedData.itemId,
        userId: user.id,
        type: validatedData.type,
        quantity: validatedData.quantity,
        previousStock: item.currentStock,
        newStock: newStock,
        unitCost: validatedData.unitCost,
        reference: validatedData.reference,
        notes: validatedData.notes
      },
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
      }
    })

    // Update item stock level
    await prisma.item.update({
      where: { id: validatedData.itemId },
      data: { currentStock: newStock }
    })

    return {
      success: true,
      message: 'Transaction recorded successfully',
      data: transaction
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    console.error('Failed to create transaction:', error)
    throw new AppError('Failed to create transaction', 500)
  }
})