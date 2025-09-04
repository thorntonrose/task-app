const axios = require('axios');

async function testRegularUserDelete() {
  try {
    // Login as regular user
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'user@example.com',
      password: 'user123'
    });

    const token = loginRes.data.token;
    const userId = loginRes.data.user.id;
    console.log('Regular user logged in, ID:', userId, 'Type:', typeof userId);

    // Create a task
    const taskRes = await axios.post('http://localhost:5000/api/tasks', {
      title: 'Regular User Test Task',
      details: 'Test deletion'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const task = taskRes.data;
    console.log('Task created, creator:', task.creator, 'Type:', typeof task.creator);
    console.log('Comparison result:', String(task.creator) === String(userId));

    // Try to delete
    const deleteRes = await axios.delete(`http://localhost:5000/api/tasks/${task.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('Delete successful:', deleteRes.data);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

testRegularUserDelete();
