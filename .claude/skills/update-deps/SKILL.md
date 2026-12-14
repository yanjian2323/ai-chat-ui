---
name: update-deps
description: 检查并更新项目依赖到最新可用版本，处理大版本升级的兼容性问题，跑完整验证流水线（lint/typecheck/build/test/dev 冒烟）。当用户要求"更新依赖、升级依赖、检查过时依赖、更新到最新版本"时使用。流程对任意 JS/TS 项目（含 monorepo）通用。
---

# 依赖更新流程

核心原则：**先侦查兼容性，再动手升级；每一步失败单独定位根因，不盲目回滚。**

## 1. 摸底

用项目实际的包管理器列出全部过时依赖（monorepo 要覆盖所有子包）：

```bash
pnpm outdated -r        # pnpm workspace；npm 项目用 npm outdated
```

按"常规小版本"和"跨大版本"分组——后者才需要兼容性侦查。

## 2. 升级前兼容性侦查（装之前做）

对每个跨大版本的包查 peer 与 engines：

```bash
npm view <pkg>@latest peerDependencies peerDependenciesMeta engines --json
```

重点检查**工具链互锁**，典型冲突对：

- `typescript-eslint` ↔ `typescript`（typescript-eslint 8.x 上限 `<6.1.0`，会挡住 TS 大版本）
- `eslint-plugin-vue` ↔ `eslint` / `@typescript-eslint/parser`
- `vue-tsc` ↔ `typescript`；`vite-plugin-dts` / `@vitejs/plugin-vue` ↔ `vite`
- `vitest` / `vite` 的 `engines.node`（如 vitest 5 要求 node ≥22.12，先确认本机与 CI 版本）

决策规则：

- **"最新可用版本" = 满足所有 peer 约束的最高版本**，不是 registry 的 latest tag；被挡的依赖记录原因（例：typescript latest 7.0.2 被 typescript-eslint 挡住 → 用 6.0.3）
- **`@types/*` 跟随运行时包的大版本**，不盲升到 latest；先查运行时是否已自带类型（`npm view <pkg> types` 有输出 → 删除 @types/*，如 katex 0.19、markdown-it 15）
- **`@types/node` 跟随实际运行的 Node 大版本**（CI 与 engines 所指的版本），不跟 latest
- `@types/*` 未列出过时 = 已在范围内满足，不用动

## 3. 编辑与安装

直接改所有 package.json（monorepo 逐包改，含 playground/docs 等消费端），然后：

```bash
pnpm install
```

## 4. 修 peer 警告

install 输出的 `unmet peer` 必须清零。典型场景：包升大版本后把直接依赖改成了 peer（如 eslint-plugin-vue 9→10 把 vue-eslint-parser 改为 peer）→ 把缺的包显式加进根 devDependencies 再装一次。

## 5. 完整验证流水线（按 CI 顺序）

```bash
pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

外加 dev 冒烟：用固定端口启动每个 dev server，curl 拿到 200 即可。注意：

- vite 系 dev server 首次响应是 SPA 壳（几十字节、title 为空）属**正常**，功能验证以 build 通过为准
- `pnpm exec <bin>` 在 monorepo 根目录找不到子包的二进制，用 `pnpm --filter <pkg> dev` 启动
- curl 测本地端口：加 `--noproxy '*'` 防系统代理劫持；IPv6 回环地址 `[::1]` 在 zsh 里必须加引号
- 交互式命令用非交互等价物验证（`changeset status` 代替 `changeset`）；**绝不要真跑 release/publish**

## 6. 常见失败模式与修复（实战沉淀）

| 症状 | 根因 | 修复 |
|------|------|------|
| ESLint 大版本后 `.vue` 报 `no-undef`（setTimeout 等） | typescript-eslint 只对 `*.ts` 关闭 no-undef，`.vue` 未覆盖 | eslint.config 的 `files: ['**/*.vue']` 块加 `rules: { 'no-undef': 'off' }`（标识符解析交给 vue-tsc） |
| TS 大版本报 `baseUrl is deprecated` | TS 6 起废弃 baseUrl | 直接删 `baseUrl`，TS 4.1+ 的 `paths` 相对 tsconfig 所在目录解析，行为不变 |
| TS 报 `TS2882` CSS 副作用导入 | TS 6 新检查 | 加 `declare module '*.css' {}` 的 d.ts |
| `TS2749: 'X' refers to a value` | 包自带类型后默认导出是构造器，不再是"类+命名空间"合并 | 值导入保持 `new X()` 用途；实例类型另加 `import type { X as XInstance } from '...'`（命名导出 type） |
| 测试里组件降级分支被触发，直接 node 跑却正常 | jsdom 缺 Web API（如 Blob.stream/DecompressionStream，shiki v4 wasm 引擎在模块顶层使用）；且组件 catch 吞错，测试失败信息只是表象 | vitest `setupFiles` 补 API；**整体替换 globalThis.Blob 为 Node 的 Blob**（给 jsdom Blob.prototype 补方法会因 realm 混用破坏字节流）；验证 polyfill 必须用真实 gzip 数据，纯文本过 gunzip 报错会误导 |
| tests "通过" 但内容可疑 | catch 块吞掉真实异常 | 临时在 catch 里 `console.error(e)` 再跑一次，拿到真实堆栈后移除 |
| changesets v3 报 `Invalid path` | v3 校验 fixed/linked 组里的包名必须真实存在（v2 容忍不存在的包） | 从 `.changeset/config.json` 移除尚未创建的包，建包时再加回 |
| `changeset status` 报 `Failed to find where HEAD diverged` | 仓库没有 git 提交历史 | 环境问题，非依赖问题；commit 后自愈 |

## 7. 收尾

1. 复跑 `pnpm outdated -r`：应只剩"有意保留"项，每项的保留原因写进 CLAUDE.md（或项目等价文档）
2. 把新踩的坑补充到本 skill 的表格里
3. 单个测试文件的运行方式实测一遍（如 `pnpm vitest run <spec路径>`），确保文档里的命令真实可用
