const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { DataStore } = require('../dataStorePostgres');
const { authenticateToken, requireAdmin } = require('../middleware');

const router = express.Router();

// Get all tasks
router.get('/', authenticateToken, async (req, res) => {
  try {
    const tasks = await DataStore.getAllTasks();
    const user = req.user;

    // Filter tasks based on user role
    let filteredTasks;
    if (user.role === 'admin') {
      // Admins can see all tasks with creator names
      filteredTasks = tasks;
    } else {
      // Regular users can only see their own tasks (without creator names)
      filteredTasks = tasks
        .filter(task => Number(task.creator) === Number(user.id))
        .map(task => ({ ...task, creatorName: '' }));
    }

    // Sort by order
    filteredTasks.sort((a, b) => a.order - b.order);

    res.json(filteredTasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new task
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, details } = req.body;
    const user = req.user;

    if (!title || !details) {
      return res.status(400).json({ error: 'Title and details are required' });
    }

    const newTask = await DataStore.createTask({
      title,
      details,
      creator: user.id,
      creatorName: user.name
    });

    // Return task with creator name only if user is admin
    const responseTask = user.role === 'admin'
      ? newTask
      : { ...newTask, creatorName: '' };

    res.status(201).json(responseTask);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update task
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, details, completed } = req.body;
    const user = req.user;

    const task = await DataStore.getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Users can only edit their own tasks, admins can edit any task
    if (user.role !== 'admin' && Number(task.creator) !== Number(user.id)) {
      return res.status(403).json({ error: 'Not authorized to edit this task' });
    }

    const updatedTask = await DataStore.updateTask(id, { title, details, completed });

    // Return task with creator name only if user is admin
    const responseTask = user.role === 'admin'
      ? updatedTask
      : { ...updatedTask, creatorName: '' };

    res.json(responseTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete task
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const task = await DataStore.getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Users can only delete their own tasks, admins can delete any task
    if (user.role !== 'admin' && Number(task.creator) !== Number(user.id)) {
      return res.status(403).json({ error: 'Not authorized to delete this task' });
    }

    await DataStore.deleteTask(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete all completed tasks (Admin only)
router.delete('/completed/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await DataStore.deleteCompletedTasks();

    res.json({ message: 'All completed tasks deleted successfully' });
  } catch (error) {
    console.error('Delete completed tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reorder tasks
router.put('/reorder/all', authenticateToken, async (req, res) => {
  try {
    const { taskIds } = req.body;

    if (!Array.isArray(taskIds)) {
      return res.status(400).json({ error: 'Task IDs array is required' });
    }

    await DataStore.reorderTasks(taskIds);
    res.json({ message: 'Tasks reordered successfully' });
  } catch (error) {
    console.error('Reorder tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
