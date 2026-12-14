---
changelogVersion: 1
plugin: byaiden_gemini
version: 2.3.0
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---

# Changelog

## [2.3.0]

### Added

- `gemini-nano-banana-3` (Google's paid tier). On `/v1/images/generations` it takes the 1:4, 4:1, 1:8 and 8:1 ratios, output up to 8K (picked from the requested pixel area, or `quality: "8k"`) and `background` `transparent`, `opaque` or `auto` for transparent PNGs; the other image models refuse a transparent background and 8K before anything is sent. Its other features (direct upscaling, layered SVG, layer decomposition, object segmentation, dense perception maps) work on Gemini native `generateContent` with Google's request body and are billed on the usage Google reports.
- `gemini-transcribe-1` speech to text. `POST /v1/audio/transcriptions` (multipart upload; `json` or `verbose_json` with word timestamps, speaker labels and segments; language, custom vocabulary, diarization, verbatim or smart mode and source text) becomes `generateContent` with the audio inline, and the reply carries `usage` with the input and output tokens, so new-api bills both. Gemini native `generateContent` requests for the model go to Google as before. On an OpenAI-compatible relay upstream the upload goes to the relay's `/v1/audio/transcriptions` as it came.

### Changed

- Fetch models leaves out Gemini Omni models other than `gemini-omni-1.2-flash`; Google still lists the deprecated `gemini-omni-1.1-flash`.
- On a channel with the pass-through body setting, OpenAI Chat Completions and Responses requests are refused with a message instead of reaching Google unconverted.
- README: Gemini 4 cache-write pricing from January 12, 2027 (Gemini's usage data does not report written tokens, see Billing), the Gemini native fields new-api drops unless the channel passes the body through, and transcription through a second gateway.

### Removed

- `gemini-omni-1.1-flash`: Google deprecated it on December 10, 2026 and sends its requests to `gemini-omni-1.2-flash` at the 1.2 prices. It is no longer in the plugin's models or Omni protocols, and the old note about its earlier video price is gone.

### Migration

- Let in-flight `gemini-omni-1.1-flash` videos finish before you activate 2.3.0. After that, requests for that model fail with no available channel: switch clients to `gemini-omni-1.2-flash`, or keep `gemini-omni-1.1-flash` in the channel's models with the model mapping `{"gemini-omni-1.1-flash": "gemini-omni-1.2-flash"}`; mapped requests are billed with the `gemini-omni-1.2-flash` price.
