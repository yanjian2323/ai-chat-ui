import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'AI Chat UI',
  description: '后端无关的 AI 聊天界面组件库',
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      { text: '组件', link: '/guide/components' },
    ],
    sidebar: [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/guide/getting-started' },
          { text: '组件 API', link: '/guide/components' },
          { text: 'Adapter 适配', link: '/guide/adapters' },
        ],
      },
    ],
    outline: [2, 3],
    socialLinks: [{ icon: 'github', link: 'https://github.com/example/ai-chat-ui' }],
    footer: {
      message: '基于 MIT 许可发布',
      copyright: 'Copyright © 2026-present',
    },
  },
})
