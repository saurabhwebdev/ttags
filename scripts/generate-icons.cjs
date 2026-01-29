/**
 * TTags - Icon Generator Script
 * Generates placeholder PNG icons for the extension
 *
 * Run: node scripts/generate-icons.js
 */

const fs = require('fs');
const path = require('path');

// Simple 1x1 pixel PNG (blue color #0052CC)
// This is a minimal valid PNG file
const createPlaceholderPNG = (size) => {
  // Create a simple PNG with the TTags blue color
  // This is a base64-encoded minimal PNG that can be decoded

  // For a proper icon, you would use a library like 'canvas' or 'sharp'
  // For now, we'll create a simple colored square

  const canvas = `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0052CC;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#6554C0;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#grad)"/>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle"
        fill="white" font-family="Arial, sans-serif" font-weight="bold"
        font-size="${size * 0.4}px">TT</text>
</svg>`;

  return canvas;
};

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, '..', 'dist', 'icons');
const publicIconsDir = path.join(__dirname, '..', 'public', 'icons');

[iconsDir, publicIconsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Generate SVG icons (can be converted to PNG using online tools or imagemagick)
const sizes = [16, 32, 48, 128];

sizes.forEach(size => {
  const svg = createPlaceholderPNG(size);

  // Save to both locations
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
  fs.writeFileSync(path.join(publicIconsDir, `icon${size}.svg`), svg);

  console.log(`✓ Generated icon${size}.svg`);
});

console.log(`
Icons generated as SVG files.

To convert to PNG (required for Chrome extension):

Option 1: Online converter
  - Go to https://cloudconvert.com/svg-to-png
  - Upload the SVG files
  - Download as PNG

Option 2: Using ImageMagick (if installed)
  convert icon16.svg icon16.png
  convert icon32.svg icon32.png
  convert icon48.svg icon48.png
  convert icon128.svg icon128.png

Option 3: Using Inkscape (if installed)
  inkscape icon16.svg --export-png=icon16.png
  inkscape icon32.svg --export-png=icon32.png
  inkscape icon48.svg --export-png=icon48.png
  inkscape icon128.svg --export-png=icon128.png

For development, Chrome also accepts SVG icons in newer versions.
`);
