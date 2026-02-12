'use strict';

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      required: true // 'nutrition' | 'fashion'
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    embedding: {
      type: [Number],
      default: []
    },
    imageUrl: {
      type: String,
      default: null
    },
    qdrantId: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

itemSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Item', itemSchema);
