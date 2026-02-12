'use strict';

require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./config/db');
const { getRedis } = require('./config/redis');
const { init: initQdrant } = require('./services/qdrantService');
const { buildGraph } = require('./core/graph');

const PORT = parseInt(process.env.PORT || '3000', 10);

async function bootstrap() {
  // Connect to MongoDB
  await connectDB();

  // Initialize Redis (lazy connection — just instantiate)
  getRedis();

  // Ensure Qdrant collection exists
  await initQdrant();

  // Pre-compile LangGraph
  buildGraph();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Listening on port ${PORT} — mode: ${process.env.AGENT_MODE || 'nutrition'}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
