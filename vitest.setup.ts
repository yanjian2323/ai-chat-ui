// jsdom 未实现 Blob.stream()（Fetch/Streams 规范），而 shiki v4 的 oniguruma
// 引擎在模块顶层用 Blob.stream() + DecompressionStream 解压内联 wasm，
// 在 jsdom 环境下会在 import 阶段抛 TypeError。
// 注意：不能只给 jsdom 的 Blob.prototype 补 stream（jsdom Blob 混入 Node Blob
// parts 会破坏字节流），必须整体替换为 Node 的 Blob。浏览器与 Node 运行时
// 均原生具备这些 API，此处仅为测试环境补齐。
import { Blob as NodeBlob } from 'node:buffer'
import { DecompressionStream as NodeDecompressionStream } from 'node:stream/web'

if (typeof Blob !== 'undefined' && !Blob.prototype.stream) {
  globalThis.Blob = NodeBlob
}

if (typeof globalThis.DecompressionStream === 'undefined') {
  globalThis.DecompressionStream = NodeDecompressionStream as unknown as typeof DecompressionStream
}
