import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages under /think-lab/ and from any folder.
export default defineConfig({
  base: './',
  test: { include: ['test/**/*.test.js'] },
});
