require('dotenv').config();
const express = require('express');
const path = require('path'); // <-- เพิ่มบรรทัดที่ 1
const tasksRoutes = require('./routes/tasks.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public'))); // <-- เพิ่มบรรทัดที่ 2

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api/tasks', tasksRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'ไม่พบเส้นทางนี้' });
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Study Tracker API running at http://localhost:${PORT}`);
  });
}

module.exports = app;