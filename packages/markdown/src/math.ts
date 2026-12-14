import katex from 'katex'

/** 用 KaTeX 将 TeX 渲染为 HTML 字符串（出错时不抛异常，降级显示原文）。 */
export function renderTex(tex: string, displayMode = false): string {
  return katex.renderToString(tex, {
    throwOnError: false,
    displayMode,
    output: 'htmlAndMathml',
  })
}
