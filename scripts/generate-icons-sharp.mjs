import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

const iconsDir = path.join(path.resolve('.'), 'icons');
const src = path.join(iconsDir, 'card-icon.png');
const sizes = [128, 48, 32, 16];

(async () => {
  try {
    // ensure source exists
    await fs.access(src);
  } catch (e) {
    console.error('Source icon not found at', src);
    process.exit(1);
  }

  for (const s of sizes) {
    const outPath = path.join(iconsDir, `icon${s}.png`);
    try {
      await sharp(src)
        .trim() // remove surrounding transparent/background pixels
        .resize({ width: s, height: s, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toFile(outPath);
      console.log('Wrote', outPath);
    } catch (err) {
      console.error('Error writing', outPath, err);
    }
  }

  console.log('Icon generation (sharp) complete. Run npm run build to copy icons into dist.');
})();