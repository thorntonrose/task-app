const fetch = require('node-fetch');

async function testTaskFiltering() {
  try {
    console.log('🔍 Testing task filtering by user role...\n');

    // Test 1: Login as admin and get all tasks
    console.log('👨‍💼 Testing Admin User:');
    const adminLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      })
    });

    const adminData = await adminLogin.json();
    const adminToken = adminData.token;
    console.log('   ✅ Admin logged in successfully');

    const adminTasks = await fetch('http://localhost:5000/api/tasks', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const adminTaskList = await adminTasks.json();
    console.log(`   📋 Admin sees ${adminTaskList.length} tasks`);
    adminTaskList.forEach(task => {
      console.log(`      - "${task.title}" (created by: ${task.creatorName || 'Unknown'})`);
    });

    // Test 2: Login as regular user and get only their tasks
    console.log('\n👤 Testing Regular User:');
    const userLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'user@example.com',
        password: 'user123'
      })
    });

    const userData = await userLogin.json();
    const userToken = userData.token;
    const userId = userData.user.id;
    console.log(`   ✅ Regular user logged in successfully (ID: ${userId})`);

    const userTasks = await fetch('http://localhost:5000/api/tasks', {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const userTaskList = await userTasks.json();
    console.log(`   📋 Regular user sees ${userTaskList.length} tasks`);
    userTaskList.forEach(task => {
      console.log(`      - "${task.title}" (creator: ${task.creator}, creatorName: "${task.creatorName}")`);
    });

    // Test 3: Create a task as regular user and verify it appears
    console.log('\n📝 Creating new task as regular user...');
    const newTask = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        title: 'Regular User Task Test',
        details: 'This task should only be visible to the regular user and admin'
      })
    });

    const newTaskData = await newTask.json();
    console.log(`   ✅ Task created: "${newTaskData.title}" (ID: ${newTaskData.id})`);

    // Test 4: Verify admin can see the new task
    console.log('\n🔍 Verifying admin can see the new task...');
    const adminTasksAfter = await fetch('http://localhost:5000/api/tasks', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const adminTaskListAfter = await adminTasksAfter.json();
    const adminCanSeeNewTask = adminTaskListAfter.some(task => task.id === newTaskData.id);
    console.log(`   ${adminCanSeeNewTask ? '✅' : '❌'} Admin can see new task: ${adminCanSeeNewTask}`);

    // Test 5: Verify regular user can see their own new task
    console.log('\n🔍 Verifying regular user can see their own new task...');
    const userTasksAfter = await fetch('http://localhost:5000/api/tasks', {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const userTaskListAfter = await userTasksAfter.json();
    const userCanSeeOwnTask = userTaskListAfter.some(task => task.id === newTaskData.id);
    console.log(`   ${userCanSeeOwnTask ? '✅' : '❌'} Regular user can see own task: ${userCanSeeOwnTask}`);

    console.log('\n🎯 Test Summary:');
    console.log(`   - Admin sees ${adminTaskListAfter.length} total tasks`);
    console.log(`   - Regular user sees ${userTaskListAfter.length} own tasks`);
    console.log(`   - Task visibility filtering: ${userTaskListAfter.length < adminTaskListAfter.length ? '✅ Working' : '❌ Not working'}`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testTaskFiltering();
