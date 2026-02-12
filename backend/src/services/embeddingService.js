'use strict';

const { OpenAIEmbeddings } = require('@langchain/openai');

let embeddings = null;

function getEmbeddingModel() {
  if (!embeddings) {
    embeddings = new OpenAIEmbeddings({
      model: 'text-embedding-3-small',
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return embeddings;
}

async function embedText(text) {
  const model = getEmbeddingModel();
  const vector = await model.embedQuery(text);
  return vector;
}

async function embedTexts(texts) {
  const model = getEmbeddingModel();
  const vectors = await model.embedDocuments(texts);
  return vectors;
}

module.exports = { embedText, embedTexts };
