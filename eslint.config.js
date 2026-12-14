import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/.vitepress/cache/**',
      '**/.vitepress/dist/**',
      '**/coverage/**',
      '**/*.spec.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // 只保留正确性规则；模板风格交给 Prettier，避免两套格式化规则互相打架
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
    // 标识符解析交给 vue-tsc；typescript-eslint 只对 *.ts 关闭 no-undef，.vue 需显式关闭
    rules: {
      'no-undef': 'off',
    },
  },
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
)
