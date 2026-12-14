/**
 * 将消息内容切分为 文本 / 代码块 / 公式块 三种片段。
 *
 * 代码块交给 CodeBlock 组件（Shiki 异步高亮），公式块交给 LatexBlock（KaTeX），
 * 其余文本交给 markdown-it 渲染。未闭合的 fence（流式输出中间态）也按代码块处理。
 */
export type Segment =
  | { kind: 'text'; content: string }
  | { kind: 'code'; code: string; lang: string }
  | { kind: 'math'; tex: string }

const FENCE_RE = /```([^\n]*)\n([\s\S]*?)(?:```|$)/g
const MATH_RE = /\$\$([\s\S]+?)\$\$/g

function pushTextWithMath(target: Segment[], text: string): void {
  let lastIndex = 0
  MATH_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = MATH_RE.exec(text))) {
    if (m.index > lastIndex) {
      target.push({ kind: 'text', content: text.slice(lastIndex, m.index) })
    }
    target.push({ kind: 'math', tex: m[1] ?? '' })
    lastIndex = m.index + m[0].length
  }
  if (lastIndex < text.length) {
    target.push({ kind: 'text', content: text.slice(lastIndex) })
  }
}

export function segmentContent(content: string): Segment[] {
  const segments: Segment[] = []
  let lastIndex = 0
  FENCE_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = FENCE_RE.exec(content))) {
    if (m.index > lastIndex) {
      pushTextWithMath(segments, content.slice(lastIndex, m.index))
    }
    const info = (m[1] ?? '').trim()
    const lang = info.split(/\s+/)[0] ?? ''
    segments.push({ kind: 'code', code: m[2] ?? '', lang })
    lastIndex = m.index + m[0].length
  }
  if (lastIndex < content.length) {
    pushTextWithMath(segments, content.slice(lastIndex))
  }
  return segments
}
