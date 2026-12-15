const fs = require('fs/promises');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../../data/tasks.json');

async function readTasks() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
      await fs.writeFile(DATA_PATH, '[]', 'utf-8');
      return [];
    }
    throw err;
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
}

async function getAllTasks({ status, category } = {}) {
  const tasks = await readTasks();
  return tasks.filter((t) => {
    const matchStatus = status ? t.status === status : true;
    const matchCategory = category
      ? t.category.toLowerCase() === category.toLowerCase()
      : true;
    return matchStatus && matchCategory;
  });
}

async function getTaskById(id) {
  const tasks = await readTasks();
  return tasks.find((t) => t.id === id) || null;
}

async function createTask({ title, category = 'General', status = 'todo' }) {
  const tasks = await readTasks();
  const nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
  const newTask = {
    id: nextId,
    title: title.trim(),
    category: String(category).trim() || 'General',
    status
  };
  tasks.push(newTask);
  await writeTasks(tasks);
  return newTask;
}

async function updateTask(id, updates) {
  const tasks = await readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  tasks[index] = {
    ...tasks[index],
    ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
    ...(updates.category !== undefined ? { category: String(updates.category).trim() } : {}),
    ...(updates.status !== undefined ? { status: updates.status } : {})
  };

  await writeTasks(tasks);
  return tasks[index];
}

async function deleteTask(id) {
  const tasks = await readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;

  tasks.splice(index, 1);
  await writeTasks(tasks);
  return true;
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};