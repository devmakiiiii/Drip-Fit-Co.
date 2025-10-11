import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

console.log('[DEBUG] Initializing Prisma client...')
console.log('[DEBUG] Current working directory:', process.cwd())
console.log('[DEBUG] Database URL:', process.env.DATABASE_URL || 'sqlite:./dev.db')

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: ['query', 'error', 'warn', 'info'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

console.log('[DEBUG] Prisma client initialized successfully')