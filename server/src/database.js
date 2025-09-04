const { Pool } = require('pg');
require('dotenv').config();

// Database connection configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'taskmanager',
  user: process.env.DB_USER || 'taskuser',
  password: process.env.DB_PASSWORD || 'taskpassword',
  // Alternative: use DATABASE_URL if provided
  // connectionString: process.env.DATABASE_URL,
});

// Test database connection
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('PostgreSQL connection error:', err);
});

// Database initialization
const initializeDatabase = async () => {
  try {
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create tasks table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        details TEXT NOT NULL,
        creator_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        creator_name VARCHAR(255) NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        task_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_creator_id ON tasks(creator_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
      CREATE INDEX IF NOT EXISTS idx_tasks_order ON tasks(task_order);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `);

    // Insert default users if they don't exist
    const bcrypt = require('bcryptjs');

    const adminExists = await pool.query('SELECT id FROM users WHERE email = $1', ['admin@example.com']);
    if (adminExists.rows.length === 0) {
      const adminPassword = await bcrypt.hash('admin123', 10);
      await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)',
        ['admin@example.com', adminPassword, 'Admin User', 'admin']
      );
    }

    const userExists = await pool.query('SELECT id FROM users WHERE email = $1', ['user@example.com']);
    if (userExists.rows.length === 0) {
      const userPassword = await bcrypt.hash('user123', 10);
      await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)',
        ['user@example.com', userPassword, 'Regular User', 'user']
      );
    }

    // Insert default tasks if they don't exist
    const tasksExist = await pool.query('SELECT id FROM tasks LIMIT 1');
    if (tasksExist.rows.length === 0) {
      const adminUser = await pool.query('SELECT id FROM users WHERE email = $1', ['admin@example.com']);
      const regularUser = await pool.query('SELECT id FROM users WHERE email = $1', ['user@example.com']);

      if (adminUser.rows.length > 0 && regularUser.rows.length > 0) {
        const adminId = adminUser.rows[0].id;
        const userId = regularUser.rows[0].id;

        await pool.query(`
          INSERT INTO tasks (title, details, creator_id, creator_name, completed, task_order) VALUES
          ($1, $2, $3, $4, $5, $6),
          ($7, $8, $9, $10, $11, $12),
          ($13, $14, $15, $16, $17, $18)
        `, [
          'Setup project structure', 'Create the basic folder structure and configuration files', adminId, 'Admin User', true, 1,
          'Implement authentication', 'Add user login and JWT token management', adminId, 'Admin User', false, 2,
          'Create task management UI', 'Build the React components for task creation and editing', userId, 'Regular User', false, 3
        ]);
      }
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

module.exports = {
  pool,
  initializeDatabase
};
