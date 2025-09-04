// Script to clear localStorage and test fresh login
console.log('=== JWT Token Debug ===');

// Clear any existing tokens
localStorage.removeItem('token');
localStorage.removeItem('user');
console.log('Cleared localStorage');

// Test fresh login
async function testFreshLogin() {
  try {
    console.log('Testing fresh login...');

    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'admin123' })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Fresh login successful');
    console.log('Token received:', data.token.substring(0, 30) + '...');

    // Store the token
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    console.log('✅ Token stored in localStorage');

    // Test using the token
    console.log('Testing token usage...');
    const tasksResponse = await fetch('http://localhost:5000/api/tasks', {
      headers: { 'Authorization': `Bearer ${data.token}` }
    });

    if (tasksResponse.ok) {
      const tasks = await tasksResponse.json();
      console.log(`✅ Token works! Found ${tasks.length} tasks`);
    } else {
      const error = await tasksResponse.text();
      console.error('❌ Token failed:', tasksResponse.status, error);
    }

  } catch (error) {
    console.error('❌ Login failed:', error.message);
  }
}

testFreshLogin();
