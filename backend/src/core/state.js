'use strict';

const { Annotation, messagesStateReducer } = require('@langchain/langgraph');

const AgentState = Annotation.Root({
  // Input
  userId: Annotation({ reducer: (_, b) => b }),
  threadId: Annotation({ reducer: (_, b) => b }),
  userMessage: Annotation({ reducer: (_, b) => b }),
  imageBuffer: Annotation({ reducer: (_, b) => b }), // Buffer | null
  hasImage: Annotation({ reducer: (_, b) => b }),

  // Processed
  imageDataUrl: Annotation({ reducer: (_, b) => b }), // base64 data URL
  visionResult: Annotation({ reducer: (_, b) => b }), // JSON from GPT-4o vision

  // Memory
  chatHistory: Annotation({ reducer: (_, b) => b }), // last 10 messages
  similarItems: Annotation({ reducer: (_, b) => b }), // RAG results

  // Output
  agentResponse: Annotation({ reducer: (_, b) => b }),
  itemToSave: Annotation({ reducer: (_, b) => b }), // null | item data

  // LangChain messages (for checkpointing)
  messages: Annotation({ reducer: messagesStateReducer, default: () => [] })
});

module.exports = { AgentState };
