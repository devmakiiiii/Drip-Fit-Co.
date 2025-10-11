import 'dotenv/config'
import { generateUniqueSku } from './server/utils/sku.js'

async function testAutoSku() {
  try {
    console.log('🧪 Testing automatic SKU generation...')

    // Generate a unique SKU
    const sku = await generateUniqueSku()

    console.log('✅ SKU generated successfully!')
    console.log(`   SKU: ${sku}`)

    // Verify SKU format
    if (sku.startsWith('SKU-') && sku.length === 12) { // SKU- + 8 chars
      console.log('✅ SKU format is correct')
    } else {
      console.log('❌ SKU format is incorrect')
    }

    // Test uniqueness by generating another
    const sku2 = await generateUniqueSku()
    console.log(`   Second SKU: ${sku2}`)

    if (sku !== sku2) {
      console.log('✅ SKUs are unique')
    } else {
      console.log('❌ SKUs are not unique')
    }

  } catch (error) {
    console.error('❌ Error testing auto SKU:', error)
  }
}

testAutoSku()