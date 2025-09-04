const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initializeDatabase } = require('./database');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Initialize database and start server
const startServer = async () => {
  try {
    console.log('Initializing database...');
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log('Database connected and initialized');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    console.log('Starting server without database...');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (DATABASE ERROR)`);
    });
  }
};

startServer();
