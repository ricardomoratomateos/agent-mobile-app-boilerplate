'use strict';

/**
 * Agent configuration — define one entry per AGENT_MODE value.
 *
 * Each config requires:
 *   systemPrompt  — persona and behavior instructions for the LLM.
 *   visionPrompt  — instructions for GPT-4o when an image is attached.
 *                   Must ask the model to return a strict JSON object.
 *   itemSchema    — shape of the metadata object that gets persisted.
 *   collectionName — Qdrant collection (defaults to QDRANT_COLLECTION env var).
 *
 * Add as many modes as you need and set AGENT_MODE in .env.
 */
const configs = {
  // ── Mode A ────────────────────────────────────────────────────────────────
  modeA: {
    systemPrompt: `You are a helpful AI assistant. Describe your agent's persona,
expertise and tone here. Always reply in the user's language.`,

    visionPrompt: `Analyze this image and extract the relevant information as strict JSON.
Return ONLY the following JSON with no extra text:
{
  "name": "descriptive name",
  "field1": "value",
  "field2": 0,
  "confidence": "high|medium|low"
}
If you cannot identify a field with certainty, use null and set confidence to "low".`,

    itemSchema: {
      field1: String,
      field2: Number,
      confidence: String
    },

    collectionName: process.env.QDRANT_COLLECTION || 'agent_items'
  },

  // ── Mode B ────────────────────────────────────────────────────────────────
  modeB: {
    systemPrompt: `You are a helpful AI assistant. Describe your agent's persona,
expertise and tone here. Always reply in the user's language.`,

    visionPrompt: `Analyze this image and extract the relevant information as strict JSON.
Return ONLY the following JSON with no extra text:
{
  "name": "descriptive name",
  "category": "value",
  "attribute1": "value",
  "attribute2": "value",
  "confidence": "high|medium|low"
}
If you cannot identify a field with certainty, use null and set confidence to "low".`,

    itemSchema: {
      category: String,
      attribute1: String,
      attribute2: String,
      confidence: String
    },

    collectionName: process.env.QDRANT_COLLECTION || 'agent_items'
  }
};

const mode = process.env.AGENT_MODE;

if (!mode || !configs[mode]) {
  throw new Error(
    `AGENT_MODE "${mode}" is not configured. ` +
    `Add a matching entry to backend/src/config/agentConfig.js and set AGENT_MODE in .env.`
  );
}

module.exports = {
  mode,
  config: configs[mode],
  configs
};
