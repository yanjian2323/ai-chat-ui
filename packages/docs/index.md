---
layout: home

hero:
  name: AI Chat UI
  text: 后端无关的 AI 聊天界面组件库
  tagline: Vue 3 + TypeScript，Provider 抽象层设计，快速搭建 ChatGPT / Claude 类对话产品
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/getting-started
    - theme: alt
      text: 组件 API
      link: /guide/components

features:
  - title: 后端无关
    details: 通过 ChatAdapter 接口适配任何 AI 后端——OpenAI、Claude、自建 API 均可接入
  - title: 流式优先
    details: AsyncGenerator 天然支持流式输出，text / tool_call / thinking 等 chunk 类型开箱即用
  - title: 按需安装
    details: Monorepo 分包设计，core / vue / markdown 各司其职，tree-shaking 友好
---

<script setup>
import DemoChat from './.vitepress/components/DemoChat.vue'
</script>

## 现场演示

<DemoChat />
