---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.1.1
locale: "zh-CN"
---

# Changelog

## [2.1.1]

### Changed

- README：Gemini 4 Carbon 价格行不再显示 11 月 30 日前已过期的旧价格。

### Deprecated

- `gemini-4-argon`：Google 已弃用。2026 年 12 月 15 日起 Gemini API 会把它的请求转给 `gemini-4-carbon`，按 Carbon 价格计费；标价相同，但 Carbon 思考 token 更多。请改用 `gemini-4-carbon` 或 `gemini-4-neon`。到该日期前模型仍保留在列表里。
