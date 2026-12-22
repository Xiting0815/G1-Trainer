import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import buildSw from './scripts/sw-plugin.mjs';

export default defineConfig({
  root: 'app',
  base: './',
  plugins: [preact(), buildSw()],
  build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: 0 },
});
