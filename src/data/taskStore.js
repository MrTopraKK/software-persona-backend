const fs = require('node:fs');
const path = require('node:path');

const dataFile = process.env.TASKS_DATA_FILE || path.join(__dirname, 'tasks.json');

function readTasks() { return JSON.parse(fs.readFileSync(dataFile, 'utf8')); }
function writeTasks(tasks) { fs.writeFileSync(dataFile, `${JSON.stringify(tasks, null, 2)}\n`); }
function getAll() { return readTasks(); }
function getById(id) { return readTasks().find((task) => task.id === id) || null; }
function create(task) { const tasks = readTasks(); tasks.push(task); writeTasks(tasks); return task; }
function update(id, changes) {
  const tasks = readTasks();
  const index = tasks.findIndex((task) => task.id === id);
  if (index < 0) return null;
  tasks[index] = { ...tasks[index], ...changes };
  writeTasks(tasks);
  return tasks[index];
}
function remove(id) {
  const tasks = readTasks();
  const remaining = tasks.filter((task) => task.id !== id);
  if (remaining.length === tasks.length) return false;
  writeTasks(remaining);
  return true;
}

module.exports = { getAll, getById, create, update, remove };
