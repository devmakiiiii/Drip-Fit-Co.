import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function testSearch(searchTerm, description) {
  console.log(`\n🔍 Testing search: "${searchTerm}" - ${description}`)

  try {
    // Build where clause same as API
    const where = {}

    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm } },
        { sku: { contains: searchTerm } },
        { description: { contains: searchTerm } }
      ]
    }

    // Always apply active filter
    where.isActive = true

    const items = await prisma.item.findMany({
      where,
      select: {
        id: true,
        name: true,
        sku: true,
        description: true,
        category: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    })

    console.log(`✅ Search successful - Found ${items.length} items:`)
    if (items.length > 0) {
      items.forEach(item => {
        console.log(`   - ${item.name} (${item.sku}) - Category: ${item.category?.name || 'No Category'}`)
      })
    } else {
      console.log('   No items found')
    }

  } catch (error) {
    console.error('❌ Search test error:', error.message)
  }
}

async function runSearchTests() {
  console.log('🧪 Testing Inventory Search Functionality (Database Level)')
  console.log('========================================================')

  // Test various search terms
  await testSearch('black', 'Search for "black" (should find Black Shoes and Black Sneakers)')
  await testSearch('sneakers', 'Search for "sneakers" (should find Black Sneakers)')
  await testSearch('t-shirt', 'Search for "t-shirt" (should find Brooklyn T-Shirt)')
  await testSearch('dress', 'Search for "dress" (should find Floral Summer Dress)')
  await testSearch('leather', 'Search for "leather" (should find Leather Handbag)')
  await testSearch('polo', 'Search for "polo" (should find Striped Polo Shirt)')
  await testSearch('jeans', 'Search for "jeans" (should find Embroidered Jeans)')
  await testSearch('handbag', 'Search for "handbag" (should find Leather Handbag)')
  await testSearch('floral', 'Search for "floral" (should find Floral Summer Dress)')
  await testSearch('embroidered', 'Search for "embroidered" (should find Embroidered Jeans)')
  await testSearch('nonexistent', 'Search for non-existent term (should find nothing)')
  await testSearch('', 'Empty search (should return all items)')

  console.log('\n🎉 Search testing completed!')
}

runSearchTests()
  .catch(console.error)
  .finally(() => prisma.$disconnect())