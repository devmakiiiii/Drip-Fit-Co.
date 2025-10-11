import jwt from 'jsonwebtoken';
import fetch from 'node-fetch';

const JWT_SECRET = 'your-secret-key';

async function testSearch(searchTerm, description) {
  try {
    console.log(`\n🔍 Testing search: "${searchTerm}" - ${description}`);

    // Get auth token
    const token = jwt.sign(
      {
        userId: 'test-user-id',
        email: 'admin@example.com',
        role: 'admin'
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    const response = await fetch(`http://localhost:3001/api/items?search=${encodeURIComponent(searchTerm)}&limit=10`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok) {
      console.log(`❌ Search failed: ${response.status} ${response.statusText}`);
      console.log('Error:', data);
      return;
    }

    console.log(`✅ Search successful - Found ${data.data?.items?.length || 0} items:`);
    if (data.data?.items?.length > 0) {
      data.data.items.forEach(item => {
        console.log(`   - ${item.name} (${item.sku})`);
      });
    } else {
      console.log('   No items found');
    }

  } catch (error) {
    console.error('❌ Search test error:', error.message);
  }
}

async function runSearchTests() {
  console.log('🧪 Testing Inventory Search Functionality');
  console.log('==========================================');

  // Test various search terms
  await testSearch('black', 'Search for "black" (should find Black Shoes and Black Sneakers)');
  await testSearch('sneakers', 'Search for "sneakers" (should find Black Sneakers)');
  await testSearch('t-shirt', 'Search for "t-shirt" (should find Brooklyn T-Shirt)');
  await testSearch('dress', 'Search for "dress" (should find Floral Summer Dress)');
  await testSearch('leather', 'Search for "leather" (should find Leather Handbag)');
  await testSearch('polo', 'Search for "polo" (should find Striped Polo Shirt)');
  await testSearch('jeans', 'Search for "jeans" (should find Embroidered Jeans)');
  await testSearch('handbag', 'Search for "handbag" (should find Leather Handbag)');
  await testSearch('floral', 'Search for "floral" (should find Floral Summer Dress)');
  await testSearch('embroidered', 'Search for "embroidered" (should find Embroidered Jeans)');
  await testSearch('nonexistent', 'Search for non-existent term (should find nothing)');
  await testSearch('', 'Empty search (should return all items)');

  console.log('\n🎉 Search testing completed!');
}

runSearchTests();