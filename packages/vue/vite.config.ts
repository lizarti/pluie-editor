import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    vue(),
    cssInjectedByJsPlugin(),
    dts({ 
      insertTypesEntry: true, 
      cleanVueFileName: true,
      tsconfigPath: './tsconfig.json'
    })
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'PluieHighlightedEditorVue',
      formats: ['es', 'umd'],
      fileName: (format) => `index.${format === 'es' ? 'mjs' : 'js'}`,
    },
    rollupOptions: {
      external: ['vue', '@pluie/highlighted-editor-core'],
      output: {
        globals: {
          vue: 'Vue',
          '@pluie/highlighted-editor-core': 'PluieHighlightedEditorCore',
        },
      },
    },
  },
});