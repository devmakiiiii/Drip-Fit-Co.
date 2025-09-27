const fetch = require('node-fetch');

async function testLowStock() {
  try {
    const response = await fetch('http://localhost:3000/api/reports/low-stock', {
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    console.log('Low Stock API Response:');
    console.log(JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('Error testing low stock API:', error.message);
  }
}

testLowStock();