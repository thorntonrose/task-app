import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { DataStore } from '../dataStore';
import { authenticateToken, requireAdmin } from '../middleware';
import { AuthRequest, Task } from '../types';

const router = express.Router();

// Get all tasks
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const tasks = DataStore.getTasks();
    const user = req.user!;

    // If user is not admin, hide creator names
    const filteredTasks = user.role === 'admin'
      ? tasks
      : tasks.map(task => ({ ...task, creatorName: '' }));

    // Sort by order
    filteredTasks.sort((a, b) => a.order - b.order);

    res.json(filteredTasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new task
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { title, details } = req.body;
    const user = req.user!;

    if (!title || !details) {
      return res.status(400).json({ error: 'Title and details are required' });
    }

    const tasks = DataStore.getTasks();
    const maxOrder = tasks.length > 0 ? Math.max(...tasks.map(t => t.order)) : 0;

    const newTask: Task = {
      id: uuidv4(),
      title,
      details,
      creator: user.id,
      creatorName: user.name,
      completed: false,
      createdAt: new Date().toISOString(),
      order: maxOrder + 1
    };

    tasks.push(newTask);
    DataStore.saveTasks(tasks);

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
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { title, details, completed } = req.body;
    const user = req.user!;

    const tasks = DataStore.getTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = tasks[taskIndex];

    // Users can only edit their own tasks, admins can edit any task
    if (user.role !== 'admin' && task.creator !== user.id) {
      return res.status(403).json({ error: 'Not authorized to edit this task' });
    }

    // Update task fields
    if (title !== undefined) task.title = title;
    if (details !== undefined) task.details = details;
    if (completed !== undefined) task.completed = completed;

    DataStore.saveTasks(tasks);

    // Return task with creator name only if user is admin
    const responseTask = user.role === 'admin'
      ? task
      : { ...task, creatorName: '' };

    res.json(responseTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete task
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    const tasks = DataStore.getTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = tasks[taskIndex];

    // Users can only delete their own tasks, admins can delete any task
    if (user.role !== 'admin' && task.creator !== user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this task' });
    }

    tasks.splice(taskIndex, 1);
    DataStore.saveTasks(tasks);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete all completed tasks (Admin only)
router.delete('/completed/all', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
  try {
    const tasks = DataStore.getTasks();
    const activeTasks = tasks.filter(task => !task.completed);

    DataStore.saveTasks(activeTasks);

    res.json({ message: 'All completed tasks deleted successfully' });
  } catch (error) {
    console.error('Delete completed tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reorder tasks
router.put('/reorder/all', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { taskIds } = req.body;

    if (!Array.isArray(taskIds)) {
      return res.status(400).json({ error: 'Task IDs array is required' });
    }

    const tasks = DataStore.getTasks();

    // Update order based on new positions
    taskIds.forEach((taskId, index) => {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        task.order = index + 1;
      }
    });

    DataStore.saveTasks(tasks);
    res.json({ message: 'Tasks reordered successfully' });
  } catch (error) {
    console.error('Reorder tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
