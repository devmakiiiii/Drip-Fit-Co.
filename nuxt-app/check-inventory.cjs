const { PrismaClient } = require('@prisma/client');

async function checkInventory() {
  const prisma = new PrismaClient();

  try {
    console.log('=== CHECKING INVENTORY DATA ===');

    // Get all active items
    const activeItems = await prisma.item.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        currentStock: true,
        sellingPrice: true,
        unitCost: true
      }
    });

    console.log('Active items count:', activeItems.length);
    console.log('Active items:');

    let totalValue = 0;
    activeItems.forEach(item => {
      const itemValue = item.currentStock * item.sellingPrice;
      totalValue += itemValue;
      console.log(`${item.name}: stock=${item.currentStock}, price=$${item.sellingPrice}, value=$${itemValue}`);
    });

    console.log('Total calculated inventory value:', totalValue);

    // Test the raw SQL query
    const inventoryValueResult = await prisma.$queryRaw`
      SELECT SUM("currentStock" * "sellingPrice") as totalValue
      FROM items
      WHERE "isActive" = true
    `;

    const sqlValue = Number(inventoryValueResult[0]?.totalValue || 0);
    console.log('SQL query result:', sqlValue);

    // Try without quotes
    const inventoryValueResult2 = await prisma.$queryRaw`
      SELECT SUM(currentStock * sellingPrice) as totalValue
      FROM items
      WHERE isActive = true
    `;

    const sqlValue2 = Number(inventoryValueResult2[0]?.totalValue || 0);
    console.log('SQL query result (no quotes):', sqlValue2);

    console.log('=== CHECKING INVENTORY DATA END ===');

  } catch (error) {
    console.error('Error checking inventory:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkInventory();