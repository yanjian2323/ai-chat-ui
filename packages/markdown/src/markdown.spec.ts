import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CodeBlock from './CodeBlock.vue'
import LatexBlock from './LatexBlock.vue'
import MarkdownRenderer from './MarkdownRenderer.vue'
import { createMarkdownRenderer } from './renderer'
import { segmentContent } from './segment'

describe('segmentContent', () => {
  it('切分 文本 / 代码块 / 公式块', () => {
    const segments = segmentContent('前置说明\n```ts\nconst a = 1\n```\n中间文本 $$E=mc^2$$ 后缀')
    expect(segments).toEqual([
      { kind: 'text', content: '前置说明\n' },
      { kind: 'code', code: 'const a = 1\n', lang: 'ts' },
      { kind: 'text', content: '\n中间文本 ' },
      { kind: 'math', tex: 'E=mc^2' },
      { kind: 'text', content: ' 后缀' },
    ])
  })

  it('未闭合 fence（流式中间态）按代码块处理', () => {
    const segments = segmentContent('看代码：\n```python\nprint(1)')
    expect(segments[1]).toEqual({ kind: 'code', code: 'print(1)', lang: 'python' })
  })

  it('无代码无公式时返回单个文本片段', () => {
    expect(segmentContent('纯文本')).toEqual([{ kind: 'text', content: '纯文本' }])
  })
})

describe('createMarkdownRenderer', () => {
  const md = createMarkdownRenderer()

  it('渲染标题与加粗，且不解析原始 HTML', () => {
    expect(md.render('# 标题')).toContain('<h1>')
    expect(md.render('**粗体**')).toContain('<strong>')
    expect(md.render('<img src=x onerror=alert(1)>')).not.toContain('<img')
  })

  it('行内 $...$ 渲染为 KaTeX', () => {
    const html = md.render('质能方程 $E=mc^2$ 很有名')
    expect(html).toContain('katex')
    // "$5 and $10" 不是公式
    expect(md.render('价格 $5 and $10')).not.toContain('katex')
  })
})

describe('CodeBlock', () => {
  it('已知语言经 shiki 异步高亮', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', lang: 'ts' } })
    await vi.waitFor(() => {
      expect(wrapper.html()).toContain('shiki')
    })
  }, 15000)

  it('未知语言降级为纯 <pre> 且内容被转义', async () => {
    const wrapper = mount(CodeBlock, {
      props: { code: '<script>alert(1)</script>', lang: 'not-a-lang' },
    })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-chat-code-block--plain').exists()).toBe(true)
    })
    expect(wrapper.find('code').text()).toBe('<script>alert(1)</script>')
  }, 15000)
})

describe('LatexBlock', () => {
  it('渲染 KaTeX 公式', () => {
    const wrapper = mount(LatexBlock, { props: { tex: 'E=mc^2' } })
    expect(wrapper.html()).toContain('katex')
    expect(wrapper.find('.ai-chat-latex').exists()).toBe(true)
  })
})

describe('MarkdownRenderer', () => {
  it('完整管线：文本 + 代码块 + 公式块混合渲染', async () => {
    const wrapper = mount(MarkdownRenderer, {
      props: {
        content: '# 标题\n```js\nconsole.log("hi")\n```\n公式：$$a^2+b^2=c^2$$ 完毕',
      },
    })

    expect(wrapper.text()).toContain('标题')
    expect(wrapper.find('.ai-chat-code-block').exists()).toBe(true)
    await vi.waitFor(() => {
      expect(wrapper.html()).toContain('katex-html')
    })
    expect(wrapper.text()).toContain('完毕')
  }, 15000)
})
