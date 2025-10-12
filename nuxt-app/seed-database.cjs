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