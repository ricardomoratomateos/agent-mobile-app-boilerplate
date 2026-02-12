'use strict';

/**
 * Reception node — validates input and converts image buffer to base64 data URL.
 */
async function receptionNode(state) {
  const { imageBuffer, userMessage } = state;

  if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
    throw new Error('userMessage is required and must be a non-empty string');
  }

  let imageDataUrl = null;
  let hasImage = false;

  if (imageBuffer && Buffer.isBuffer(imageBuffer) && imageBuffer.length > 0) {
    // Detect MIME type from magic bytes
    let mimeType = 'image/jpeg';
    if (imageBuffer[0] === 0x89 && imageBuffer[1] === 0x50) mimeType = 'image/png';
    else if (imageBuffer[0] === 0x47 && imageBuffer[1] === 0x49) mimeType = 'image/gif';
    else if (imageBuffer[0] === 0x52 && imageBuffer[1] === 0x49) mimeType = 'image/webp';

    imageDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
    hasImage = true;
  }

  return {
    imageDataUrl,
    hasImage,
    userMessage: userMessage.trim()
  };
}

module.exports = { receptionNode };
