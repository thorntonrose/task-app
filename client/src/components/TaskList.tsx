import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, DropResult } from 'react-beautiful-dnd';
import { useAuth } from '../contexts/AuthContext';
import { Task } from '../types';
import { taskService } from '../services/taskService';
import TaskItem from './TaskItem';
import TaskForm from './TaskForm';
import './TaskList.css';

const TaskList: React.FC = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [showCompleted, setShowCompleted] = useState(false);

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const fetchedTasks = await taskService.getAllTasks();
      setTasks(fetchedTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSave = (savedTask: Task) => {
    if (editingTask) {
      // Update existing task
      setTasks(prev => prev.map(task =>
        task.id === savedTask.id ? savedTask : task
      ));
    } else {
      // Add new task
      setTasks(prev => [...prev, savedTask]);
    }
    setShowForm(false);
    setEditingTask(undefined);
  };

  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks(prev => prev.map(task =>
      task.id === updatedTask.id ? updatedTask : task
    ));
  };

  const handleTaskDelete = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task.id !== taskId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  const handleDeleteAllCompleted = async () => {
    if (!window.confirm('Are you sure you want to delete all completed tasks?')) {
      return;
    }

    try {
      await taskService.deleteAllCompleted();
      setTasks(prev => prev.filter(task => !task.completed));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete completed tasks');
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination } = result;

    // Don't reorder if dropped in the same position
    if (source.index === destination.index) return;

    const activeTasks = tasks.filter(task => !task.completed);
    const reorderedTasks = Array.from(activeTasks);
    const [reorderedItem] = reorderedTasks.splice(source.index, 1);
    reorderedTasks.splice(destination.index, 0, reorderedItem);

    // Update local state immediately for smooth UX
    const allTasks = [
      ...reorderedTasks,
      ...tasks.filter(task => task.completed)
    ];
    setTasks(allTasks);

    try {
      // Send reorder request to server
      const taskIds = reorderedTasks.map(task => task.id);
      await taskService.reorderTasks(taskIds);
    } catch (err) {
      // Revert on error
      setTasks(tasks);
      setError(err instanceof Error ? err.message : 'Failed to reorder tasks');
    }
  };

  const activeTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  return (
    <div className="task-list-container">
      <header className="header">
        <div className="header-content">
          <h1>Task Manager</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <span className="user-role">({user?.role})</span>
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="task-actions">
          <button
            onClick={() => setShowForm(true)}
            className="add-task-button"
          >
            + Add Task
          </button>

          {user?.role === 'admin' && completedTasks.length > 0 && (
            <button
              onClick={handleDeleteAllCompleted}
              className="delete-all-button"
            >
              Delete All Completed
            </button>
          )}
        </div>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError('')} className="close-error">×</button>
          </div>
        )}

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="tasks-section">
            <h2>Active Tasks ({activeTasks.length})</h2>
            <Droppable droppableId="active-tasks">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="task-list"
                >
                  {activeTasks.length === 0 ? (
                    <div className="empty-state">
                      No active tasks. Click "Add Task" to create one!
                    </div>
                  ) : (
                    activeTasks.map((task, index) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        index={index}
                        user={user!}
                        onEdit={(task) => {
                          setEditingTask(task);
                          setShowForm(true);
                        }}
                        onUpdate={handleTaskUpdate}
                        onDelete={handleTaskDelete}
                      />
                    ))
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </DragDropContext>

        {completedTasks.length > 0 && (
          <div className="completed-section">
            <button
              className="completed-toggle"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              <span>Completed Tasks ({completedTasks.length})</span>
              <span className={`toggle-icon ${showCompleted ? 'expanded' : ''}`}>
                ▼
              </span>
            </button>

            {showCompleted && (
              <div className="task-list">
                {completedTasks.map((task, index) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    index={index}
                    user={user!}
                    isDraggable={false}
                    onEdit={(task) => {
                      setEditingTask(task);
                      setShowForm(true);
                    }}
                    onUpdate={handleTaskUpdate}
                    onDelete={handleTaskDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {showForm && (
        <TaskForm
          task={editingTask}
          onSave={handleTaskSave}
          onCancel={() => {
            setShowForm(false);
            setEditingTask(undefined);
          }}
        />
      )}
    </div>
  );
};

export default TaskList;
