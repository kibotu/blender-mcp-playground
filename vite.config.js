import { defineConfig } from 'vite';

// GitHub Pages serves project sites under /<repo>/, so asset URLs stay relative.
export default defineConfig({
  base: './',
});
