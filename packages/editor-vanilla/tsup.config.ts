// tsup.config.ts
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm', 'iife'], // IIFE permite usar via <script src="cdn..."> no browser global
  globalName: 'HEeditor', // Para usar window.HEeditor
  dts: true,
  clean: true,
  injectStyle: true, // Embutir CSS no JS
});