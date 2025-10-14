import { requireAuth } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
   try {
     await requireAuth(event)

     // Test basic database connection first
     try {
       await prisma.item.count()
     } catch (dbError) {
       throw new Error(`Database connection failed: ${dbError instanceof Error ? dbError.message : String(dbError)}`)
     }

     // Get total counts
    const [
      totalItems,
      totalCategories,
      activeItems,
      totalTransactions,
      recentTransactions
    ] = await Promise.all([
      // Total items
      prisma.item.count(),

      // Total categories
      prisma.category.count(),

      // Active items
      prisma.item.count({
        where: { isActive: true }
      }),

      // Total transactions
      prisma.inventoryTransaction.count(),

      // Recent transactions (last 30 days)
      prisma.inventoryTransaction.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
          }
        }
      })
    ])

    // Stock status distribution - using raw SQL
    let inStockItems = 0
    let lowStockItems = 0
    let outOfStockItems = 0

    try {

      // In stock items (current stock > min stock)
      const inStockResult = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*) as count
        FROM items
        WHERE currentStock > minStock AND isActive = true
      `
      inStockItems = Number(inStockResult[0]?.count || 0)

      // Low stock items (current stock <= min stock and current stock > 0)
      const lowStockResult = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*) as count
        FROM items
        WHERE currentStock <= minStock AND currentStock > 0 AND isActive = true
      `
      lowStockItems = Number(lowStockResult[0]?.count || 0)

      // Out of stock items (current stock = 0)
      const outOfStockResult = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*) as count
        FROM items
        WHERE currentStock = 0 AND isActive = true
      `
      outOfStockItems = Number(outOfStockResult[0]?.count || 0)

    } catch (sqlError) {
      // Don't throw error, use fallback values
      inStockItems = 0
      lowStockItems = 0
      outOfStockItems = 0
    }

    // Get total inventory value - sum of (currentStock * sellingPrice) for active items
    let totalInventoryValue = 0
    try {
      // Calculate inventory value using Prisma aggregation instead of raw SQL
      const inventoryValueResult = await prisma.item.aggregate({
        where: { isActive: true },
        _sum: {
          currentStock: true,
          sellingPrice: true
        }
      })

      // Since we can't directly multiply in aggregate, let's calculate it manually
      const activeItems = await prisma.item.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          currentStock: true,
          sellingPrice: true
        }
      })

      console.log('=== INVENTORY VALUE DEBUG ===')
      console.log('Active items count:', activeItems.length)
      activeItems.forEach(item => {
        const itemValue = item.currentStock * item.sellingPrice
        totalInventoryValue += itemValue
        console.log(`${item.name}: stock=${item.currentStock}, price=$${item.sellingPrice}, value=$${itemValue}`)
      })

      console.log('Total inventory value calculated:', totalInventoryValue)
      console.log('=== INVENTORY VALUE DEBUG END ===')
    } catch (sqlError) {
      console.error('Inventory value calculation error:', sqlError)
      // Don't throw error, use fallback value
      totalInventoryValue = 0
    }

    // Get category distribution
    const categoryDistribution = await prisma.category.findMany({
      include: {
        _count: {
          select: { items: true }
        }
      },
      where: { isActive: true }
    })

    // Get top items by stock value
    const topItemsByValue = await prisma.item.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        sku: true,
        currentStock: true,
        unitCost: true,
        sellingPrice: true,
        category: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        currentStock: 'desc'
      },
      take: 5
    })

    const response = {
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: {
        overview: {
          totalItems,
          totalCategories,
          activeItems,
          lowStockItems,
          totalTransactions,
          recentTransactions,
          totalInventoryValue
        },
        stockStatusDistribution: {
          inStock: inStockItems,
          lowStock: lowStockItems,
          outOfStock: outOfStockItems
        },
        categoryDistribution: categoryDistribution.map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          itemCount: cat._count.items
        })),
        topItemsByValue: topItemsByValue.map((item: any) => ({
          id: item.id,
          name: item.name,
          sku: item.sku,
          currentStock: item.currentStock,
          unitCost: item.unitCost,
          sellingPrice: item.sellingPrice,
          totalValue: item.currentStock * item.sellingPrice,
          categoryName: item.category.name
        }))
      }
    }

    return response

   } catch (error) {
     if (error instanceof AppError) {
       throw error
     }

     throw new AppError('Failed to retrieve dashboard statistics', 500)
   }
})