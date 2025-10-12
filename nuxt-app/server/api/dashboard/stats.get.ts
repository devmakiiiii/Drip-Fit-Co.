import { requireAuth } from '../../middleware/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  console.log('=== STATS API START ===')
  console.log('Stats API: Request received for /api/dashboard/stats')
  console.log('Stats API: Request method:', event.node.req.method)
  console.log('Stats API: Request URL:', event.node.req.url)
  console.log('Stats API: Request headers:', Object.fromEntries(Object.entries(event.node.req.headers).map(([k, v]) => [k, k.toLowerCase().includes('authorization') ? '[TOKEN PRESENT]' : v])))

  try {
    console.log('Stats API: Attempting authentication...')
    await requireAuth(event)
    console.log('Stats API: Authentication successful')

    // Test basic database connection first
    console.log('Stats API: Testing basic database connection...')
    try {
      const testCount = await prisma.item.count()
      console.log('Stats API: Basic database connection test successful, found', testCount, 'items')
    } catch (dbError) {
      console.error('Stats API: Basic database connection failed:', dbError)
      throw new Error(`Database connection failed: ${dbError instanceof Error ? dbError.message : String(dbError)}`)
    }

    // Get total counts
    console.log('Stats API: Fetching total counts...')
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
    console.log('Stats API: Total counts fetched successfully:', {
      totalItems,
      totalCategories,
      activeItems,
      totalTransactions,
      recentTransactions
    })

    // Stock status distribution - using raw SQL
    console.log('Stats API: Fetching stock status distribution with raw SQL...')
    let inStockItems = 0
    let lowStockItems = 0
    let outOfStockItems = 0

    try {
      console.log('Stats API: Executing stock status queries...')

      // In stock items (current stock > min stock)
      const inStockResult = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*) as count
        FROM items
        WHERE currentStock > minStock AND isActive = 1
      `
      inStockItems = Number(inStockResult[0]?.count || 0)

      // Low stock items (current stock <= min stock and current stock > 0)
      const lowStockResult = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*) as count
        FROM items
        WHERE currentStock <= minStock AND currentStock > 0 AND isActive = 1
      `
      lowStockItems = Number(lowStockResult[0]?.count || 0)

      // Out of stock items (current stock = 0)
      const outOfStockResult = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*) as count
        FROM items
        WHERE currentStock = 0 AND isActive = 1
      `
      outOfStockItems = Number(outOfStockResult[0]?.count || 0)

      console.log('Stats API: Stock status distribution:', {
        inStockItems,
        lowStockItems,
        outOfStockItems
      })
    } catch (sqlError) {
      console.error('Stats API: Stock status queries failed:', sqlError)
      console.error('Stats API: SQL Error details:', {
        message: sqlError instanceof Error ? sqlError.message : String(sqlError),
        stack: sqlError instanceof Error ? sqlError.stack : 'No stack',
        name: sqlError instanceof Error ? sqlError.name : 'Unknown error'
      })
      console.log('Stats API: Continuing with fallback values for stock status')
      // Don't throw error, use fallback values
      inStockItems = 0
      lowStockItems = 0
      outOfStockItems = 0
    }

    // Get total inventory value - sum of (currentStock * unitCost) for active items
    console.log('Stats API: Fetching total inventory value with raw SQL...')
    let totalInventoryValue = 0
    try {
      console.log('Stats API: Executing inventory value query...')
      console.log('Stats API: Raw SQL query:', `
        SELECT SUM(currentStock * unitCost) as totalValue
        FROM items
        WHERE isActive = 1
      `)

      const inventoryValueResult = await prisma.$queryRaw<{ totalValue: number }[]>`
        SELECT SUM(currentStock * unitCost) as totalValue
        FROM items
        WHERE isActive = 1
      `

      console.log('Stats API: Inventory value raw query result:', inventoryValueResult)
      console.log('Stats API: Inventory value result type:', typeof inventoryValueResult)
      console.log('Stats API: Inventory value result length:', inventoryValueResult?.length)
      console.log('Stats API: Inventory value result[0]:', inventoryValueResult?.[0])
      console.log('Stats API: Inventory value result[0].totalValue:', inventoryValueResult?.[0]?.totalValue)

      totalInventoryValue = Number(inventoryValueResult[0]?.totalValue || 0)
      console.log('Stats API: Total inventory value query successful, value:', totalInventoryValue)
    } catch (sqlError) {
      console.error('Stats API: Total inventory value query failed:', sqlError)
      console.error('Stats API: SQL Error details:', {
        message: sqlError instanceof Error ? sqlError.message : String(sqlError),
        stack: sqlError instanceof Error ? sqlError.stack : 'No stack',
        name: sqlError instanceof Error ? sqlError.name : 'Unknown error'
      })
      console.log('Stats API: Continuing with fallback value for inventory value')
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

    console.log('Stats API: All queries completed successfully')
    console.log('Stats API: Final stats data:', {
      totalItems,
      totalCategories,
      activeItems,
      inStockItems,
      lowStockItems,
      outOfStockItems,
      totalTransactions,
      recentTransactions,
      totalInventoryValue
    })

    console.log('Stats API: Category distribution count:', categoryDistribution.length)
    console.log('Stats API: Top items by value count:', topItemsByValue.length)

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
          totalValue: item.currentStock * item.unitCost,
          categoryName: item.category.name
        }))
      }
    }

    console.log('Stats API: Response prepared successfully')
    console.log('Stats API: Response success:', response.success)
    console.log('Stats API: Response message:', response.message)
    console.log('Stats API: Response data keys:', Object.keys(response.data))
    console.log('Stats API: Response overview keys:', Object.keys(response.data.overview))
    console.log('Stats API: Response data type:', typeof response.data)
    console.log('Stats API: Response data stringified:', JSON.stringify(response, null, 2))
    console.log('=== STATS API END (SUCCESS) ===')

    return response

  } catch (error) {
    console.error('=== STATS API ERROR ===')
    console.error('Stats API: Error occurred:', error)
    console.error('Stats API: Error type:', typeof error)
    console.error('Stats API: Error message:', error instanceof Error ? error.message : String(error))
    console.error('Stats API: Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    console.error('Stats API: Error is AppError:', error instanceof AppError)

    if (error instanceof AppError) {
      console.error('Stats API: AppError details:', {
        message: error.message,
        statusCode: error.statusCode,
        isOperational: error.isOperational
      })
      throw error
    }

    console.error('Stats API: Converting to AppError with status 500')
    throw new AppError('Failed to retrieve dashboard statistics', 500)
  }
})