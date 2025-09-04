const fetch = require('node-fetch');

async function testRegularUserDelete() {
  try {
    // Login as regular user
    console.log('🔐 Testing regular user login...');
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'user@example.com',
        password: 'user123'
      })
    });

    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.status}`);
    }

    const loginData = await loginResponse.json();
    const token = loginData.token;
    const userId = loginData.user.id;

    console.log('✅ Regular user logged in successfully');
    console.log('   User ID:', userId, '(type:', typeof userId + ')');

    // Create a test task
    console.log('\n📝 Creating test task...');
    const createResponse = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Regular User Delete Test',
        details: 'This task should be deletable by the regular user'
      })
    });

    if (!createResponse.ok) {
      throw new Error(`Task creation failed: ${createResponse.status}`);
    }

    const taskData = await createResponse.json();
    console.log('✅ Task created successfully');
    console.log('   Task ID:', taskData.id);
    console.log('   Creator:', taskData.creator, '(type:', typeof taskData.creator + ')');
    console.log('   ID Match:', String(taskData.creator) === String(userId));

    // Try to delete the task
    console.log('\n🗑️  Attempting to delete task...');
    const deleteResponse = await fetch(`http://localhost:5000/api/tasks/${taskData.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('   Delete response status:', deleteResponse.status);

    if (deleteResponse.ok) {
      const deleteResult = await deleteResponse.json();
      console.log('✅ Task deleted successfully:', deleteResult.message);
    } else {
      const errorText = await deleteResponse.text();
      console.log('❌ Delete failed:', errorText);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testRegularUserDelete();
