'use strict';

const OpenAI = require('openai');
const { config } = require('../../config/agentConfig');

let openaiClient = null;

function getOpenAI() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

/**
 * Vision node — uses GPT-4o to extract structured JSON from an image.
 * Only called when state.hasImage === true.
 */
async function visionNode(state) {
  const { imageDataUrl } = state;

  if (!imageDataUrl) {
    return { visionResult: null };
  }

  const openai = getOpenAI();

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: imageDataUrl,
              detail: 'low'
            }
          },
          {
            type: 'text',
            text: config.visionPrompt
          }
        ]
      }
    ]
  });

  const rawText = response.choices[0]?.message?.content || '{}';

  let visionResult = null;
  try {
    // Strip markdown code fences if present
    const cleaned = rawText.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    visionResult = JSON.parse(cleaned);
  } catch {
    console.warn('[visionNode] Could not parse JSON from vision response:', rawText);
    visionResult = { raw: rawText };
  }

  return { visionResult };
}

module.exports = { visionNode };
