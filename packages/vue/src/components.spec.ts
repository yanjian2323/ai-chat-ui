import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ChatWindow from './ChatWindow.vue'
import MessageList from './MessageList.vue'
import MessageBubble from './MessageBubble.vue'
import InputArea from './InputArea.vue'
import StreamText from './StreamText.vue'
import type { Message, StreamChunk } from '@ai-chat/core'

function makeMessage(partial: Partial<Message>): Message {
  return {
    id: partial.id ?? Math.random().toString(36).slice(2),
    role: partial.role ?? 'user',
    content: partial.content ?? '',
    createdAt: partial.createdAt ?? new Date('2026-05-17T10:00:00'),
    ...partial,
  }
}

describe('ChatWindow', () => {
  it('渲染默认 slot 与 footer slot', () => {
    const wrapper = mount(ChatWindow, {
      slots: {
        default: '<div class="body">messages</div>',
        footer: '<div class="foot">input</div>',
      },
    })
    expect(wrapper.find('.ai-chat-window__body .body').text()).toBe('messages')
    expect(wrapper.find('.ai-chat-window__footer .foot').text()).toBe('input')
  })

  it('height prop 透传为 CSS 变量，footer 为空时不渲染', () => {
    const wrapper = mount(ChatWindow, { props: { height: '600px' } })
    expect(wrapper.attributes('style')).toContain('--ai-chat-height: 600px')
    expect(wrapper.find('.ai-chat-window__footer').exists()).toBe(false)
  })
})

describe('MessageList', () => {
  it('每条消息通过 scoped slot 渲染并暴露 message', () => {
    const messages = [
      makeMessage({ id: 'a', content: 'hello' }),
      makeMessage({ id: 'b', role: 'assistant', content: 'hi' }),
    ]
    const wrapper = mount(MessageList, {
      props: { messages },
      slots: {
        default: `<template #default="{ message }"><b>{{ message.content }}</b></template>`,
      },
    })
    const items = wrapper.findAll('.ai-chat-message-list__item')
    expect(items).toHaveLength(2)
    expect(items[0]!.text()).toBe('hello')
    expect(items[1]!.text()).toBe('hi')
  })

  it('空列表显示 empty 兜底文案', () => {
    const wrapper = mount(MessageList, { props: { messages: [] } })
    expect(wrapper.find('.ai-chat-message-list__empty').text()).toBe('暂无消息')
  })
})

describe('MessageBubble', () => {
  it('默认渲染纯文本内容与角色 class', () => {
    const message = makeMessage({ role: 'user', content: '你好' })
    const wrapper = mount(MessageBubble, { props: { message } })
    expect(wrapper.find('.ai-chat-bubble--user').exists()).toBe(true)
    expect(wrapper.find('.ai-chat-bubble__content').text()).toBe('你好')
    expect(wrapper.find('.ai-chat-bubble__time').exists()).toBe(true)
  })

  it('default slot 覆盖内容渲染', () => {
    const message = makeMessage({ role: 'assistant', content: '**md**' })
    const wrapper = mount(MessageBubble, {
      props: { message },
      slots: { default: '<i class="rich">rendered</i>' },
    })
    expect(wrapper.find('.rich').exists()).toBe(true)
  })
})

describe('InputArea', () => {
  it('Enter 发送：emit send 并清空输入框', async () => {
    const wrapper = mount(InputArea)
    await wrapper.find('textarea').setValue('  hello  ')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('send')?.[0]).toEqual(['hello'])
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
  })

  it('Shift+Enter 不发送', async () => {
    const wrapper = mount(InputArea)
    await wrapper.find('textarea').setValue('line')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter', shiftKey: true })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('disabled 时按钮不可点且 Enter 不发送', async () => {
    const wrapper = mount(InputArea, { props: { disabled: true } })
    expect(wrapper.find('.ai-chat-input__button').attributes('disabled')).toBeDefined()

    await wrapper.find('textarea').setValue('x')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('streaming 时显示停止按钮并 emit abort', async () => {
    const wrapper = mount(InputArea, { props: { streaming: true } })
    const stop = wrapper.find('.ai-chat-input__button--stop')
    expect(stop.exists()).toBe(true)

    await stop.trigger('click')
    expect(wrapper.emitted('abort')).toHaveLength(1)
  })
})

describe('StreamText', () => {
  function fakeStream(chunks: StreamChunk[], delay = 0) {
    return async function* () {
      for (const chunk of chunks) {
        if (delay) await new Promise((r) => setTimeout(r, delay))
        yield chunk
      }
    }
  }

  it('逐块拼接 text chunk 并渲染，结束后 emit done', async () => {
    const wrapper = mount(StreamText, {
      props: {
        stream: fakeStream([
          { type: 'text', content: 'Hello' },
          { type: 'text', content: ' world' },
          { type: 'done', content: '' },
        ])(),
      },
    })

    await vi.waitFor(() => expect(wrapper.text()).toBe('Hello world'))
    expect(wrapper.emitted('done')).toHaveLength(1)
  })

  it('卸载时停止消费，不再更新文本', async () => {
    // 用 gate 保证第二个 chunk 在卸载后才可用（消除竞态）
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    async function* gatedStream(): AsyncGenerator<StreamChunk> {
      yield { type: 'text', content: 'a' }
      await gate
      yield { type: 'text', content: 'b' }
    }

    const wrapper = mount(StreamText, { props: { stream: gatedStream() } })
    await vi.waitFor(() => expect(wrapper.text()).toBe('a'))
    wrapper.unmount()
    expect(document.body.contains(wrapper.element)).toBe(false)
    release()
    await new Promise((r) => setTimeout(r, 30))
    // 卸载后不再消费流：'b' 不会被追加（否则为 'ab'）
    expect(wrapper.text()).toBe('a')
  })
})
