import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUser() {
  try {
    console.log('🔍 Checking user data in database...');

    const user = await prisma.user.findUnique({
      where: { email: 'admin@example.com' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    console.log('📋 User data from database:');
    console.log(JSON.stringify(user, null, 2));

    if (user) {
      console.log('✅ User exists with:');
      console.log(`   - Name: "${user.name}"`);
      console.log(`   - Role: "${user.role}"`);
      console.log(`   - Email: "${user.email}"`);
      console.log(`   - Active: ${user.isActive}`);
    } else {
      console.log('❌ User not found in database');
    }

  } catch (error) {
    console.error('❌ Error checking user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();