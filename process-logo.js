const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const INPUT = path.join(__dirname, 'assets', 'logo-source.png');
const OUTPUT = path.join(__dirname, 'assets', 'logo.png');

// configurable options via env or args
const argv = require('minimist')(process.argv.slice(2));
const fuzz = argv.fuzz || argv.f || 12; // percent
const outSize = argv.size || argv.s || 512;

async function processLogo() {
  if (!fs.existsSync(INPUT)) {
    console.error('Source file not found:', INPUT);
    console.error('Please place your original image as', INPUT);
    process.exit(1);
  }

  try {
    // Resize/crop to square (1200) then create alpha mask from near-black pixels
    const work = sharp(INPUT).resize(1200, 1200, { fit: 'cover', position: 'centre' }).png();

    // create RGB buffer
    const rgbBuffer = await work.clone().toBuffer();

    // create mask: greyscale -> threshold -> negate (so dark areas become transparent)
    const thresholdValue = Math.round((fuzz / 100) * 255);
    const maskBuffer = await work.clone().greyscale().threshold(thresholdValue).negate().toBuffer();

    // join mask as alpha channel
    const final = await sharp(rgbBuffer).joinChannel(maskBuffer).png({ compressionLevel: 9 }).resize(outSize, outSize).toFile(OUTPUT);

    console.log('Processed logo written to', OUTPUT);
  } catch (err) {
    console.error('Processing failed:', err);
    process.exit(1);
  }
}

processLogo();
