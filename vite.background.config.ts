import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    emptyOutDir: false, // Don't wipe the dist folder (popup build does that)
    lib: {
      entry: path.resolve(__dirname, 'background.ts'),
      name: 'background',
      fileName: () => 'background.js',
      formats: ['es']
    },
    rollupOptions: {
      output: {
        // Ensure it's a single file
        inlineDynamicImports: true, 
      }
    }
  }
});
