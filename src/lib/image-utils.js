import sharp from "sharp";
import path from "path";
import fs from "fs";

/**
 * Process an image buffer: Convert to AVIF and target < 100KB
 * @param {Buffer} buffer - The image buffer to process
 * @returns {Promise<{buffer: Buffer, format: string, extension: string}>}
 */
export async function processImage(buffer) {
  let quality = 60; // Starting quality for AVIF
  let processedBuffer = await sharp(buffer)
    .avif({ quality, lossless: false })
    .toBuffer();

  // If still larger than 100KB, try reducing quality further
  // 100KB is 102400 bytes
  if (processedBuffer.length > 100 * 1024) {
    quality = 40;
    processedBuffer = await sharp(buffer)
      .avif({ quality, lossless: false })
      .toBuffer();
  }

  // If STILL larger than 100KB, let's resize it to a max width (e.g. 1920)
  if (processedBuffer.length > 100 * 1024) {
    processedBuffer = await sharp(buffer)
      .resize(1920, null, { withoutEnlargement: true })
      .avif({ quality: 30, lossless: false })
      .toBuffer();
  }

  return {
    buffer: processedBuffer,
    format: "avif",
    extension: ".avif",
    size: processedBuffer.length,
  };
}

/**
 * Process a base64 image string: Convert to AVIF and target < 100KB
 * @param {string} base64 - The base64 string (with or without data prefix)
 * @returns {Promise<string>} - Processed base64 string with data prefix
 */
export async function processBase64Image(base64) {
  if (!base64) return base64;

  // Handle data prefix
  const matches = base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
  let buffer;
  if (matches && matches.length === 3) {
    buffer = Buffer.from(matches[2], "base64");
  } else {
    buffer = Buffer.from(base64, "base64");
  }

  const processed = await processImage(buffer);
  const processedBase64 = processed.buffer.toString("base64");
  return `data:image/avif;base64,${processedBase64}`;
}

/**
 * Determines if a file is an image that should be processed
 * @param {string} mimetype
 * @returns {boolean}
 */
export function isImage(mimetype) {
  const imageTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/tiff",
  ];
  return imageTypes.includes(mimetype);
}
