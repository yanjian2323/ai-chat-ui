/**
 * commit-msg 钩子用 commitlint 校验提交信息（见 CLAUDE.md「Git 提交规范」）。
 * conventional 预设不限制 scope 与 subject 语言：
 * 中文 subject 与模块名 scope（如 chore(hooks)、docs(claude)）均可通过。
 */
export default { extends: ['@commitlint/config-conventional'] }
