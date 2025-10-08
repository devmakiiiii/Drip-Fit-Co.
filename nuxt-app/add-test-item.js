// Script to add a test item for percentage calculation testing
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function addTestItem() {
  console.log('➕ Adding test item for percentage calculation testing...')

  try {
    // Create a test category first if it doesn't exist
    let category = await prisma.category.findFirst({
      where: { name: 'Test Category' }
    })

    if (!category) {
      category = await prisma.category.create({
        data: {
          name: 'Test Category',
          description: 'Category for testing percentage calculations',
          isActive: true
        }
      })
      console.log('✅ Created test category:', category.name)
    }

    // Add a test item
    const testItem = await prisma.item.create({
      data: {
        name: 'Test Item for Percentage Calc',
        description: 'This item was added to test percentage calculations',
        sku: 'TEST-PERC-' + Date.now(),
        categoryId: category.id,
        unit: 'piece',
        minStock: 5,
        maxStock: 100,
        currentStock: 25,
        unitCost: 15.00,
        sellingPrice: 25.00,
        isActive: true
      }
    })

    console.log('✅ Created test item:', testItem.name)
    console.log('   SKU:', testItem.sku)
    console.log('   Current Stock:', testItem.currentStock)
    console.log('   Value:', `$${(testItem.currentStock * testItem.unitCost).toFixed(2)}`)

  } catch (error) {
    console.error('❌ Failed to add test item:', error)
  } finally {
    await prisma.$disconnect()
  }
}

addTestItem()