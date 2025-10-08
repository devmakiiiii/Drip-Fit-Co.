// Test script to verify dashboard percentage calculations
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function testDashboardPercentages() {
  console.log('🧪 Testing Dashboard Percentage Calculations')
  console.log('============================================')

  try {
    // Get current stats
    const [
      totalItems,
      totalCategories,
      activeItems,
      totalTransactions,
      recentTransactions
    ] = await Promise.all([
      prisma.item.count(),
      prisma.category.count(),
      prisma.item.count({ where: { isActive: true } }),
      prisma.inventoryTransaction.count(),
      prisma.inventoryTransaction.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        }
      })
    ])

    // Get low stock items
    const lowStockResult = await prisma.$queryRaw`
      SELECT COUNT(*) as count
      FROM items
      WHERE currentStock <= minStock AND isActive = 1
    `
    const lowStockItems = Number(lowStockResult[0]?.count || 0)

    // Get total inventory value
    const inventoryValueResult = await prisma.$queryRaw`
      SELECT SUM(currentStock * unitCost) as totalValue
      FROM items
      WHERE isActive = 1
    `
    const totalInventoryValue = Number(inventoryValueResult[0]?.totalValue || 0)

    console.log('📊 Current Stats:')
    console.log(`   Total Items: ${totalItems}`)
    console.log(`   Total Categories: ${totalCategories}`)
    console.log(`   Low Stock Items: ${lowStockItems}`)
    console.log(`   Total Inventory Value: $${totalInventoryValue}`)

    // Simulate the percentage calculation logic from the frontend
    const calculatePercentageChange = (current, previous) => {
      if (previous === 0) {
        return current > 0 ? '+100%' : '0%'
      }
      const change = ((current - previous) / previous) * 100
      const sign = change >= 0 ? '+' : ''
      return `${sign}${Math.round(change)}%`
    }

    // Load previous stats from localStorage simulation
    const fs = await import('fs')
    let previousStats = {
      totalItems: 0,
      lowStockItems: 0,
      totalCategories: 0,
      totalInventoryValue: 0
    }

    // Try to read previous stats file if it exists
    const prevStatsFile = './previous-stats-test.json'
    if (fs.existsSync(prevStatsFile)) {
      const prevData = fs.readFileSync(prevStatsFile, 'utf8')
      previousStats = JSON.parse(prevData)
      console.log('📋 Previous Stats (loaded from file):')
      console.log(`   Total Items: ${previousStats.totalItems}`)
      console.log(`   Total Categories: ${previousStats.totalCategories}`)
      console.log(`   Low Stock Items: ${previousStats.lowStockItems}`)
      console.log(`   Total Inventory Value: $${previousStats.totalInventoryValue}`)
    } else {
      console.log('📋 Previous Stats (first run):')
      console.log('   No previous data found - this will be the baseline')
    }

    // Calculate percentage changes
    const totalItemsChange = calculatePercentageChange(totalItems, previousStats.totalItems)
    const lowStockChange = calculatePercentageChange(lowStockItems, previousStats.lowStockItems)
    const categoriesChange = calculatePercentageChange(totalCategories, previousStats.totalCategories)
    const valueChange = calculatePercentageChange(totalInventoryValue, previousStats.totalInventoryValue)

    console.log('\n📈 Percentage Changes:')
    console.log(`   Total Items: ${totalItemsChange}`)
    console.log(`   Low Stock Items: ${lowStockChange}`)
    console.log(`   Categories: ${categoriesChange}`)
    console.log(`   Inventory Value: ${valueChange}`)

    // Save current stats for next test
    const currentStats = {
      totalItems,
      lowStockItems,
      totalCategories,
      totalInventoryValue
    }

    fs.writeFileSync(prevStatsFile, JSON.stringify(currentStats))
    console.log(`\n💾 Current stats saved to ${prevStatsFile} for next test`)

    console.log('\n✅ Dashboard percentage calculation test completed successfully!')

  } catch (error) {
    console.error('❌ Test failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the test
testDashboardPercentages()