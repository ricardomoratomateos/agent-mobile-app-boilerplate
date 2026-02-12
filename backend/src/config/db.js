'use strict';

const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI environment variable is not set');

  await mongoose.connect(uri);
  isConnected = true;
  console.log('[MongoDB] Connected');

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('[MongoDB] Disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Error:', err.message);
  });
}

function getClient() {
  if (!isConnected) throw new Error('MongoDB not connected. Call connectDB() first.');
  return mongoose.connection.getClient();
}

module.exports = { connectDB, getClient };
