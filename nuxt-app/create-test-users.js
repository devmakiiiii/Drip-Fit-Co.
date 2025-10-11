import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createTestUsers() {
  try {
    console.log('🌱 Creating test users...');

    // Hash the password
    const hashedPassword = await bcrypt.hash('password', 12);
    console.log('✅ Password hashed successfully');

    // Create admin user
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

    // Create manager user
    const managerUser = await prisma.user.upsert({
      where: { email: 'manager@example.com' },
      update: {},
      create: {
        email: 'manager@example.com',
        password: hashedPassword,
        name: 'Manager User',
        role: 'manager',
        isActive: true,
      },
    });

    console.log('✅ Manager user created:', managerUser.email);

    // Create regular user
    const regularUser = await prisma.user.upsert({
      where: { email: 'user@example.com' },
      update: {},
      create: {
        email: 'user@example.com',
        password: hashedPassword,
        name: 'Regular User',
        role: 'user',
        isActive: true,
      },
    });

    console.log('✅ Regular user created:', regularUser.email);

    // Verify users were created
    const users = await prisma.user.findMany({
      where: {
        email: {
          in: ['manager@example.com', 'user@example.com', 'admin@example.com']
        }
      },
      select: {
        email: true,
        role: true,
        isActive: true,
        name: true
      }
    });

    console.log('✅ All users in database:');
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.role}) - ${user.isActive ? 'Active' : 'Inactive'}`);
    });

    console.log('🎉 Test users created successfully!');

  } catch (error) {
    console.error('❌ Error creating test users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUsers();