const { randomUUID } = require('node:crypto');
const taskStore = require('../data/taskStore');
const { priorities, statuses } = require('../validation/taskSchemas');

const priorityRank = { low: 1, medium: 2, high: 3 };

function listTasks(req, res, next) {
  try {
    const query = req.validated.query;
    let tasks = taskStore.getAll();
    for (const field of ['status', 'priority', 'assignee', 'project']) {
      if (query[field]) tasks = tasks.filter((task) => (task[field] || '').toLocaleLowerCase('tr-TR') === query[field].toLocaleLowerCase('tr-TR'));
    }
    if (query.search) {
      const search = query.search.toLocaleLowerCase('tr-TR');
      tasks = tasks.filter((task) => [task.title, task.description, task.assignee, task.project].some((value) => value.toLocaleLowerCase('tr-TR').includes(search)));
    }
    tasks.sort((a, b) => {
      const left = query.sort === 'priority' ? priorityRank[a.priority] : a[query.sort] || '';
      const right = query.sort === 'priority' ? priorityRank[b.priority] : b[query.sort] || '';
      const comparison = typeof left === 'number' ? left - right : String(left).localeCompare(String(right));
      return query.order === 'asc' ? comparison : -comparison;
    });
    const total = tasks.length;
    const start = (query.page - 1) * query.limit;
    const data = tasks.slice(start, start + query.limit);
    const totalPages = Math.ceil(total / query.limit);
    res.json({ data, pagination: { page: query.page, limit: query.limit, total, totalPages, hasNextPage: query.page < totalPages, hasPreviousPage: query.page > 1 } });
  } catch (error) { next(error); }
}

function createTask(req, res, next) {
  try {
    const now = new Date().toISOString();
    const task = { id: randomUUID(), ...req.validated.body, status: 'pending', createdAt: now, updatedAt: now };
    taskStore.create(task);
    res.status(201).json({ data: task });
  } catch (error) { next(error); }
}

function getTask(req, res, next) {
  try {
    const task = taskStore.getById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Görev bulunamadı.' });
    res.json({ data: task });
  } catch (error) { next(error); }
}

function updateTask(req, res, next) {
  try {
    if (!taskStore.getById(req.params.id)) return res.status(404).json({ error: 'Görev bulunamadı.' });
    const updated = taskStore.update(req.params.id, { ...req.validated.body, updatedAt: new Date().toISOString() });
    res.json({ data: updated });
  } catch (error) { next(error); }
}

function deleteTask(req, res, next) {
  try {
    if (!taskStore.remove(req.params.id)) return res.status(404).json({ error: 'Görev bulunamadı.' });
    res.status(204).send();
  } catch (error) { next(error); }
}

function getSummary(req, res, next) {
  try {
    const tasks = taskStore.getAll();
    const byStatus = Object.fromEntries(statuses.map((status) => [status, 0]));
    const byPriority = Object.fromEntries(priorities.map((priority) => [priority, 0]));
    for (const task of tasks) {
      byStatus[task.status] = (byStatus[task.status] || 0) + 1;
      byPriority[task.priority] = (byPriority[task.priority] || 0) + 1;
    }
    res.json({ data: { total: tasks.length, byStatus, byPriority } });
  } catch (error) { next(error); }
}

module.exports = { listTasks, createTask, getTask, updateTask, deleteTask, getSummary };
