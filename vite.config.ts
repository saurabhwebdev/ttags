import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync } from 'fs';

// Plugin to copy static files after build
const copyFilesPlugin = () => ({
  name: 'copy-files',
  closeBundle() {
    // Ensure directories exist
    if (!existsSync('dist/icons')) mkdirSync('dist/icons', { recursive: true });
    if (!existsSync('dist/content')) mkdirSync('dist/content', { recursive: true });

    // Copy manifest
    copyFileSync('public/manifest.json', 'dist/manifest.json');

    // Copy content CSS
    if (existsSync('public/content/content.css')) {
      copyFileSync('public/content/content.css', 'dist/content/content.css');
    }

    // Copy icon SVGs
    const iconSizes = ['16', '32', '48', '128'];
    iconSizes.forEach(size => {
      const iconPath = `public/icons/icon${size}.svg`;
      if (existsSync(iconPath)) {
        copyFileSync(iconPath, `dist/icons/icon${size}.svg`);
      }
    });

    console.log('✓ Copied manifest.json, icons, and static files');
  }
});

export default defineConfig({
  plugins: [react(), copyFilesPlugin()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@popup': resolve(__dirname, 'src/popup'),
      '@content': resolve(__dirname, 'src/content'),
      '@background': resolve(__dirname, 'src/background'),
      '@core': resolve(__dirname, 'src/core'),
      '@shared': resolve(__dirname, 'src/shared'),
    },
  },
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/index.html'),
      },
      output: {
        entryFileNames: 'popup/[name].js',
        chunkFileNames: 'popup/chunks/[name].[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            return 'popup/[name][extname]';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
});
