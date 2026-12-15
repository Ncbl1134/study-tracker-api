const tasksService = require('../services/tasks.service');

const ALLOWED_STATUSES = ['todo', 'in-progress', 'done'];

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function listTasks(req, res, next) {
  try {
    const { status, category } = req.query;
    const tasks = await tasksService.getAllTasks({ status, category });
    res.json({ total: tasks.length, data: tasks });
  } catch (err) {
    next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'id ต้องเป็นเลขจำนวนเต็มบวก' });
    }

    const task = await tasksService.getTaskById(id);
    if (!task) {
      return res.status(404).json({ error: 'ไม่พบรายการที่ต้องการ' });
    }

    res.json({ data: task });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, category, status } = req.body || {};
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'กรุณาระบุ title' });
    }
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `status ต้องเป็นหนึ่งใน: ${ALLOWED_STATUSES.join(', ')}`
      });
    }

    const created = await tasksService.createTask({ title, category, status });
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}

async function patchTask(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'id ต้องเป็นเลขจำนวนเต็มบวก' });
    }

    const { title, category, status } = req.body || {};
    if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
      return res.status(400).json({ error: 'title ต้องไม่เป็นค่าว่าง' });
    }
    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `status ต้องเป็นหนึ่งใน: ${ALLOWED_STATUSES.join(', ')}`
      });
    }

    const updated = await tasksService.updateTask(id, { title, category, status });
    if (!updated) {
      return res.status(404).json({ error: 'ไม่พบรายการที่ต้องการอัปเดต' });
    }

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

async function removeTask(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'id ต้องเป็นเลขจำนวนเต็มบวก' });
    }

    const deleted = await tasksService.deleteTask(id);
    if (!deleted) {
      return res.status(404).json({ error: 'ไม่พบรายการที่ต้องการลบ' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTasks,
  getTask,
  createTask,
  patchTask,
  removeTask
};