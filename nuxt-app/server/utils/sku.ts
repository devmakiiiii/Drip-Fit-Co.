import { prisma } from './db'

/**
 * Generates a unique SKU for an item.
 * Creates a random 8-character alphanumeric string prefixed with 'SKU-'.
 * Ensures uniqueness by checking against existing items.
 */
export async function generateUniqueSku(): Promise<string> {
  let sku: string
  let attempts = 0
  const maxAttempts = 10

  do {
    // Generate random 8-character string (alphanumeric, uppercase)
    const randomPart = Math.random().toString(36).substring(2, 10).toUpperCase()
    sku = `SKU-${randomPart}`

    attempts++

    if (attempts > maxAttempts) {
      throw new Error('Unable to generate unique SKU after maximum attempts')
    }

    // Check if SKU already exists
    const existing = await prisma.item.findUnique({
      where: { sku }
    })

    if (!existing) {
      return sku
    }
  } while (true)
}