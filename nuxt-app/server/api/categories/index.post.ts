import { requireAuth, requireRole } from '../../middleware/auth'
import { createCategorySchema, type CreateCategoryInput } from '../../utils/validation'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for creating categories
    await requireRole(['admin', 'manager'])(event)

    const body = await readBody<CreateCategoryInput>(event)
    const validatedData = createCategorySchema.parse(body)

    // DEBUG: Log the request data and validation process
    console.log('=== CATEGORY CREATION DEBUG ===')
    console.log('Request body received:', JSON.stringify(body, null, 2))
    console.log('Validated data:', JSON.stringify(validatedData, null, 2))
    console.log('Attempting to create category with name:', validatedData.name)

    // Check if category name already exists
    console.log('Checking if category name already exists in database...')
    const existingCategory = await prisma.category.findUnique({
      where: { name: validatedData.name }
    })

    console.log('Existing category check result:', existingCategory ? 'FOUND' : 'NOT FOUND')
    if (existingCategory) {
      console.log('Existing category details:', JSON.stringify(existingCategory, null, 2))
      console.log('Category name conflict detected - throwing 409 error')
      throw new AppError('Category name already exists', 409)
    }

    console.log('No existing category found, proceeding with creation...')

    // DEBUG: Log database state before creation
    console.log('Current database state - total categories before creation:')
    const totalCategories = await prisma.category.count()
    console.log('Total categories in database:', totalCategories)

    // Log recent categories to see what's already there
    const recentCategories = await prisma.category.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, isActive: true }
    })
    console.log('Recent categories in database:', JSON.stringify(recentCategories, null, 2))

    const category = await prisma.category.create({
      data: validatedData,
      select: {
        id: true,
        name: true,
        description: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    console.log('Category created successfully:', JSON.stringify(category, null, 2))
    console.log('=== CATEGORY CREATION DEBUG END (SUCCESS) ===')

    return {
      success: true,
      message: 'Category created successfully',
      data: category
    }

  } catch (error) {
    console.error('=== CATEGORY CREATION ERROR ===')
    console.error('Error type:', error?.constructor?.name)
    console.error('Error name:', (error as any)?.name)
    console.error('Error message:', (error as any)?.message)
    console.error('Error status:', (error as any)?.status || (error as any)?.statusCode)
    console.error('Full error object:', JSON.stringify(error, null, 2))

    if (error instanceof AppError) {
      console.error('AppError detected - re-throwing as-is')
      throw error
    }

    if (error instanceof Error && (error as any).name === 'ZodError') {
      console.error('Zod validation error detected')
      throw new AppError('Invalid input data', 400)
    }

    console.error('Unknown error - throwing generic 500 error')
    throw new AppError('Failed to create category', 500)
  }
})