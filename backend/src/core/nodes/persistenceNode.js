'use strict';

const Item = require('../../models/Item');
const ChatMessage = require('../../models/ChatMessage');
const { indexItem } = require('../../services/qdrantService');

/**
 * Persistence node — saves the conversation messages to MongoDB and,
 * if an item was identified, persists it and indexes it in Qdrant.
 */
async function persistenceNode(state) {
  const { userId, threadId, userMessage, agentResponse, itemToSave, imageDataUrl } = state;

  // Extract a short imageUrl reference (we store only that an image was present)
  const imageFlag = imageDataUrl ? 'image_attached' : null;

  // Save user message
  await ChatMessage.create({
    userId,
    threadId,
    role: 'user',
    content: userMessage,
    imageUrl: imageFlag
  });

  // Save assistant message
  await ChatMessage.create({
    userId,
    threadId,
    role: 'assistant',
    content: agentResponse
  });

  // Persist item if identified
  if (itemToSave) {
    const item = await Item.create({
      userId,
      type: itemToSave.type,
      name: itemToSave.name,
      metadata: itemToSave.metadata,
      imageUrl: imageFlag
    });

    try {
      const { pointId, vector } = await indexItem(item);
      item.qdrantId = pointId;
      item.embedding = vector;
      await item.save();
    } catch (err) {
      console.warn('[persistenceNode] Failed to index item in Qdrant:', err.message);
    }
  }

  return {};
}

module.exports = { persistenceNode };
