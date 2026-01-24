import * as Jimp from 'jimp';
const { default: JimpLib } = Jimp;
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const iconsDir = path.join(__dirname, '..', 'icons');
const src = path.join(iconsDir, 'icon48.png');

const sizes = [128, 48, 32, 16];

async function getBoundingBox(image) {
  const { width, height } = image.bitmap;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  image.scan(0, 0, width, height, function (x, y, idx) {
    const alpha = this.bitmap.data[idx + 3];
    if (alpha > 10) { // consider pixel non-transparent
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  });
  if (minX > maxX || minY > maxY) {
    // Image is fully transparent or no alpha channel, return full image
    return { x: 0, y: 0, w: width, h: height };
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

(async () => {
  try {
    const image = await JimpLib.read(src);
    const bbox = await getBoundingBox(image);
    console.log('Detected content bbox:', bbox);

    // Crop to bbox
    const cropped = image.clone().crop(bbox.x, bbox.y, bbox.w, bbox.h);

    for (const s of sizes) {
      const canvas = new Jimp(s, s, 0x00000000); // transparent
      // scale cropped to fit into (s * 0.78) to leave some padding
      const maxInner = Math.floor(s * 0.78);
      cropped.contain(maxInner, maxInner, Jimp.HORIZONTAL_ALIGN_CENTER | Jimp.VERTICAL_ALIGN_MIDDLE);
      const resized = cropped.clone().resize(maxInner, maxInner, Jimp.RESIZE_BICUBIC);
      const x = Math.floor((s - resized.bitmap.width) / 2);
      const y = Math.floor((s - resized.bitmap.height) / 2);
      canvas.composite(resized, x, y, {
        mode: Jimp.BLEND_SOURCE_OVER,
        opacitySource: 1,
      });

      const outPath = path.join(iconsDir, `icon${s}.png`);
      await canvas.writeAsync(outPath);
      console.log('Wrote', outPath);
    }

    console.log('Icon generation complete. Run npm run build to copy icons into dist.');
  } catch (e) {
    console.error('Error processing icons:', e);
    process.exit(1);
  }
})();
