import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

// 注意：vite lib mode 不会自动 externalize dependencies，
// 所有运行时依赖必须显式列在 rollupOptions.external 中。
export default defineConfig({
  plugins: [
    vue(),
    dts({
      entryRoot: 'src',
      include: ['src'],
      exclude: ['src/**/*.spec.ts'],
    }),
  ],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.mjs' : 'index.cjs'),
      // CSS 产物固定为 style.css，与 package.json exports 的 ./style.css 对应
      cssFileName: 'style',
    },
    rollupOptions: {
      external: ['vue', 'markdown-it', 'katex', 'shiki'],
    },
  },
})
