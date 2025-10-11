import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function createSampleItems() {
  try {
    console.log('🛍️ Creating sample inventory items...')

    // Get existing categories
    const categories = await prisma.category.findMany()
    console.log('Found categories:', categories.map(c => c.name))

    if (categories.length === 0) {
      console.log('No categories found. Please run the seed script first.')
      return
    }

    // Sample items data - using existing categories
    const sampleItems = [
      {
        name: 'Black Sneakers',
        description: 'Comfortable black sneakers perfect for everyday wear',
        sku: 'SNEAK-BLK-001',
        categoryName: 'Sneaker',
        unit: 'pair',
        minStock: 5,
        maxStock: 50,
        currentStock: 25,
        unitCost: 45.00,
        sellingPrice: 89.99,
        imageUrl: '/images/products/black-sneakers.jpg'
      },
      {
        name: 'Floral Summer Dress',
        description: 'Light and breezy floral dress perfect for summer',
        sku: 'DRESS-FLR-001',
        categoryName: 'T-Shirt', // Using existing category
        unit: 'piece',
        minStock: 6,
        maxStock: 30,
        currentStock: 12,
        unitCost: 25.00,
        sellingPrice: 59.99,
        imageUrl: '/images/products/floral-summer-dress.jpg'
      },
      {
        name: 'Leather Handbag',
        description: 'Elegant leather handbag with multiple compartments',
        sku: 'HANDBAG-LTH-001',
        categoryName: 'Polo Shirt', // Using existing category
        unit: 'piece',
        minStock: 3,
        maxStock: 20,
        currentStock: 8,
        unitCost: 65.00,
        sellingPrice: 149.99,
        imageUrl: '/images/products/leather-handbag.jpg'
      }
    ]

    // Create items
    for (const itemData of sampleItems) {
      const category = categories.find(c => c.name === itemData.categoryName)
      if (!category) {
        console.log(`Category "${itemData.categoryName}" not found, skipping ${itemData.name}`)
        continue
      }

      const item = await prisma.item.create({
        data: {
          name: itemData.name,
          description: itemData.description,
          sku: itemData.sku,
          categoryId: category.id,
          unit: itemData.unit,
          minStock: itemData.minStock,
          maxStock: itemData.maxStock,
          currentStock: itemData.currentStock,
          unitCost: itemData.unitCost,
          sellingPrice: itemData.sellingPrice,
          isActive: true
        }
      })

      // Create image record
      await prisma.itemImage.create({
        data: {
          itemId: item.id,
          url: itemData.imageUrl,
          alt: itemData.name,
          isPrimary: true,
          sortOrder: 0
        }
      })

      console.log(`✅ Created item: ${item.name} (${item.sku})`)
    }

    // Verify items were created
    const totalItems = await prisma.item.count()
    console.log(`\n✅ Total items in database: ${totalItems}`)

    const allItems = await prisma.item.findMany({
      select: {
        name: true,
        sku: true,
        currentStock: true,
        category: {
          select: { name: true }
        }
      },
      orderBy: { name: 'asc' }
    })

    console.log('\n📋 All items:')
    allItems.forEach(item => {
      console.log(`   - ${item.name} (${item.sku}) - Stock: ${item.currentStock} - Category: ${item.category.name}`)
    })

    console.log('\n🎉 Sample items created successfully!')
    console.log('You can now test the search functionality.')

  } catch (error) {
    console.error('❌ Error creating sample items:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createSampleItems()