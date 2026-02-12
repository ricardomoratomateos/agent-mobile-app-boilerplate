'use strict';

const Redis = require('ioredis');

let client = null;

function getRedis() {
  if (client) return client;

  const url = process.env.REDIS_URL;
  if (!url) throw new Error('REDIS_URL environment variable is not set');

  client = new Redis(url, {
    lazyConnect: false,
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => Math.min(times * 100, 3000)
  });

  client.on('connect', () => console.log('[Redis] Connected'));
  client.on('error', (err) => console.error('[Redis] Error:', err.message));

  return client;
}

async function cacheGet(key) {
  const redis = getRedis();
  const value = await redis.get(key);
  return value ? JSON.parse(value) : null;
}

async function cacheSet(key, value, ttlSeconds = 300) {
  const redis = getRedis();
  await redis.setex(key, ttlSeconds, JSON.stringify(value));
}

async function cacheDel(key) {
  const redis = getRedis();
  await redis.del(key);
}

module.exports = { getRedis, cacheGet, cacheSet, cacheDel };
