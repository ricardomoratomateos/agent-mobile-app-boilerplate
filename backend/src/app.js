'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./api/routes/authRoutes');
const chatRoutes = require('./api/routes/chatRoutes');
const itemRoutes = require('./api/routes/itemRoutes');
const { errorMiddleware } = require('./api/middleware/errorMiddleware');
const { mode } = require('./config/agentConfig');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', mode, timestamp: new Date().toISOString() });
});

// Routes
app.use('/auth', authRoutes);
app.use('/chat', chatRoutes);
app.use('/items', itemRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Error handler
app.use(errorMiddleware);

module.exports = app;
