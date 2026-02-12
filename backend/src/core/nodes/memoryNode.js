'use strict';

const ChatMessage = require('../../models/ChatMessage');
const { searchSimilar } = require('../../services/qdrantService');

/**
 * Memory node — loads last 10 messages from MongoDB and fetches
 * semantically similar items from Qdrant (with Redis cache).
 */
async function memoryNode(state) {
  const { userId, threadId, userMessage } = state;

  // Load recent chat history
  const recentMessages = await ChatMessage.find({ userId, threadId })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  const chatHistory = recentMessages.reverse().map((m) => ({
    role: m.role,
    content: m.content
  }));

  // Semantic search in Qdrant
  let similarItems = [];
  try {
    similarItems = await searchSimilar(userId.toString(), userMessage, 5);
  } catch (err) {
    console.warn('[memoryNode] Qdrant search failed:', err.message);
  }

  return { chatHistory, similarItems };
}

module.exports = { memoryNode };
