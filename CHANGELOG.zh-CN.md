---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.2.0
locale: "zh-CN"
---

# Changelog

## [2.2.0]

### Added

- 新增 Lyria 音乐模型 `lyria-3-clip-preview`（30 秒片段）、`lyria-3-pro-preview` 和 `lyria-3.5`（完整歌曲）。Gemini 原生 `generateContent` 请求原样发给 Gemini API。OpenAI Chat Completions、OpenAI Responses 和 Claude Messages 请求会整理成一轮 Lyria 请求：只取最后一条用户消息及其图片，系统提示放在文本前面，并要求输出音频；Lyria 不接受的思考、工具、安全设置、停止词和 `max_tokens` 会被去掉。回复里是歌词和以 Markdown 链接给出的歌曲（链接文字为 `media`，地址为 `data:audio/mpeg;base64,...`）。
