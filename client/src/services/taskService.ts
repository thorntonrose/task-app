import { Task } from '../types';

const API_BASE = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

const handleAuthError = (response: Response) => {
  if (response.status === 401 || response.status === 403) {
    // Clear invalid token and reload page to force re-login
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  }
};

export const taskService = {
  async getAllTasks(): Promise<Task[]> {
    const response = await fetch(`${API_BASE}/api/tasks`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      handleAuthError(response);
      let errorMessage = 'Failed to fetch tasks';
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch (e) {
        errorMessage = `${errorMessage} (${response.status}: ${response.statusText})`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async createTask(title: string, details: string): Promise<Task> {
    const response = await fetch(`${API_BASE}/api/tasks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, details }),
    });

    if (!response.ok) {
      handleAuthError(response);
      let errorMessage = 'Failed to create task';
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = `${errorMessage} (${response.status}: ${response.statusText})`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async updateTask(id: string, updates: Partial<Pick<Task, 'title' | 'details' | 'completed'>>): Promise<Task> {
    const response = await fetch(`${API_BASE}/api/tasks/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error('Failed to update task');
    }

    return response.json();
  },

  async deleteTask(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/tasks/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      handleAuthError(response);
      throw new Error('Failed to delete task');
    }
  },

  async deleteAllCompleted(): Promise<void> {
    const response = await fetch(`${API_BASE}/api/tasks/completed/all`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete completed tasks');
    }
  },

  async reorderTasks(taskIds: string[]): Promise<void> {
    const response = await fetch(`${API_BASE}/api/tasks/reorder/all`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ taskIds }),
    });

    if (!response.ok) {
      throw new Error('Failed to reorder tasks');
    }
  },
};
