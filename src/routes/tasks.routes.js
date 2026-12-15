const express = require('express');
const tasksController = require('../controllers/tasks.controller');

const router = express.Router();

router.get('/', tasksController.listTasks);
router.get('/:id', tasksController.getTask);
router.post('/', tasksController.createTask);
router.patch('/:id', tasksController.patchTask);
router.delete('/:id', tasksController.removeTask);

module.exports = router;