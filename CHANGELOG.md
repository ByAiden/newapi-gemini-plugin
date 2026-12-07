---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.1.1
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---

# Changelog

## [2.1.1]

### Changed

- README: the Gemini 4 Carbon price row no longer shows the expired pre-November 30 price.

### Deprecated

- `gemini-4-argon`: Google deprecated it. From December 15, 2026 the Gemini API sends its requests to `gemini-4-carbon` and bills them at the Carbon price; the list price is the same, but Carbon spends more thinking tokens. Use `gemini-4-carbon` or `gemini-4-neon` instead. The model stays in the list until that date.
