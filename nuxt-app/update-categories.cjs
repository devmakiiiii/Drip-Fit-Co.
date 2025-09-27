const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateCategories() {
  try {
    console.log('🔄 Updating existing categories...');

    // Update Electronics to Men's Clothing
    const electronicsUpdate = await prisma.category.updateMany({
      where: { name: 'Electronics' },
      data: {
        name: 'Men\'s Clothing',
        description: 'Clothing and apparel for men'
      }
    });

    // Update Clothing to Women's Clothing
    const clothingUpdate = await prisma.category.updateMany({
      where: { name: 'Clothing' },
      data: {
        name: 'Women\'s Clothing',
        description: 'Clothing and apparel for women'
      }
    });

    // Update Home & Garden to Children's Clothing
    const homeGardenUpdate = await prisma.category.updateMany({
      where: { name: 'Home & Garden' },
      data: {
        name: 'Children\'s Clothing',
        description: 'Clothing and apparel for children'
      }
    });

    console.log('✅ Category updates completed:');
    console.log(`   - Electronics → Men's Clothing: ${electronicsUpdate.count} updated`);
    console.log(`   - Clothing → Women's Clothing: ${clothingUpdate.count} updated`);
    console.log(`   - Home & Garden → Children's Clothing: ${homeGardenUpdate.count} updated`);

    // Verify the changes
    const updatedCategories = await prisma.category.findMany({
      orderBy: { name: 'asc' }
    });

    console.log('\n📋 Current categories in database:');
    updatedCategories.forEach(cat => {
      console.log(`   - ${cat.name}: ${cat.description}`);
    });

    console.log('\n🎉 Categories updated successfully!');

  } catch (error) {
    console.error('❌ Error updating categories:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateCategories();