const Jimp = require('jimp');
const path = require('path');

async function removeBackground() {
  const inputPath = path.join(__dirname, 'assets', 'boy', 'boy_walk_8dir.png');
  const outputPath = path.join(__dirname, 'assets', 'boy', 'boy_walk_8dir_transparent.png');
  
  console.log(`Processing ${inputPath}...`);
  try {
    const image = await Jimp.read(inputPath);
    
    const bgPixel = Jimp.intToRGBA(image.getPixelColor(0, 0));
    console.log(`Background color detected as: R:${bgPixel.r} G:${bgPixel.g} B:${bgPixel.b}`);
    
    const tolerance = 140; // Increased tolerance for better cutout
    
    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      
      const dist = Math.sqrt(Math.pow(r - bgPixel.r, 2) + Math.pow(g - bgPixel.g, 2) + Math.pow(b - bgPixel.b, 2));
      
      if (dist < tolerance) {
        this.bitmap.data[idx + 3] = 0; // Alpha = 0 (transparent)
      } else if (g > r + 15 && g > b + 15) {
        // Advanced Chroma Key: Remove green bleeding (anti-alias fringes)
        this.bitmap.data[idx + 3] = 0; // Completely remove green edges
      }
    });

    await image.writeAsync(outputPath);
    console.log(`✨ Success! Background removed and saved to: assets/boy/boy_walk_8dir_transparent.png`);
  } catch (err) {
    console.error('Error processing image:', err);
  }
}

removeBackground();
