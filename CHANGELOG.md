---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.2.0
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---

# Changelog

## [2.2.0]

### Added

- Lyria music models `lyria-3-clip-preview` (30-second clip), `lyria-3-pro-preview` and `lyria-3.5` (full-length song). Gemini native `generateContent` requests go to the Gemini API as sent. OpenAI Chat Completions, OpenAI Responses and Claude Messages requests become one Lyria turn: the last user message with its images, the system prompt in front of its text, and audio output requested; thinking, tools, safety settings, stop sequences and `max_tokens` are dropped because Lyria does not take them. The reply carries the lyrics and the song as a `[media](data:audio/mpeg;base64,...)` link.

## [2.1.1]

### Changed

- README: the Gemini 4 Carbon price row no longer shows the expired pre-November 30 price.

### Deprecated

- `gemini-4-argon`: Google deprecated it. From December 15, 2026 the Gemini API sends its requests to `gemini-4-carbon` and bills them at the Carbon price; the list price is the same, but Carbon spends more thinking tokens. Use `gemini-4-carbon` or `gemini-4-neon` instead. The model stays in the list until that date.
