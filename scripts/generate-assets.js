const sharp = require('sharp');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');

// CineStream icon - dark background with cyan play button
async function generateIcon() {
  const size = 1024;
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0a0e17"/>
          <stop offset="100%" style="stop-color:#141a2a"/>
        </linearGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#00d4ff"/>
          <stop offset="100%" style="stop-color:#7b2ff7"/>
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" rx="200" fill="url(#bg)"/>
      <!-- Play triangle -->
      <polygon points="380,280 380,744 750,512" fill="url(#accent)"/>
      <!-- CS text -->
      <text x="512" y="900" font-family="Arial Black, sans-serif" font-size="140" font-weight="900" fill="#00d4ff" text-anchor="middle" font-style="italic">CINESTREAM</text>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(ASSETS_DIR, 'icon.png'));

  console.log('✓ icon.png generated');
}

// Adaptive icon (foreground only, no background)
async function generateAdaptiveIcon() {
  const size = 1024;
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#00d4ff"/>
          <stop offset="100%" style="stop-color:#7b2ff7"/>
        </linearGradient>
      </defs>
      <!-- Play triangle centered with safe zone padding -->
      <polygon points="380,300 380,724 730,512" fill="url(#accent)"/>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(ASSETS_DIR, 'adaptive-icon.png'));

  console.log('✓ adaptive-icon.png generated');
}

// Splash screen
async function generateSplash() {
  const width = 1284;
  const height = 2778;
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="50%" cy="45%" r="40%">
          <stop offset="0%" style="stop-color:#0d2847"/>
          <stop offset="100%" style="stop-color:#0a0e17"/>
        </radialGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#00d4ff"/>
          <stop offset="100%" style="stop-color:#7b2ff7"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#glow)"/>
      <!-- Play icon -->
      <polygon points="560,1200 560,1560 790,1380" fill="url(#accent)" opacity="0.9"/>
      <!-- App name -->
      <text x="642" y="1700" font-family="Arial Black, sans-serif" font-size="90" font-weight="900" fill="#00d4ff" text-anchor="middle" font-style="italic">CINESTREAM</text>
      <!-- Tagline -->
      <text x="642" y="1780" font-family="Arial, sans-serif" font-size="32" fill="#5a6478" text-anchor="middle">Your streaming universe</text>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .resize(1284, 2778)
    .png()
    .toFile(path.join(ASSETS_DIR, 'splash.png'));

  console.log('✓ splash.png generated');
}

// Favicon
async function generateFavicon() {
  const size = 48;
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" rx="8" fill="#0a0e17"/>
      <polygon points="18,12 18,36 38,24" fill="#00d4ff"/>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .resize(48, 48)
    .png()
    .toFile(path.join(ASSETS_DIR, 'favicon.png'));

  console.log('✓ favicon.png generated');
}

async function main() {
  console.log('Generating CineStream assets...\n');
  await generateIcon();
  await generateAdaptiveIcon();
  await generateSplash();
  await generateFavicon();
  console.log('\n✅ All assets generated in /assets');
}

main().catch(console.error);
