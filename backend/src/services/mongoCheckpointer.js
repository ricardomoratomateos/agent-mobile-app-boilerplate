'use strict';

const { MongoDBSaver } = require('@langchain/langgraph-checkpoint-mongodb');
const { getClient } = require('../config/db');

let checkpointer = null;

function getCheckpointer() {
  if (checkpointer) return checkpointer;

  const client = getClient();
  checkpointer = new MongoDBSaver({
    client,
    dbName: process.env.MONGO_DB || 'agentdb'
  });

  return checkpointer;
}

module.exports = { getCheckpointer };
