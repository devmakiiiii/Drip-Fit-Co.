const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedDatabase() {
  try {
    console.log('🌱 Seeding database...');

    // Hash the password
    const hashedPassword = await bcrypt.hash('password', 12);
    console.log('✅ Password hashed successfully');

    // Create default admin user
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'admin',
        isActive: true,
      },
    });

    console.log('✅ Admin user created:', adminUser.email);

    // Create some sample categories
    const categories = await Promise.all([
      prisma.category.upsert({
        where: { name: 'Men\'s Clothing' },
        update: {},
        create: {
          name: 'Men\'s Clothing',
          description: 'Clothing and apparel for men',
          isActive: true,
        },
      }),
      prisma.category.upsert({
        where: { name: 'Women\'s Clothing' },
        update: {},
        create: {
          name: 'Women\'s Clothing',
          description: 'Clothing and apparel for women',
          isActive: true,
        },
      }),
      prisma.category.upsert({
        where: { name: 'Children\'s Clothing' },
        update: {},
        create: {
          name: 'Children\'s Clothing',
          description: 'Clothing and apparel for children',
          isActive: true,
        },
      }),
    ]);

    console.log('✅ Sample categories created:', categories.length);

    // Verify the user was created
    const verifyUser = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    });

    if (verifyUser) {
      console.log('✅ Verification: Admin user exists in database');
      console.log('   Email:', verifyUser.email);
      console.log('   Role:', verifyUser.role);
      console.log('   Is Active:', verifyUser.isActive);
    }

    console.log('🎉 Database seeded successfully!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedDatabase();