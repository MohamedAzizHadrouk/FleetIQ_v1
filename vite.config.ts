import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const linkedDirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// This project is opened through a directory link. Esbuild writes optimized
// deps under the real path, while Vite looks them up from the linked cwd and
// then crashes reading `output.imports`. Stay on the real directory.
const dirname = fs.realpathSync.native(linkedDirname);
process.chdir(dirname);

export default defineConfig({
  root: dirname,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5205,
    // Prefer FleetIQ's usual port, but keep local startup working when Windows
    // or another dev process has already reserved it.
    strictPort: false,
    watch: {
      // Vite only skips the folder named exactly "node_modules". The leftover install copies
      // (node_modules.partial / node_modules.broken, ~55k files) and build/doc outputs must not be
      // watched: watching them blocks the dev server and the page stays blank.
      ignored: [
        '**/node_modules.*/**',
        '**/dist/**',
        '**/backlog_render/**',
        '**/doc_render_uiux*/**',
        '**/*.docx'
      ]
    }
  },
  optimizeDeps: {
    // Only scan the real application entry. Legacy node_modules.partial and
    // node_modules.broken folders contain HTML fixtures that are not part of
    // FleetIQ and otherwise make Vite discover unresolved Storybook imports.
    entries: ['index.html']
  },
  resolve: {
    alias: {
      '@': path.join(dirname, 'src')
    }
  }
});
