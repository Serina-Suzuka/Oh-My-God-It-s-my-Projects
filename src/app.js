const express = require('express');
const cors = require('cors');
const config = require('./config');
const { testConnection } = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', routes);

app.use(errorHandler);

async function start() {
  await testConnection();

  app.listen(config.port, () => {
    console.log(`🚀 服务器已启动: http://localhost:${config.port}`);
    console.log(`📡 环境: ${config.nodeEnv}`);
  });
}

start();

module.exports = app;
