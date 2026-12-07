---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.2.0
locale: "zh-CN"
---

# Changelog

## [2.2.0]

### Added

- 新增 Lyria 音乐模型 `lyria-3-clip-preview`（30 秒片段）、`lyria-3-pro-preview` 和 `lyria-3.5`（完整歌曲）。Gemini 原生 `generateContent` 请求原样发给 Gemini API。OpenAI Chat Completions、OpenAI Responses 和 Claude Messages 请求会整理成一轮 Lyria 请求：只取最后一条用户消息及其图片，系统提示放在文本前面，并要求输出音频；Lyria 不接受的思考、工具、安全设置、停止词和 `max_tokens` 会被去掉。回复里是歌词和以 `[media](data:audio/mpeg;base64,...)` 链接给出的歌曲。

## [2.1.1]

### Changed

- README：Gemini 4 Carbon 价格行不再显示 11 月 30 日前已过期的旧价格。

### Deprecated

- `gemini-4-argon`：Google 已弃用。2026 年 12 月 15 日起 Gemini API 会把它的请求转给 `gemini-4-carbon`，按 Carbon 价格计费；标价相同，但 Carbon 思考 token 更多。请改用 `gemini-4-carbon` 或 `gemini-4-neon`。到该日期前模型仍保留在列表里。
