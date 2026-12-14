import { renderTex } from './math'

/**
 * markdown-it 行内公式插件：将 `$...$` 渲染为 KaTeX 行内公式。
 *
 * 说明：@mdit/plugin-katex 在运行时 import node:module，无法用于浏览器环境，
 * 因此这里手写最小实现。块级公式（$$...$$）由 segment.ts 在组件层处理。
 *
 * 采用结构化类型而非 markdown-it 子路径类型导入，保证对 markdown-it 类型组织的兼容。
 */
interface InlineState {
  src: string
  pos: number
  push(type: string, tag: string, nesting: number): { content: string }
}

interface InlineRuler {
  after(
    afterName: string,
    ruleName: string,
    rule: (state: InlineState, silent: boolean) => boolean,
  ): unknown
}

// 放宽为 unknown：只需保证「能写入 rules」，具体签名兼容性由 markdown-it 自身类型约束
interface RendererRules {
  [tokenType: string]: unknown
}

export function katexPlugin(md: {
  inline: { ruler: InlineRuler }
  renderer: { rules: RendererRules }
}): void {
  md.inline.ruler.after('escape', 'math_inline', (state, silent) => {
    const start = state.pos
    if (state.src[start] !== '$') return false

    const close = state.src.indexOf('$', start + 1)
    if (close === -1) return false

    const content = state.src.slice(start + 1, close)
    // 排除空内容、跨行内容、以及 "$5 and $10" 这类价格文本（首尾紧邻空白视为普通文本）
    if (!content.trim() || content.includes('\n')) return false
    if (/^\s/.test(content) || /\s$/.test(content)) return false

    if (!silent) {
      const token = state.push('math_inline', 'math', 0)
      token.content = content
    }
    state.pos = close + 1
    return true
  })

  md.renderer.rules.math_inline = (tokens: { content: string }[], idx: number) =>
    renderTex(tokens[idx]?.content ?? '', false)
}
