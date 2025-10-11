import { requireAuth } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    await requireAuth(event)

    // Get query parameters for filtering
    const query = getQuery(event)
    const threshold = query.threshold ? parseInt(query.threshold as string) : undefined
    const categoryId = query.categoryId as string | undefined

    // Build where clause for low stock items
    const where: any = {
      isActive: true
    }

    // If threshold is provided, use it directly
    // If no threshold, we'll filter by minStock in the results
    if (threshold) {
      where.currentStock = {
        lte: threshold
      }
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    const lowStockItems = await prisma.item.findMany({
      where: {
        ...where,
        category: { isActive: true }
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        },
        images: {
          where: { isPrimary: true },
          select: {
            id: true,
            url: true,
            alt: true
          },
          take: 1
        }
      },
      orderBy: [
        {
          currentStock: 'asc'
        },
        {
          name: 'asc'
        }
      ]
    })

    // Filter items where currentStock <= minStock if no threshold was provided
    const filteredItems = threshold
      ? lowStockItems
      : lowStockItems.filter(item => item.currentStock <= item.minStock)

    // Calculate stock levels and alerts
    const alerts = filteredItems.map((item: any) => {
      const stockLevel = item.currentStock
      const minStock = item.minStock
      const maxStock = item.maxStock || 0
      const deficit = minStock - stockLevel

      let severity: 'critical' | 'warning' | 'info' = 'info'
      if (stockLevel === 0) {
        severity = 'critical'
      } else if (deficit > minStock * 0.5) {
        severity = 'warning'
      }

      return {
        id: item.id,
        name: item.name,
        sku: item.sku,
        currentStock: stockLevel,
        minStock,
        maxStock,
        deficit,
        unit: item.unit,
        unitCost: item.unitCost,
        sellingPrice: item.sellingPrice,
        category: item.category,
        primaryImage: item.images[0] || null,
        severity,
        reorderQuantity: maxStock > 0 ? Math.max(maxStock - stockLevel, minStock) : minStock * 2
      }
    })

    // Group by category for summary
    const categorySummary = filteredItems.reduce((acc: any, item: any) => {
      const categoryId = item.category.id
      if (!acc[categoryId]) {
        acc[categoryId] = {
          categoryId: item.category.id,
          categoryName: item.category.name,
          itemCount: 0,
          totalValue: 0,
          criticalCount: 0,
          warningCount: 0
        }
      }

      acc[categoryId].itemCount++
      acc[categoryId].totalValue += item.currentStock * item.unitCost

      const stockLevel = item.currentStock
      const deficit = item.minStock - stockLevel

      if (stockLevel === 0) {
        acc[categoryId].criticalCount++
      } else if (deficit > item.minStock * 0.5) {
        acc[categoryId].warningCount++
      }

      return acc
    }, {})

    return {
      success: true,
      message: 'Low stock report retrieved successfully',
      data: {
        alerts,
        summary: {
          totalItems: filteredItems.length,
          totalValue: filteredItems.reduce((sum: number, item: any) => sum + (item.currentStock * item.unitCost), 0),
          criticalCount: alerts.filter((alert: any) => alert.severity === 'critical').length,
          warningCount: alerts.filter((alert: any) => alert.severity === 'warning').length,
          categoryBreakdown: Object.values(categorySummary)
        }
      }
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('Failed to retrieve low stock report', 500)
  }
})