import React from 'react';
import { Task, User } from '../types';
import { Draggable } from 'react-beautiful-dnd';
import { taskService } from '../services/taskService';
import './TaskItem.css';

interface TaskItemProps {
  task: Task;
  index: number;
  user: User;
  onEdit: (task: Task) => void;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
  isDraggable?: boolean;
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  index,
  user,
  onEdit,
  onUpdate,
  onDelete,
  isDraggable = true,
}) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  };

  const handleToggleComplete = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    try {
      const updatedTask = await taskService.updateTask(task.id, {
        completed: !task.completed,
      });
      onUpdate(updatedTask);
    } catch (error) {
      console.error('Failed to toggle task completion:', error);
    }
  };

  const canEdit = user.role === 'admin' || Number(task.creator) === Number(user.id);
  const showCreator = user.role === 'admin' && task.creatorName;

  const taskContent = (provided?: any, snapshot?: any) => (
    <div
      ref={provided?.innerRef}
      {...(provided?.draggableProps || {})}
      className={`task-item ${task.completed ? 'completed' : ''} ${
        snapshot?.isDragging ? 'dragging' : ''
      }`}
    >
      <div className="task-content">
        <div className="task-header">
          <div className="task-title-row">
            <div
              {...(provided?.dragHandleProps || {})}
              className="drag-handle-area"
              style={{ cursor: 'grab', padding: '4px', marginRight: '8px' }}
            >
              ⋮⋮
            </div>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={handleToggleComplete}
              className="task-checkbox"
            />
            <h3 className="task-title">{task.title}</h3>
          </div>

          {canEdit && (
            <div className="task-actions">
              <button
                onClick={handleEdit}
                className="edit-button"
                title="Edit task"
              >
                ✏️
              </button>
              <button
                onClick={handleDelete}
                className="delete-button"
                title="Delete task"
              >
                🗑️
              </button>
            </div>
          )}
        </div>

        <p className="task-details">{task.details}</p>

        <div className="task-meta">
          {showCreator && (
            <span className="task-creator">Created by: {task.creatorName}</span>
          )}
          <span className="task-date">
            {new Date(task.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );

  if (isDraggable) {
    return (
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => taskContent(provided, snapshot)}
      </Draggable>
    );
  }

  return taskContent();
};

export default TaskItem;
