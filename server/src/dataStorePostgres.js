const { pool } = require('./database');
const bcrypt = require('bcryptjs');

class DataStore {
  // User methods
  static async findUserByEmail(email) {
    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  static async findUserById(id) {
    try {
      const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw error;
    }
  }

  static async createUser(email, password, name, role = 'user') {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING *',
        [email, hashedPassword, name, role]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Task methods
  static async getAllTasks() {
    try {
      const result = await pool.query(`
        SELECT
          id::text as id,
          title,
          details,
          creator_id::text as creator,
          creator_name,
          completed,
          task_order as "order",
          created_at as "createdAt"
        FROM tasks
        ORDER BY task_order ASC, created_at ASC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error getting all tasks:', error);
      throw error;
    }
  }

  static async getTaskById(id) {
    try {
      const result = await pool.query(`
        SELECT
          id::text as id,
          title,
          details,
          creator_id::text as creator,
          creator_name,
          completed,
          task_order as "order",
          created_at as "createdAt"
        FROM tasks
        WHERE id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error getting task by ID:', error);
      throw error;
    }
  }

  static async createTask(taskData) {
    try {
      const { title, details, creator, creatorName, completed = false, order } = taskData;

      // If no order is provided, get the next order number
      let taskOrder = order;
      if (!taskOrder) {
        const maxOrderResult = await pool.query('SELECT COALESCE(MAX(task_order), 0) + 1 as next_order FROM tasks');
        taskOrder = maxOrderResult.rows[0].next_order;
      }

      const result = await pool.query(`
        INSERT INTO tasks (title, details, creator_id, creator_name, completed, task_order)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id::text as id,
          title,
          details,
          creator_id::text as creator,
          creator_name,
          completed,
          task_order as "order",
          created_at as "createdAt"
      `, [title, details, creator, creatorName, completed, taskOrder]);

      return result.rows[0];
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  static async updateTask(id, updates) {
    try {
      const updateFields = [];
      const values = [];
      let paramCount = 1;

      // Build dynamic update query
      if (updates.title !== undefined) {
        updateFields.push(`title = $${paramCount}`);
        values.push(updates.title);
        paramCount++;
      }
      if (updates.details !== undefined) {
        updateFields.push(`details = $${paramCount}`);
        values.push(updates.details);
        paramCount++;
      }
      if (updates.completed !== undefined) {
        updateFields.push(`completed = $${paramCount}`);
        values.push(updates.completed);
        paramCount++;
      }
      if (updates.order !== undefined) {
        updateFields.push(`task_order = $${paramCount}`);
        values.push(updates.order);
        paramCount++;
      }

      // Add updated_at timestamp
      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

      // Add the ID for the WHERE clause
      values.push(id);

      const query = `
        UPDATE tasks
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING
          id::text as id,
          title,
          details,
          creator_id::text as creator,
          creator_name,
          completed,
          task_order as "order",
          created_at as "createdAt"
      `;

      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  static async deleteTask(id) {
    try {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }

  static async deleteCompletedTasks() {
    try {
      const result = await pool.query('DELETE FROM tasks WHERE completed = true RETURNING id');
      return result.rows.length;
    } catch (error) {
      console.error('Error deleting completed tasks:', error);
      throw error;
    }
  }

  static async reorderTasks(taskIds) {
    try {
      // Use a transaction to ensure all updates succeed or fail together
      const client = await pool.connect();

      try {
        await client.query('BEGIN');

        for (let i = 0; i < taskIds.length; i++) {
          await client.query(
            'UPDATE tasks SET task_order = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [i + 1, taskIds[i]]
          );
        }

        await client.query('COMMIT');
        return true;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Error reordering tasks:', error);
      throw error;
    }
  }

  // Utility methods
  static async getTasksByUser(userId) {
    try {
      const result = await pool.query(`
        SELECT
          id::text as id,
          title,
          details,
          creator_id::text as creator,
          creator_name,
          completed,
          task_order as "order",
          created_at as "createdAt"
        FROM tasks
        WHERE creator_id = $1
        ORDER BY task_order ASC, created_at ASC
      `, [userId]);
      return result.rows;
    } catch (error) {
      console.error('Error getting tasks by user:', error);
      throw error;
    }
  }

  static async getTaskStats() {
    try {
      const result = await pool.query(`
        SELECT
          COUNT(*) as total_tasks,
          COUNT(CASE WHEN completed = true THEN 1 END) as completed_tasks,
          COUNT(CASE WHEN completed = false THEN 1 END) as active_tasks
        FROM tasks
      `);
      return result.rows[0];
    } catch (error) {
      console.error('Error getting task stats:', error);
      throw error;
    }
  }
}

module.exports = { DataStore };
