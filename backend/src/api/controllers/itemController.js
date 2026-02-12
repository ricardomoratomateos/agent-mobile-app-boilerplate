'use strict';

const Item = require('../../models/Item');
const { deleteItemVector } = require('../../services/qdrantService');

async function getItems(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [items, total] = await Promise.all([
      Item.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-embedding')
        .lean(),
      Item.countDocuments({ userId: req.userId })
    ]);

    return res.json({ items, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const { name, metadata } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const { mode } = require('../../config/agentConfig');

    const item = await Item.create({
      userId: req.userId,
      type: mode,
      name,
      metadata: metadata || {}
    });

    return res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const item = await Item.findOne({ _id: req.params.id, userId: req.userId });
    if (!item) return res.status(404).json({ error: 'Item not found' });

    if (req.body.name) item.name = req.body.name;
    if (req.body.metadata) item.metadata = { ...item.metadata, ...req.body.metadata };

    await item.save();
    return res.json(item);
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const item = await Item.findOne({ _id: req.params.id, userId: req.userId });
    if (!item) return res.status(404).json({ error: 'Item not found' });

    if (item.qdrantId) {
      try {
        await deleteItemVector(item.qdrantId);
      } catch (e) {
        console.warn('[deleteItem] Qdrant delete failed:', e.message);
      }
    }

    await item.deleteOne();
    return res.json({ message: 'Item deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getItems, createItem, updateItem, deleteItem };
