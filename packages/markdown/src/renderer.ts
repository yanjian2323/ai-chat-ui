import MarkdownIt from 'markdown-it'
import type { MarkdownIt as MarkdownItInstance } from 'markdown-it'
import { katexPlugin } from './katexPlugin'

export interface CreateMarkdownRendererOptions {
  /** 换行符转换为 <br>（默认开启，符合聊天场景习惯） */
  breaks?: boolean
  /** 自动识别 URL 为链接（默认开启） */
  linkify?: boolean
}

/**
 * 创建内置 KaTeX 行内公式支持的 markdown-it 实例。
 *
 * 安全性：`html: false`，原始 HTML 不会被输出。
 */
export function createMarkdownRenderer(
  options: CreateMarkdownRendererOptions = {},
): MarkdownItInstance {
  const md = new MarkdownIt({
    html: false,
    linkify: options.linkify ?? true,
    breaks: options.breaks ?? true,
  })
  md.use(katexPlugin)
  return md
}
