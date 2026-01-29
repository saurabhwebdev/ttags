/**
 * Build content script as a standalone IIFE bundle
 */

const { build } = require('esbuild');
const path = require('path');
const fs = require('fs');

// Plugin to handle ?raw imports (like Vite)
const rawPlugin = {
  name: 'raw',
  setup(build) {
    // Handle imports ending with ?raw
    build.onResolve({ filter: /\?raw$/ }, (args) => {
      const filePath = path.resolve(args.resolveDir, args.path.replace(/\?raw$/, ''));
      return {
        path: filePath,
        namespace: 'raw-file',
      };
    });

    // Load the file content as a string
    build.onLoad({ filter: /.*/, namespace: 'raw-file' }, async (args) => {
      const contents = await fs.promises.readFile(args.path, 'utf8');
      return {
        contents: `export default ${JSON.stringify(contents)};`,
        loader: 'js',
      };
    });
  },
};

async function buildContentScript() {
  try {
    await build({
      entryPoints: [path.resolve(__dirname, '../src/content/index.ts')],
      bundle: true,
      outfile: path.resolve(__dirname, '../dist/content/content.js'),
      format: 'iife',
      target: 'chrome88',
      minify: true,
      sourcemap: false,
      define: {
        'process.env.NODE_ENV': '"production"'
      },
      alias: {
        '@shared': path.resolve(__dirname, '../src/shared'),
        '@content': path.resolve(__dirname, '../src/content'),
      },
      plugins: [rawPlugin],
    });
    console.log('✓ Content script built successfully');
  } catch (error) {
    console.error('Content script build failed:', error);
    process.exit(1);
  }
}

async function buildBackgroundScript() {
  try {
    await build({
      entryPoints: [path.resolve(__dirname, '../src/background/index.ts')],
      bundle: true,
      outfile: path.resolve(__dirname, '../dist/background/background.js'),
      format: 'iife',
      target: 'chrome88',
      minify: true,
      sourcemap: false,
      define: {
        'process.env.NODE_ENV': '"production"'
      },
      alias: {
        '@shared': path.resolve(__dirname, '../src/shared'),
        '@background': path.resolve(__dirname, '../src/background'),
      },
    });
    console.log('✓ Background script built successfully');
  } catch (error) {
    console.error('Background script build failed:', error);
    process.exit(1);
  }
}

Promise.all([buildContentScript(), buildBackgroundScript()]);
