import { requireAuth, requireRole } from '../../middleware/auth'
import { updateCategorySchema, type UpdateCategoryInput } from '../../utils/validation'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    // Require admin or manager role for updating categories
    await requireRole(['admin', 'manager'])(event)

    const id = getRouterParam(event, 'id')
    if (!id) {
      throw new AppError('Category ID is required', 400)
    }

    const body = await readBody<UpdateCategoryInput>(event)
    const validatedData = updateCategorySchema.parse(body)

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id }
    })

    if (!existingCategory) {
      throw new AppError('Category not found', 404)
    }

    // Check if name is being updated and if it already exists
    if (validatedData.name && validatedData.name !== existingCategory.name) {
      const nameExists = await prisma.category.findUnique({
        where: { name: validatedData.name }
      })

      if (nameExists) {
        throw new AppError('Category name already exists', 409)
      }
    }

    const category = await prisma.category.update({
      where: { id },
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

    return {
      success: true,
      message: 'Category updated successfully',
      data: category
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Failed to update category', 500)
  }
})