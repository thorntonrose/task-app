const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testFrontendFunctionality() {
  try {
    console.log('🔐 Testing login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'admin123'
    });

    const token = loginResponse.data.token;
    console.log('✅ Login successful');

    const headers = { Authorization: `Bearer ${token}` };

    console.log('\n📋 Testing get tasks...');
    const tasksResponse = await axios.get(`${BASE_URL}/tasks`, { headers });
    console.log(`✅ Found ${tasksResponse.data.length} tasks`);

    if (tasksResponse.data.length > 0) {
      const activeTasks = tasksResponse.data.filter(task => !task.completed);
      console.log(`📝 Active tasks: ${activeTasks.length}`);

      if (activeTasks.length > 1) {
        console.log('\n🔄 Testing reorder tasks...');
        const taskIds = activeTasks.map(task => task.id);
        // Reverse the order
        const reorderedIds = taskIds.reverse();

        const reorderResponse = await axios.put(`${BASE_URL}/tasks/reorder`, {
          taskIds: reorderedIds
        }, { headers });
        console.log('✅ Reorder successful');
      } else {
        console.log('⏭️  Skipping reorder test (need at least 2 active tasks)');
      }

      console.log('\n🗑️  Testing delete task...');
      const testTask = await axios.post(`${BASE_URL}/tasks`, {
        title: 'Test Delete Task',
        details: 'This task will be deleted'
      }, { headers });

      const deleteResponse = await axios.delete(`${BASE_URL}/tasks/${testTask.data.id}`, { headers });
      console.log('✅ Delete successful');
    }

    console.log('\n🎉 All functionality tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response ? error.response.data : error.message);
  }
}

testFrontendFunctionality();
