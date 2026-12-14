const express = require('express');
const controller = require('../controllers/taskController');
const validate = require('../middleware/validate');
const { createTaskSchema, updateTaskSchema, listTasksQuerySchema } = require('../validation/taskSchemas');

const router = express.Router();
router.get('/reports/summary', controller.getSummary);
router.get('/', validate(listTasksQuerySchema, 'query'), controller.listTasks);
router.post('/', validate(createTaskSchema), controller.createTask);
router.get('/:id', controller.getTask);
router.patch('/:id', validate(updateTaskSchema), controller.updateTask);
router.delete('/:id', controller.deleteTask);

module.exports = router;
