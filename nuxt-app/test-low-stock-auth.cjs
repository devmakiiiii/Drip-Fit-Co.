const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');

const JWT_SECRET = 'your-secret-key';

async function testLowStockWithAuth() {
  try {
    // Use the real token from login
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWZ3bGRjbzAwMDAwaHFrOHBxd3l3azYwIiwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc1ODg5NTkxOSwiZXhwIjoxNzU4ODk2ODE5fQ.ScJfLAMtm0iiw44hDhWbg4lP3L7KEW0zBFgDu43iVzM';
    console.log('Using real token:', token.substring(0, 50) + '...');

    const response = await fetch('http://localhost:3000/api/reports/low-stock', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    console.log('\nLow Stock API Response:');
    console.log(JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('Error testing low stock API:', error.message);
  }
}

testLowStockWithAuth();