---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.4.0
locale: "zh-CN"
---

# Changelog

## [2.4.0]

### Added

- `POST /v1beta/decisions` 新增 `gemini-decision-2`，保留 Decision 1。两者均按实际输入 token 计费，保留上游返回的概率和置信度。
