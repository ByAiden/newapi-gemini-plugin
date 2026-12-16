---
locale: zh-CN
---

# Gemini（Gemini API）

[English](README.md) | **简体中文**

用一个 new-api 渠道和 Google AI Studio 密钥接入 Gemini API：Gemini 文本模型（Gemini 原生、OpenAI Chat Completions、OpenAI Responses、Claude Messages 接口，均支持流式）、向量、Gemini 图像模型生图、Gemini Transcribe 1 语音转写、Gemini Omni Flash 视频和 Gemini Decision 1 和 2。渠道的模型列表可从 Gemini API 获取。上游也可以是以 OpenAI 接口提供 Gemini 模型的中转。

需要 new-api v1.0.0-rc.50 或更高版本（已在 v1.0.0-rc.51 和 new-api-horizon 0.7.0-rc.12 上测试）。

## 渠道设置

1. 安装插件，新建类型为「任务插件」的渠道并绑定 `byaiden_gemini`。
2. Base URL：留空即 `https://generativelanguage.googleapis.com`，也可以填兼容 Gemini API 的中转地址。中转使用 OpenAI 接口时，见[上游为 OpenAI 兼容中转](#上游为-openai-兼容中转)。
3. 密钥：Google AI Studio 的 Gemini API 密钥，多个密钥每行一个。Gemini Omni 和部分文本模型需要付费层级的项目。
4. 模型：点「获取模型列表」会列出该密钥能经本渠道使用的全部模型（文本、向量、图像模型，以及 Gemini Omni 和 Gemini Decision），保留要售卖的即可。模型只有出现在已启用渠道的模型列表里，才会显示在定价页面。
5. 可选渠道设置：上游类型（默认 Gemini 官方 API，也可选 OpenAI 兼容中转，见下文）、API 版本（默认 `v1beta`，与内置 Gemini 渠道一致；作用于文本、向量和图像请求），以及「同时以 ?key= 发送密钥」，用于只从查询参数读取密钥的中转。

在渠道表单里选择本插件时，渠道的模型列表会被替换成插件的列表。把已有渠道改用本插件时，先复制它的「模型」字段，选好插件后再粘贴回去；模型重定向、分组和优先级会保留。

从 1.x 升级：已绑定 `byaiden_gemini` 的渠道在启用 2.0.0 后照常工作。给这些渠道加上文本、向量和图像模型（获取模型列表）即可在同一渠道售卖。

## 模型与接口

| 接口 | 功能 | 模型 |
| --- | --- | --- |
| `POST /v1beta/models/{model}:generateContent`、`:streamGenerateContent`（`/v1/models/` 下同样可用） | Gemini API 文本、多模态输入、工具、思考、图像输出和音频转写 | Gemini 文本、图像和转写模型 |
| `POST /v1beta/models/{model}:embedContent`、`:batchEmbedContents`（`/v1/models/` 下同样可用） | Gemini 向量，`gemini-embedding-2` 还支持图片、音频、视频和 PDF 输入 | Gemini 向量模型 |
| `POST /v1/chat/completions` | OpenAI Chat Completions，含流式 | Gemini 文本模型 |
| `POST /v1/responses` | OpenAI Responses 文本，含流式 | Gemini 文本模型 |
| `POST /v1/messages` | Claude Messages，含流式、工具和图片 | Gemini 文本模型 |
| `POST /v1/embeddings` | OpenAI 向量（文本输入） | `gemini-embedding-2`、`gemini-embedding-001` |
| `POST /v1/images/generations` | 生成图像，以 `b64_json` 返回 | `gemini-nano-banana-3`、`gemini-nano-banana-2.1`、`gemini-3.1-flash-image`、`gemini-3.1-flash-lite-image`、`gemini-3-pro-image`、`gemini-2.5-flash-image` |
| `POST /v1/audio/transcriptions` | 上传音频文件转文字，返回 `json` 或 `verbose_json`（词级时间戳、说话人） | `gemini-transcribe-1` |
| `GET /v1/models` | 渠道模型列表（获取模型列表） | |
| `POST /v1/videos` | Gemini Omni 视频，输入提示词和最多 6 张图片。图片可在 multipart 请求中以 `input_reference` 文件上传，或在 JSON 的 `input_reference`、`images` 中传入。 | `gemini-omni-1.2-flash` |
| `POST /v1/responses` | 通过 Responses API 生成 Gemini Omni 视频，支持流式、阻塞和后台调用 | `gemini-omni-1.2-flash` |
| `POST /v1beta/decisions` | Gemini Decision：对文本、图片、音频、视频或 PDF 输入回答是非（`noul`）、选择和打分问题，使用 Gemini API 自己的请求体，同一次调用返回 | `gemini-decision-1`, `gemini-decision-2` |
| `POST /v1beta/models/{model}:generateContent`、`POST /v1/chat/completions`、`POST /v1/responses`、`POST /v1/messages` | Lyria 音乐：由文本提示和最多 10 张图片生成 MP3 音频（Pro 可用 `generationConfig.responseFormat` 要 WAV）和歌词 | `lyria-3-clip-preview`、`lyria-3-pro-preview`、`lyria-3.5` |

插件列出的文本模型：`gemini-4-carbon`、`gemini-4-neon`、`gemini-4-argon`、`gemini-4-hydrogen`、`gemini-3.8-flash`、`gemini-3.6-flash`、`gemini-3.5-flash-lite`、`gemini-3.1-flash-lite`、`gemini-3.1-pro-preview`、`gemini-3-flash-preview` 和 `gemini-2.5-flash-lite`。`gemini-4-argon` 已弃用：2026 年 12 月 15 日起 Google 会把它的 API 请求转给 `gemini-4-carbon`，按 Carbon 价格计费（标价相同，但 Carbon 思考 token 更多，单次输出费用和延迟可能上升）；请改用 `gemini-4-carbon` 或 `gemini-4-neon`。文本和向量接口会把任意模型名转给 Gemini API，密钥能用的其他模型（获取模型列表可见）无需更新插件即可使用。

文本：Gemini 原生请求、OpenAI Chat Completions 和 OpenAI Responses 走 new-api 自带的 Gemini 转换，请求、回复、流式和计费与 new-api 内置 Gemini 渠道相同。Claude Messages 请求由插件转换（系统提示词、图片、工具、通过 `thinking` / reasoning effort 的思考），按 Gemini 返回的用量计费。

图像：`size` 决定宽高比（`1024x1024`、`1536x1024`、`1792x1024`、`1024x1792` 等，或 `16:9` 这样的比例）；长边超过 1024 时请求 2K 输出，超过 2048 时请求 4K，`quality: "hd"` 也请求 2K。`n` 为 1 到 4：每张图是一次 Gemini 请求，回复包含全部图片和合计用量。不提供 Imagen：Google 已于 2026 年 8 月 17 日关停 Gemini API 上的全部 Imagen 模型。

`gemini-nano-banana-3`（仅 Google 付费层级）另外支持 1:4、4:1、1:8 和 8:1 比例，并按请求的像素面积选择输出尺寸：约 100 万像素为 1K（`1024x1024`、`1344x756`），约 400 万像素为 2K（`2048x2048`、`1536x1024`、`1792x1024`），约 1600 万像素为 4K（`4096x4096`），更大为 8K（`8192x8192`）；`quality` 为 `hd`、`2k`、`4k` 或 `8k` 时请求对应尺寸。`background: "transparent"` 返回透明 PNG（同时给出 `png` 以外的 `output_format` 会被拒绝），`opaque` 强制不透明，默认的 `auto` 由模型决定。其他图像模型在发出请求前就拒绝 `background: "transparent"` 和 8K。

`gemini-nano-banana-3` 的其他功能在 Gemini 原生 `generateContent` 上使用 Google 自己的请求体：透明输出和透明 PNG 编辑（`imageConfig.background`）、图层分解和对象分割（提示词加输入图片）、密集感知图、直接放大到 2K、4K 或 8K（`imageConfig.task: "UPSCALE"`）以及分层 SVG（`imageConfig.task: "SVG_LAYERING"`）。它们和普通图像请求一样按 Google 返回的用量计费；渠道的 API 版本请保持 `v1beta`，这些字段需要它。硬蒙版编辑需要图片 part 上的 `imageMetadata`，new-api 的 Gemini 请求处理会丢弃它，只有开启透传请求体的渠道才能使用（见下文）。

转写：`POST /v1/audio/transcriptions` 接受 multipart 上传，音频放在 `file` 字段（WAV、MP3、AIFF、AAC、OGG、FLAC、MPEG、M4A、Opus 或 WebM），插件把它内联发给 `gemini-transcribe-1` 的 `generateContent`。表单字段：`language`（BCP-47 代码，如 `en` 或 `en-US`；不填则自动识别）、`response_format`（默认 `json`，或 `verbose_json`）、`timestamp_granularities[]`（`word` 返回词级时间戳，`segment` 按说话人轮次分段），以及 Gemini 自己的 `diarization`（`true` 时为最长 15 分钟的录音标注最多 8 个说话人）、`custom_vocabulary`（重复该字段或发送一个 JSON 数组，最多 1,000 个词）、`mode`（默认 `verbatim`，或 `smart`，后者不能与词级时间戳或说话人分离同用）和 `source_text`（仅 smart 模式，最大 64 KiB）。`text`、`srt`、`vtt` 输出以及 `prompt`、`temperature` 等其他字段会在发出前被拒绝。`verbose_json` 额外返回 `language`、`duration`（最后一个词的结束时间）、`words`（`word`、以秒计的 `start` 和 `end`、`speaker`）和 `segments`。整个文件在一次请求中发送，受网关上传大小限制。

在 Gemini 原生 `generateContent` 上，转写模型使用 Google 的请求体，但 new-api 的 Gemini 请求处理会丢弃 `generationConfig.audioTranscriptionConfig`，所以这类请求只得到 Google 的默认行为（自动识别语言、逐字转写，没有时间戳、说话人和词表）。需要这些设置时请用 `/v1/audio/transcriptions`，或开启透传请求体的渠道。不提供 `gemini-transcribe-live-1`：它只能通过 Live API 的 WebSocket 会话使用，本插件不提供该接口；录音转写请用 `gemini-transcribe-1`。

Gemini Omni：客户端轮询 `GET /v1/videos/{task_id}`，从 `GET /v1/videos/{task_id}/content` 下载文件。Responses 完成结果里是网关的视频链接；后台 response 用 `GET /v1/responses/{response_id}` 读取。视频请求接受 `prompt`、`seconds`、`resolution`（`360p`、`720p`、`1080p` 或 `4k`）和 `size`。`size` 高大于宽时生成 9:16 视频，其他为 16:9；未给 `resolution` 时由 `size` 推断，否则为 `720p`。一张图片作首帧，两张作首尾帧，三到六张作主体参考。

[Decision 2](https://aistudio.google.com/docs/decisions-api#calibration-migration) 与 Decision 1 使用相同的请求格式和单价。请为两个模型分别定价。切换前请复核业务阈值，Decision 2 的 `noul` 概率覆盖 0 到 1，评分置信度也会考虑概率分布的离散程度。

Gemini Decision：`POST /v1beta/decisions` 也可在 `/byaiden_gemini` 下访问，只接受 `Authorization: Bearer` 形式的网关令牌，不接受 `x-goog-api-key` 请求头和 `?key=` 参数。Gemini 原生文本和向量接口则与 new-api 的 Gemini 接口一样，以 `x-goog-api-key` 或 `?key=` 传网关令牌。

透传请求体：new-api 的 Gemini 请求处理只保留它认识的 Gemini 字段。开启渠道设置「透传请求体」后，Gemini 原生请求会按客户端发送的原样到达 Google（包括 `audioTranscriptionConfig` 和 `imageMetadata`），计费方式不变。在这样的渠道上，OpenAI Chat Completions 和 Responses 请求会被拒绝并给出提示，因为它们需要透传所关闭的转换；Claude Messages、向量、`/v1/images/generations` 和 `/v1/audio/transcriptions` 照常可用。请为需要这些原生字段的模型单独建一个渠道。

## 计费

文本、向量、图像和转写由 new-api 按普通请求计费，依据 Gemini 返回的 token 用量（含流式）：像其他渠道一样定价，使用模型倍率和补全倍率，或使用基于 `p`（输入 token）、`c`（输出 token，含思考）、`cr`（缓存输入 token）、`ai`（音频输入 token）和 `img_o`（图像输出 token）的表达式。下表是 Google 标准付费层级截至 2026 年 11 月 19 日的美元列表价（每百万 token），按需乘以利润率。部分价格 Google 会在固定日期调整，已在表中注明；设置前请查看 [Gemini API 价格](https://ai.google.dev/gemini-api/docs/pricing)。

| 模型 | 表达式 |
| --- | --- |
| `gemini-4-carbon`、`gemini-4-argon` | `tier("base", p * 4 + c * 20 + cr * 0.2)` |
| `gemini-4-neon` | `tier("base", p * 3 + c * 15 + cr * 0.15)` |
| `gemini-4-hydrogen` | `tier("base", p * 1.5 + c * 7.5 + cr * 0.075)` |
| `gemini-3.8-flash`、`gemini-3.6-flash` | `tier("base", p * 0.75 + c * 3.75 + cr * 0.075)`（2027 年 1 月 1 日起：`tier("base", p * 1.5 + c * 7.5 + cr * 0.15)`） |
| `gemini-3.5-flash-lite` | `tier("base", p * 0.3 + c * 2.5 + cr * 0.03)` |
| `gemini-3.1-flash-lite` | `tier("base", p * 0.25 + ai * 0.5 + c * 1.5 + cr * 0.025)` |
| `gemini-3.1-pro-preview` | `len <= 200000 ? tier("standard", p * 2 + c * 12 + cr * 0.2) : tier("long_context", p * 4 + c * 18 + cr * 0.4)` |
| `gemini-3-flash-preview` | `tier("base", p * 0.5 + ai * 1 + c * 3 + cr * 0.05)` |
| `gemini-2.5-flash-lite` | `tier("base", p * 0.1 + ai * 0.3 + c * 0.4 + cr * 0.01)` |
| `gemini-embedding-2` | `tier("base", p * 0.2)`（文本输入价） |
| `gemini-embedding-001` | `tier("base", p * 0.15)` |
| `gemini-nano-banana-3` | `tier("base", p * 1.5 + c * 7.5 + img_o * 30)` |
| `gemini-nano-banana-2.1` | `tier("base", p * 1.5 + c * 7.5 + img_o * 30)` |
| `gemini-3.1-flash-image` | `tier("base", p * 0.5 + c * 3 + img_o * 60)` |
| `gemini-3.1-flash-lite-image` | `tier("base", p * 0.25 + c * 1.5 + img_o * 30)` |
| `gemini-3-pro-image` | `tier("base", p * 2 + c * 12 + img_o * 120)` |
| `gemini-2.5-flash-image` | `tier("base", p * 0.3 + c * 2.5 + img_o * 30)` |
| `gemini-transcribe-1` | `tier("base", p * 1.25 + c * 7.5)` |

一张图的费用是其图像输出 token（Gemini 3 图像模型的 1K 图约 1,120 token），加上模型报告的思考 token。Google 搜索接地由 Google 按搜索次数另行计费。

`gemini-nano-banana-3` 的 1K / 2K / 4K / 8K 图分别报告 1,120 / 1,680 / 3,780 / 11,340 个图像输出 token（按列表价为 0.0336 / 0.0504 / 0.113 / 0.3402 美元），另加思考 token（默认级别为 `medium`；两张真实 1K 图用了 734 和 1,571 个，费用为 0.039 和 0.045 美元）。直接放大按每张输入图 1,120 个输入 token 计费，输出按实际返回的尺寸计；分层 SVG 使用相同的文本和图像输出价格。

转写按 Google 报告的 token 计费：音频为输入（每秒 25 token），转写文本为输出；`/v1/audio/transcriptions`（回复中的 `usage` 带有 `prompt_tokens` 和 `completion_tokens`，new-api 按 `p` 和 `c` 计费）和 Gemini 原生请求都是如此。一段 7 秒的音频用了 180 个输入和 18 个输出 token（0.00036 美元）。不用表达式而用倍率时：模型倍率 0.625，补全倍率 6。

2027 年 1 月 12 日起的 Gemini 4 提示缓存：Google 对所有 Gemini 4 模型的缓存写入按输入价的 1.25 倍计费，缓存读取仍为 0.05 倍（上表的 `cr` 价格已是输入价的 0.05 倍）。Gemini 的 `usageMetadata` 只报告缓存（读取）token，不报告写入 token，new-api 的 Gemini 处理也没有缓存写入计数（Gemini 渠道上 `cc` 始终为 0），所以写入的 token 按普通输入价计费：每个写入 token 最多比 Google 的收费少输入价的 0.25 倍。如果你的流量大量写入缓存，请调高 Gemini 4 模型的 `p` 价格来覆盖。

Gemini Omni 按任务计费，有三个价格字段：「输入 token 单价」「文本输出 token 单价」（含思考）和「视频输出 token 单价」（含音频的视频）。请求到达时，网关按请求的时长和分辨率预扣视频 token：360p 每秒 1,931，720p 5,792，1080p 8,688，4k 17,376。视频完成后按 Google 返回的用量结算三项。按 Google 对 `gemini-omni-1.2-flash` 的列表价：

```
tier("base", u("input_tokens") * 1.5 / 1000000 + u("output_tokens") * 9 / 1000000 + u("video_tokens") * 12 / 1000000)
```

`gemini-omni-1.1-flash` 已于 2026 年 12 月 10 日弃用：Google 按 1.2 的价格把它的请求转给 `gemini-omni-1.2-flash`，本插件也不再列出它（获取模型列表不含它，网关也拒绝为它设置任务价格）。仍发送该模型的客户端，可在渠道模型中保留 `gemini-omni-1.1-flash` 并设置模型重定向 `{"gemini-omni-1.1-flash": "gemini-omni-1.2-flash"}` 继续使用；这类请求按 `gemini-omni-1.2-flash` 的价格计费。

Lyria 由 Google 按首收费：截至 2026 年 12 月 7 日，`lyria-3-clip-preview` 每首 0.04 美元，`lyria-3-pro-preview` / `lyria-3.5` 每首 0.08 美元。这几个模型请按次（固定模型价格）定价，不按 token。

Lyria 音乐生成是单轮的。OpenAI 和 Claude 路由下，插件只发送最后一条用户消息（连同图片，系统提示放在前面）并要求输出音频；思考、工具、安全设置、停止词和 `max_tokens` 会被去掉。回复文本里是歌词和以 Markdown 链接给出的歌曲（链接文字为 `media`，地址为 `data:audio/mpeg;base64,...`）；Gemini 原生路由返回 Google 的原始回复，音频在 `inlineData` 里。`lyria-3-clip-preview` 固定生成 30 秒片段；Pro 模型生成几分钟的完整歌曲，时长可在提示里控制。

Gemini Decision 只有一个价格字段「输入 token 单价」，Google 不收输出 token 费用。纯文本输入时网关预扣请求的 UTF-8 字节数加格式余量，输入含媒体时预扣 262,144 token，最后按 Google 返回的 `usage.total_input_tokens` 结算。按 Google 列表价：`tier("base", u("input_tokens") * 0.1 / 1000000)`。

Gemini Omni 和 Gemini Decision 即使在自用模式下也需要设置任务价格。被拒绝的请求和失败的生成不计费。

## 示例

```bash
curl https://your-gateway.example.com/v1/chat/completions \
  -H "Authorization: Bearer $NEWAPI_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "gemini-3.1-flash-lite", "messages": [{"role": "user", "content": "写一首关于大海的俳句"}], "stream": true}'
```

Gemini 原生：

```bash
curl "https://your-gateway.example.com/v1beta/models/gemini-3.8-flash:generateContent" \
  -H "x-goog-api-key: $NEWAPI_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"contents": [{"role": "user", "parts": [{"text": "用一句话解释潮汐"}]}]}'
```

生成图像：

```bash
curl https://your-gateway.example.com/v1/images/generations \
  -H "Authorization: Bearer $NEWAPI_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "gemini-3.1-flash-lite-image", "prompt": "白色桌面上的一个红色小方块", "size": "1792x1024"}'
```

透明 PNG：

```bash
curl https://your-gateway.example.com/v1/images/generations \
  -H "Authorization: Bearer $NEWAPI_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "gemini-nano-banana-3", "prompt": "黄铜指南针游戏图标", "size": "1024x1024", "background": "transparent"}'
```

带词级时间戳和说话人的转写：

```bash
curl https://your-gateway.example.com/v1/audio/transcriptions \
  -H "Authorization: Bearer $NEWAPI_TOKEN" \
  -F model=gemini-transcribe-1 \
  -F file=@meeting.wav \
  -F response_format=verbose_json \
  -F "timestamp_granularities[]=word" \
  -F diarization=true
```

Gemini Omni 视频，然后查询状态并下载：

```bash
curl https://your-gateway.example.com/v1/videos \
  -H "Authorization: Bearer $NEWAPI_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "gemini-omni-1.2-flash", "prompt": "日落时海浪涌上黑沙滩", "seconds": 8, "resolution": "720p"}'

curl https://your-gateway.example.com/v1/videos/{task_id} \
  -H "Authorization: Bearer $NEWAPI_TOKEN"

curl -o video.mp4 https://your-gateway.example.com/v1/videos/{task_id}/content \
  -H "Authorization: Bearer $NEWAPI_TOKEN"
```

Gemini Decision：

```bash
curl https://your-gateway.example.com/v1beta/decisions \
  -H "Authorization: Bearer $NEWAPI_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "gemini-decision-2", "input": "我买的蓝色马克杯到货时裂了。", "questions": {"is_damaged": {"type": "noul", "instructions": "商品到货时是否损坏？"}}}'
```

```json
{"answers": {"is_damaged": {"type": "noul", "noul": 0.99, "confidence": 0.99}}, "usage": {"total_input_tokens": 100, "input_tokens_by_modality": [{"modality": "text", "tokens": 100}], "total_output_tokens": 0, "total_tokens": 100}}
```

## 经由另一个 New API 网关

另一个网关可以通过你的网关售卖这些模型。两个网关都安装本插件：

- 调用 Google 的网关按上文设置渠道。
- 另一个网关新建 **New API** 渠道（类型 60），Base URL 填第一个网关的地址，密钥填第一个网关的令牌，在「上游任务插件」中选择 `byaiden_gemini` 并添加模型。

文本请求作为普通请求经 New API 渠道转发，在每个网关按上文分别定价。Gemini Omni 发往第一个网关的 `POST /v1/videos`（令牌作 Bearer 密钥），在那里的 `GET /v1/videos/{id}` 查询，从 `GET /v1/videos/{id}/content` 下载；客户端可在外层网关使用 `/v1/videos` 或 `/v1/responses`。Gemini Decision 发往第一个网关的 `/byaiden_gemini/v1beta/decisions`。两个网关对 Gemini Omni 和 Gemini Decision 的预扣与结算方式相同：第一个网关完成的视频对象带有计费用的 `usage`（`input_tokens`、`output_tokens`、`video_tokens`），Decision 回复带有 `usage.total_input_tokens`，因此上面的表达式在两个网关按相同用量计费。`gemini-nano-banana-3` 的生图和 Gemini 原生请求也能经 New API 渠道转发，两个网关按相同价格扣除相同额度。New API 渠道不提供 `/v1/audio/transcriptions`（new-api 返回 `endpoint not supported`）；如需转写，请在第二个网关新建普通 OpenAI 渠道（类型 1），Base URL 填第一个网关的地址，密钥填其令牌，模型填转写模型。

## 上游为 OpenAI 兼容中转

上游是以 OpenAI 接口提供 Gemini 模型的中转时，把渠道设置「上游类型」设为「OpenAI 兼容中转」。Base URL 填中转的根地址（例如 `https://relay.example.com`，不带 `/v1`），密钥填中转的 Key，以 `Authorization: Bearer` 发送。默认的「Gemini 官方 API」与上文所述相同；API 版本和 `?key=` 两项设置只对它生效。中转渠道的 Base URL 留空或填 Google 地址时，保存会失败并给出提示。

| 客户端接口 | 发往中转的请求 |
| --- | --- |
| Gemini `generateContent`、`streamGenerateContent` | OpenAI `POST /v1/chat/completions`，客户端流式时也以流式请求；回复和流以 Gemini 格式返回 |
| OpenAI Chat Completions、OpenAI Responses | new-api 像在 Gemini API 上一样先转成 Gemini 请求，插件再以 OpenAI `POST /v1/chat/completions` 发出，客户端收到自己的格式 |
| Claude Messages | OpenAI `POST /v1/chat/completions`（new-api 自带的 Claude 转换） |
| Gemini `embedContent`、`batchEmbedContents` | OpenAI `POST /v1/embeddings`（文本输入） |
| OpenAI 向量、生成图像 | 原样发往 `POST /v1/embeddings` 和 `POST /v1/images/generations` |
| OpenAI 音频转写 | 上传原样发往 `POST /v1/audio/transcriptions`，按中转的 `usage` 计费 |
| 获取模型列表 | `GET /v1/models`，模型 ID 与中转列出的一致 |

模型名按渠道的上游模型发给中转，中转回复里的模型名原样传回。

中转渠道按中转返回的 OpenAI `usage` 计费：`prompt_tokens` 计为输入（其中 `cached_tokens` 计为缓存输入，`audio_tokens` 计为音频输入），`completion_tokens` 计为输出，含推理 token。流式请求会以 `stream_options.include_usage` 向中转索取用量；中转不返回用量时由 new-api 估算。上文的表达式变量同样适用，按中转向你收取的价格定价即可。

中转渠道不支持以下内容，请求在发出前即被拒绝（不计费）：Gemini Omni 和 Gemini Decision（不要把这些模型加到中转渠道；`/v1/videos` 和 `/v1beta/decisions` 会说明原因，经 `/v1/responses` 调用 Omni 时返回 `Invalid task protocol request`），以及（提示具体字段）Google 搜索、代码执行和 URL 上下文工具、经 `generateContent` 输出图像或音频（生图请用 `/v1/images/generations`）、缓存内容、Files API 引用、`responseLogprobs`、超过 4 个停止序列，以及 PNG、JPEG、WebP、GIF 图片、WAV、MP3 音频和 PDF 以外的媒体。`topK`、`safetySettings`、`taskType` 和 `title` 不会发送。思考预算按最接近的 `reasoning_effort` 发送（`0` 为 `none`，不超过 512 为 `minimal`，不超过 1,024 为 `low`，不超过 8,192 为 `medium`，更高为 `high`），对话历史中之前的思考内容不会回传。

## 限制

- OpenAI 向量只接受文本；图片、音频、视频或 PDF 请通过 Gemini `embedContent` 接口发给 `gemini-embedding-2`。
- 生成图像总是返回 base64 图片（`b64_json`），与 `response_format` 无关；不提供图像编辑（`/v1/images/edits`）。如需编辑图片，在 `generateContent` 上把图片和提示词一起发给 Gemini 图像模型。
- Claude Messages 和 OpenAI chat 请求不能用 `file_id` 引用文件；媒体请以 data URL 或公开 HTTPS URL 发送。
- 不提供语音合成（Gemini TTS 模型）和 Live API，因此也不提供 `gemini-transcribe-live-1`。
- `/v1/audio/transcriptions` 只返回 `json` 或 `verbose_json`；`text`、`srt` 和 `vtt` 会被拒绝，因为纯文本回复不带可计费的用量。
- Gemini Omni 1.2 可生成 3 到 15 秒；首尾帧视频最长 10 秒，默认 8 秒。输入图片为 JPEG 或 PNG，可用 data URL 或 base64；上传文件最大 20 MiB。不提供 Interactions API 的编辑、延长和多轮对话，Gemini Omni 也不接受视频或音频输入。
- Gemini Omni 视频由 Google 内联返回；15 秒 4k 视频较大，长时高分辨率视频下载失败时请调大网关的 `MAX_FILE_DOWNLOAD_MB`。付费层级下 Google 默认保留已完成视频 55 天。
- Gemini Decision 接受 1 到 1,000 个问题、2 到 255 个选项或打分等级，输入与问题合计 262,144 token。只接受 `model`、`input` 和 `questions`。媒体以 base64 `data` 或公开/签名 HTTPS `uri` 内联发送；Files API URI 会被拒绝，因为它指向网关自己 Google 账号里的文件。Decision 回复不保存，之后无法再次查询。
