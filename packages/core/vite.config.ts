import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

// 注意：vite lib mode 不会自动 externalize dependencies，
// 所有运行时依赖必须显式列在 rollupOptions.external 中。
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.mjs' : 'index.cjs'),
    },
    rollupOptions: {
      external: ['vue'],
    },
  },
  plugins: [
    dts({
      entryRoot: 'src',
      include: ['src'],
      exclude: ['src/**/*.spec.ts'],
    }),
  ],
})
