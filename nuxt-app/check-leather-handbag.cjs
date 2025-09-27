const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkLeatherHandbag() {
  try {
    const items = await prisma.item.findMany({
      where: {
        name: {
          contains: 'leather'
        }
      },
      select: {
        id: true,
        name: true,
        currentStock: true,
        minStock: true,
        maxStock: true,
        isActive: true
      }
    });

    console.log('Leather handbag items found:');
    console.log(JSON.stringify(items, null, 2));

    // Also check all items to see what's in the database
    const allItems = await prisma.item.findMany({
      select: {
        id: true,
        name: true,
        currentStock: true,
        minStock: true,
        maxStock: true,
        isActive: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    console.log('\nAll items in database:');
    console.log(JSON.stringify(allItems, null, 2));

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLeatherHandbag();