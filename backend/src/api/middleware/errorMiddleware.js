'use strict';

function errorMiddleware(err, req, res, next) {
  console.error('[Error]', err.message);

  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = { errorMiddleware };
