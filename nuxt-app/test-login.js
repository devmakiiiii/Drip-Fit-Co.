import fetch from 'node-fetch';

async function testLogin() {
  try {
    console.log('🔐 Testing login API...');

    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password'
      })
    });

    const data = await response.json();

    console.log('📡 Response status:', response.status);
    console.log('📋 Response data:');
    console.log(JSON.stringify(data, null, 2));

    if (data.success && data.data) {
      console.log('✅ Login successful!');
      console.log('👤 User data returned:');
      console.log(`   - Name: "${data.data.name}"`);
      console.log(`   - Role: "${data.data.role}"`);
      console.log(`   - Email: "${data.data.email}"`);
      console.log(`   - Active: ${data.data.isActive}`);
    } else {
      console.log('❌ Login failed:', data.message);
    }

  } catch (error) {
    console.error('❌ Error testing login:', error);
  }
}

testLogin();