const fetch = require('node-fetch');

async function loginTest() {
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password'
      })
    });

    const data = await response.json();
    console.log('Login Response:');
    console.log(JSON.stringify(data, null, 2));

    if (data.success && data.data.accessToken) {
      console.log('\nAccess Token:', data.data.accessToken);
    }

  } catch (error) {
    console.error('Error during login:', error.message);
  }
}

loginTest();