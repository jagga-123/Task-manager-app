const tasks = [];

function getAllTasks() {
  return [...tasks];
}

function addTask(task) {
  tasks.unshift(task);
  return task;
}

function updateTask(id, updates) {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  tasks[index] = {
    ...tasks[index],
    ...updates,
  };

  return tasks[index];
}

function deleteTask(id) {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  const [deletedTask] = tasks.splice(index, 1);
  return deletedTask;
}

function clearTasks() {
  tasks.length = 0;
}

module.exports = {
  getAllTasks,
  addTask,
  updateTask,
  deleteTask,
  clearTasks,
};
