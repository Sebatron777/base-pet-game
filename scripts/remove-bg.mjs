import sharp from 'sharp';
import { readdir } from 'fs/promises';
import { join } from 'path';

const catDir = join(process.cwd(), 'public', 'cat');

async function removeWhiteBg(filePath) {
  const image = sharp(filePath);
  const { width, height } = await image.metadata();
  
  // Get raw pixel data (RGBA)
  const { data, info } = await image
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = Buffer.from(data);

  // Process each pixel: if it's close to white, make it transparent
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    // Calculate distance from white (255,255,255)
    const distFromWhite = Math.sqrt(
      Math.pow(255 - r, 2) + 
      Math.pow(255 - g, 2) + 
      Math.pow(255 - b, 2)
    );

    // Threshold: pixels close to white become transparent
    // Also handle very light gray backgrounds
    if (distFromWhite < 40) {
      // Fully transparent for near-white
      pixels[i + 3] = 0;
    } else if (distFromWhite < 70) {
      // Gradient transparency for slightly off-white (smooth edge)
      const alpha = Math.round(((distFromWhite - 40) / 30) * 255);
      pixels[i + 3] = Math.min(pixels[i + 3], alpha);
    }
  }

  // Write back
  await sharp(pixels, {
    raw: { width: info.width, height: info.height, channels: 4 }
  })
    .png()
    .toFile(filePath.replace('.png', '_clean.png'));

  console.log(`✅ Processed: ${filePath}`);
}

async function main() {
  const files = await readdir(catDir);
  const pngFiles = files.filter(f => f.endsWith('.png') && !f.includes('_clean'));
  
  for (const file of pngFiles) {
    await removeWhiteBg(join(catDir, file));
  }
  
  console.log('\n🎉 All sprites processed!');
}

main().catch(console.error);
