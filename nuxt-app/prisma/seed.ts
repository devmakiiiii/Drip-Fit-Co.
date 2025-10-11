import pkg from '@prisma/client'
import { hashPassword } from '../server/utils/auth'

const { PrismaClient } = pkg as any
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create default admin user
  const hashedPassword = await hashPassword('password')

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
  })

  console.log('✅ Admin user created:', adminUser.email)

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
  ])

  console.log('✅ Sample categories created:', categories.length)

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })