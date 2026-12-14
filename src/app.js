const express = require('express');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');
const taskRoutes = require('./routes/taskRoutes');
const requestLogger = require('./middleware/requestLogger');
const openapi = require('./docs/openapi');

const app = express();

app.use(express.json());
app.use(requestLogger);
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  res.json({
    message: 'TaskFlow Görev ve Proje Yönetim API’sine hoş geldiniz.',
    endpoints: {
      health: 'GET /health',
      tasks: '/api/tasks',
    },
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.get('/openapi.json', (req, res) => res.json(openapi));
app.use('/api/tasks', taskRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'İstenen uç nokta bulunamadı.' });
});

app.use((err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ${err.stack || err}`);
  res.status(err.status || 500).json({
    error: err.status ? err.message : 'Sunucuda beklenmeyen bir hata oluştu.',
  });
});

module.exports = app;
