const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const taskRoutes = require('./routes/taskRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const backendNodeModules = path.resolve(__dirname, '../node_modules');
const frontendNodeModules = path.resolve(__dirname, '../../frontend/node_modules');
const nodeModulesDir = fs.existsSync(backendNodeModules) ? backendNodeModules : frontendNodeModules;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Task Manager API is running.' });
});

app.use('/tasks', taskRoutes);
app.use('/node_modules', express.static(nodeModulesDir));
app.use(express.static(path.resolve(__dirname, '../../frontend')));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
