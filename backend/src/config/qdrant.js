'use strict';

const { QdrantClient } = require('@qdrant/js-client-rest');

let client = null;

function getQdrant() {
  if (client) return client;

  const url = process.env.QDRANT_URL;
  if (!url) throw new Error('QDRANT_URL environment variable is not set');

  client = new QdrantClient({ url });
  return client;
}

const VECTOR_SIZE = 1536; // text-embedding-3-small

async function ensureCollection(collectionName) {
  const qdrant = getQdrant();

  try {
    await qdrant.getCollection(collectionName);
    console.log(`[Qdrant] Collection "${collectionName}" already exists`);
  } catch {
    await qdrant.createCollection(collectionName, {
      vectors: {
        size: VECTOR_SIZE,
        distance: 'Cosine'
      }
    });
    console.log(`[Qdrant] Collection "${collectionName}" created`);
  }
}

module.exports = { getQdrant, ensureCollection, VECTOR_SIZE };
