const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '../data');
const usersFile = path.join(dataDir, 'users.json');
const tasksFile = path.join(dataDir, 'tasks.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize default data
const defaultUsers = [
  {
    id: '1',
    email: 'admin@example.com',
    password: bcrypt.hashSync('admin123', 10),
    name: 'Admin User',
    role: 'admin'
  },
  {
    id: '2',
    email: 'user@example.com',
    password: bcrypt.hashSync('user123', 10),
    name: 'Regular User',
    role: 'user'
  }
];

const defaultTasks = [
  {
    id: '1',
    title: 'Setup project structure',
    details: 'Create the basic folder structure and configuration files',
    creator: '1',
    creatorName: 'Admin User',
    completed: true,
    createdAt: new Date().toISOString(),
    order: 1
  },
  {
    id: '2',
    title: 'Implement authentication',
    details: 'Add user login and JWT token management',
    creator: '1',
    creatorName: 'Admin User',
    completed: false,
    createdAt: new Date().toISOString(),
    order: 2
  },
  {
    id: '3',
    title: 'Create task management UI',
    details: 'Build the React components for task creation and editing',
    creator: '2',
    creatorName: 'Regular User',
    completed: false,
    createdAt: new Date().toISOString(),
    order: 3
  }
];

class DataStore {
  static initializeFile(filePath, defaultData) {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
    }
  }

  static getUsers() {
    this.initializeFile(usersFile, defaultUsers);
    const data = fs.readFileSync(usersFile, 'utf8');
    return JSON.parse(data);
  }

  static getTasks() {
    this.initializeFile(tasksFile, defaultTasks);
    const data = fs.readFileSync(tasksFile, 'utf8');
    return JSON.parse(data);
  }

  static saveTasks(tasks) {
    fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2));
  }

  static findUserByEmail(email) {
    const users = this.getUsers();
    return users.find(user => user.email === email);
  }

  static findUserById(id) {
    const users = this.getUsers();
    return users.find(user => user.id === id);
  }
}

module.exports = { DataStore };
