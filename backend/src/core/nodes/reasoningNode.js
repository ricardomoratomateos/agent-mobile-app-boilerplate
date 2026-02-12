'use strict';

const OpenAI = require('openai');
const { config, mode } = require('../../config/agentConfig');

let openaiClient = null;

function getOpenAI() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

function buildContextBlock(state) {
  const { similarItems, visionResult } = state;
  const parts = [];

  if (visionResult && !visionResult.raw) {
    parts.push(`## Análisis de imagen\n${JSON.stringify(visionResult, null, 2)}`);
  }

  if (similarItems && similarItems.length > 0) {
    const itemSummary = similarItems
      .map((i) => `- ${i.name} (score: ${i.score.toFixed(2)})`)
      .join('\n');
    parts.push(`## Historial relevante\n${itemSummary}`);
  }

  return parts.join('\n\n');
}

/**
 * Reasoning node — assembles full context and calls GPT-4o for the agent response.
 * Decides whether to save a new item based on the conversation.
 */
async function reasoningNode(state) {
  const { userMessage, chatHistory, visionResult } = state;
  const openai = getOpenAI();

  const contextBlock = buildContextBlock(state);

  const systemMessage = [
    config.systemPrompt,
    '',
    'Cuando detectes que el usuario quiere registrar un elemento (comida, prenda, etc.) incluye al final de tu respuesta un bloque JSON con este formato exacto:',
    '```save-item',
    JSON.stringify({ name: '<nombre>', metadata: '<objeto según schema>' }),
    '```',
    'Si NO hay nada que guardar, omite completamente ese bloque.',
    contextBlock ? `\n${contextBlock}` : ''
  ]
    .join('\n')
    .trim();

  const messages = [
    { role: 'system', content: systemMessage },
    ...chatHistory,
    { role: 'user', content: userMessage }
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 1024,
    messages
  });

  const rawResponse = response.choices[0]?.message?.content || '';

  // Parse optional save-item block
  let itemToSave = null;
  const saveMatch = rawResponse.match(/```save-item\n([\s\S]*?)```/);
  if (saveMatch) {
    try {
      const parsed = JSON.parse(saveMatch[1].trim());
      itemToSave = {
        type: mode,
        name: parsed.name,
        metadata: parsed.metadata || {}
      };
      // If vision produced structured data, merge it
      if (visionResult && !visionResult.raw) {
        itemToSave.metadata = { ...visionResult, ...itemToSave.metadata };
      }
    } catch {
      console.warn('[reasoningNode] Could not parse save-item block');
    }
  }

  // Clean response for user (remove the save-item block)
  const agentResponse = rawResponse.replace(/```save-item[\s\S]*?```/g, '').trim();

  return { agentResponse, itemToSave };
}

module.exports = { reasoningNode };
