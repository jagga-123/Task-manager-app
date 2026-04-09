const { randomUUID } = require('crypto');

const AppError = require('../utils/AppError');
const taskStore = require('../store/taskStore');

function getAllTasks(req, res) {
  res.json({
    success: true,
    data: taskStore.getAllTasks(),
  });
}

function createTask(req, res, next) {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';

    if (!title) {
      throw new AppError(400, 'Task title is required.');
    }

    const task = {
      id: randomUUID(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    taskStore.addTask(task);

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    const updates = {};
    const hasTitle = Object.prototype.hasOwnProperty.call(req.body, 'title');
    const hasCompleted = Object.prototype.hasOwnProperty.call(req.body, 'completed');

    if (!hasTitle && !hasCompleted) {
      throw new AppError(400, 'Provide a title or completed status to update the task.');
    }

    if (hasTitle) {
      const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';

      if (!title) {
        throw new AppError(400, 'Task title cannot be empty.');
      }

      updates.title = title;
    }

    if (hasCompleted) {
      if (typeof req.body.completed !== 'boolean') {
        throw new AppError(400, 'Completed must be a boolean value.');
      }

      updates.completed = req.body.completed;
    }

    const updatedTask = taskStore.updateTask(id, updates);

    if (!updatedTask) {
      throw new AppError(404, 'Task not found.');
    }

    res.json({
      success: true,
      message: 'Task updated successfully.',
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
}

function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    const deletedTask = taskStore.deleteTask(id);

    if (!deletedTask) {
      throw new AppError(404, 'Task not found.');
    }

    res.json({
      success: true,
      message: 'Task deleted successfully.',
      data: deletedTask,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
};

