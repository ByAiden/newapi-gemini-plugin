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

- Lyria music models `lyria-3-clip-preview` (30-second clip), `lyria-3-pro-preview` and `lyria-3.5` (full-length song). Gemini native `generateContent` requests go to the Gemini API as sent. OpenAI Chat Completions, OpenAI Responses and Claude Messages requests become one Lyria turn: the last user message with its images, the system prompt in front of its text, and audio output requested; thinking, tools, safety settings, stop sequences and `max_tokens` are dropped because Lyria does not take them. The reply carries the lyrics and the song as a Markdown link named `media` whose target is a `data:audio/mpeg;base64,...` URL.
