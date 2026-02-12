'use strict';

const { StateGraph, START, END } = require('@langchain/langgraph');
const { AgentState } = require('./state');
const { receptionNode } = require('./nodes/receptionNode');
const { visionNode } = require('./nodes/visionNode');
const { memoryNode } = require('./nodes/memoryNode');
const { reasoningNode } = require('./nodes/reasoningNode');
const { persistenceNode } = require('./nodes/persistenceNode');
const { getCheckpointer } = require('../services/mongoCheckpointer');

function routeAfterReception(state) {
  return state.hasImage ? 'vision' : 'memory';
}

let compiledGraph = null;

function buildGraph() {
  if (compiledGraph) return compiledGraph;

  const graph = new StateGraph(AgentState)
    .addNode('reception', receptionNode)
    .addNode('vision', visionNode)
    .addNode('memory', memoryNode)
    .addNode('reasoning', reasoningNode)
    .addNode('persistence', persistenceNode)

    .addEdge(START, 'reception')
    .addConditionalEdges('reception', routeAfterReception, {
      vision: 'vision',
      memory: 'memory'
    })
    .addEdge('vision', 'memory')
    .addEdge('memory', 'reasoning')
    .addEdge('reasoning', 'persistence')
    .addEdge('persistence', END);

  compiledGraph = graph.compile({ checkpointer: getCheckpointer() });
  return compiledGraph;
}

async function runAgent({ userId, userMessage, imageBuffer = null }) {
  const app = buildGraph();

  const threadId = userId.toString();

  const input = {
    userId,
    threadId,
    userMessage,
    imageBuffer,
    hasImage: !!(imageBuffer && imageBuffer.length > 0)
  };

  const config = { configurable: { thread_id: threadId } };

  const finalState = await app.invoke(input, config);

  return {
    response: finalState.agentResponse,
    itemSaved: !!finalState.itemToSave
  };
}

module.exports = { buildGraph, runAgent };
