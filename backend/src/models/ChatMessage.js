'use strict';

const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    threadId: {
      type: String,
      required: true,
      index: true
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    imageUrl: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

chatMessageSchema.index({ userId: 1, threadId: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
