'use strict';

const { v4: uuidv4 } = require('uuid');
const { getQdrant, ensureCollection } = require('../config/qdrant');
const { embedText } = require('./embeddingService');
const { cacheGet, cacheSet } = require('../config/redis');
const { config } = require('../config/agentConfig');

const COLLECTION = config.collectionName;
const CACHE_TTL = 300; // 5 minutes

async function init() {
  await ensureCollection(COLLECTION);
}

async function indexItem(item) {
  const qdrant = getQdrant();

  const textToEmbed = `${item.name} ${JSON.stringify(item.metadata)}`;
  const vector = await embedText(textToEmbed);

  const pointId = uuidv4();

  await qdrant.upsert(COLLECTION, {
    points: [
      {
        id: pointId,
        vector,
        payload: {
          itemId: item._id.toString(),
          userId: item.userId.toString(),
          name: item.name,
          type: item.type,
          metadata: item.metadata
        }
      }
    ]
  });

  return { pointId, vector };
}

async function searchSimilar(userId, queryText, limit = 5) {
  const cacheKey = `qdrant:search:${userId}:${Buffer.from(queryText).toString('base64').slice(0, 40)}`;

  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const qdrant = getQdrant();
  const queryVector = await embedText(queryText);

  const results = await qdrant.search(COLLECTION, {
    vector: queryVector,
    limit,
    filter: {
      must: [{ key: 'userId', match: { value: userId } }]
    },
    with_payload: true
  });

  const items = results.map((r) => ({
    score: r.score,
    ...r.payload
  }));

  await cacheSet(cacheKey, items, CACHE_TTL);
  return items;
}

async function deleteItemVector(pointId) {
  const qdrant = getQdrant();
  await qdrant.delete(COLLECTION, { wait: true, points: [pointId] });
}

module.exports = { init, indexItem, searchSimilar, deleteItemVector };
