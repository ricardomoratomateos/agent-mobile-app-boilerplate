'use strict';

const { runAgent } = require('../../core/graph');

async function chat(req, res, next) {
  try {
    const userId = req.userId;
    const message = req.body.message;
    const imageBuffer = req.file ? req.file.buffer : null;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'message is required' });
    }

    const result = await runAgent({ userId, userMessage: message.trim(), imageBuffer });

    return res.json({
      response: result.response,
      itemSaved: result.itemSaved
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { chat };
