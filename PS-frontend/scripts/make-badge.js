// Generates a monochrome 72x72 badge from `public/apple-touch-icon-72x72.png`.
// Usage:
//   1. npm install --save-dev sharp
//   2. npm run make-badge

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const input = path.join(__dirname, '..', 'public', 'apple-touch-icon-72x72.png');
const output = path.join(__dirname, '..', 'public', 'badge-72x72.png');

if (!fs.existsSync(input)) {
  console.error(`Input file not found: ${input}`);
  console.error('Place your source icon at public/apple-touch-icon-72x72.png then try again.');
  process.exit(1);
}

try {
  await sharp(input)
    .resize(72, 72, { fit: 'cover', position: 'centre' })
    // .threshold(128)
    .png({ compressionLevel: 9 })
    .toFile(output);

  console.log(`Created ${output}`);
} catch (err) {
  console.error('Failed to create badge:', err.message);
  process.exit(1);
}