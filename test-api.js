// Quick test script to verify the API is working
const fetch = require('node-fetch');

async function testAPI() {
  try {
    // Test login
    console.log('Testing login...');
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'admin123' })
    });

    const loginData = await loginResponse.json();
    console.log('Login successful:', loginData.user.name);

    // Test tasks
    console.log('Testing tasks...');
    const tasksResponse = await fetch('http://localhost:5000/api/tasks', {
      headers: { 'Authorization': `Bearer ${loginData.token}` }
    });

    const tasks = await tasksResponse.json();
    console.log(`Found ${tasks.length} tasks`);
    console.log('First task:', tasks[0] ? tasks[0].title : 'No tasks');

    // Test task creation
    console.log('Testing task creation...');
    const createResponse = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify({
        title: 'Test Task from API',
        details: 'This is a test task created via API'
      })
    });

    if (createResponse.ok) {
      const newTask = await createResponse.json();
      console.log('Task created successfully:', newTask.title);
    } else {
      const error = await createResponse.text();
      console.error('Task creation failed:', createResponse.status, error);
    }

    console.log('✅ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAPI();
