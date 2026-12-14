---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.3.0
locale: "zh-CN"
---

# Changelog

## [2.3.0]

### Added

- 新增 `gemini-nano-banana-3`（仅 Google 付费层级）。在 `/v1/images/generations` 上支持 1:4、4:1、1:8、8:1 比例，最高 8K 输出（按请求的像素面积选择，或用 `quality: "8k"`），以及 `background` 的 `transparent`、`opaque`、`auto`（透明 PNG）；其他图像模型在发出请求前就拒绝透明背景和 8K。它的其他功能（直接放大、分层 SVG、图层分解、对象分割、密集感知图）通过 Gemini 原生 `generateContent` 使用 Google 自己的请求体，按 Google 返回的用量计费。
- 新增 `gemini-transcribe-1` 语音转写。`POST /v1/audio/transcriptions`（multipart 上传；`json` 或带词级时间戳、说话人标签和分段的 `verbose_json`；支持语言、自定义词表、说话人分离、逐字或智能模式和源文本）会转成音频内联的 `generateContent`，回复带有输入和输出 token 的 `usage`，new-api 两项都计费。该模型的 Gemini 原生 `generateContent` 请求照旧发给 Google。上游为 OpenAI 兼容中转时，上传原样发往中转的 `/v1/audio/transcriptions`。

### Changed

- 获取模型列表不再列出 `gemini-omni-1.2-flash` 以外的 Gemini Omni 模型；Google 仍会列出已弃用的 `gemini-omni-1.1-flash`。
- 渠道开启透传请求体时，OpenAI Chat Completions 和 Responses 请求会被拒绝并给出提示，而不是未经转换就发给 Google。
- README：说明 2027 年 1 月 12 日起 Gemini 4 的缓存写入计费（Gemini 的用量数据不报告写入 token，见「计费」）、渠道不透传请求体时 new-api 会丢弃的 Gemini 原生字段，以及经另一个网关转写的做法。

### Removed

- 移除 `gemini-omni-1.1-flash`：Google 已于 2026 年 12 月 10 日弃用该模型，并把它的请求按 1.2 的价格转给 `gemini-omni-1.2-flash`。插件的模型和 Omni 协议不再包含它，关于它旧视频价格的说明也已删除。

### Migration

- 启用 2.3.0 之前，先让进行中的 `gemini-omni-1.1-flash` 视频完成。之后该模型的请求会因没有可用渠道而失败：请让客户端改用 `gemini-omni-1.2-flash`，或在渠道模型中保留 `gemini-omni-1.1-flash` 并设置模型重定向 `{"gemini-omni-1.1-flash": "gemini-omni-1.2-flash"}`；重定向后的请求按 `gemini-omni-1.2-flash` 的价格计费。
