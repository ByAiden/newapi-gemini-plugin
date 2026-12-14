// gemini-nano-banana-3 image options and gemini-transcribe-1 transcription: node --test test/
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.utils = { unixNow: () => 1794000000, uuid: () => "00000000-0000-4000-8000-000000000000" };

const plugin = await import("../plugin.js");
const { meta, convertRequest, convertResponse, imageShape, isExtendedImageModel, isTranscribeModel, transcriptionRequest } = plugin;

const BASE = "https://generativelanguage.googleapis.com";
const ctx = (path, extra) => Object.assign({ baseUrl: BASE, path: path, config: {} }, extra || {});
const ok = (body) => ({ status: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const NB3 = "gemini-nano-banana-3";
const STT = "gemini-transcribe-1";

function deepFreeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

const wavForm = (fields, files) => ({
  fields: Object.assign({ model: STT }, fields || {}),
  files: files || [{ field: "file", filename: "clip.wav", contentType: "audio/wav", size: 1000 }],
});

test("gemini-nano-banana-3 is declared; other image models keep their limits", () => {
  assert.ok(meta.models.includes(NB3));
  assert.ok(isExtendedImageModel(NB3));
  assert.ok(isExtendedImageModel("gemini-nano-banana-3-preview"));
  for (const m of ["gemini-nano-banana-2.1", "gemini-3.1-flash-image", "gemini-nano-banana-3.1"]) assert.ok(!isExtendedImageModel(m), m);
});

test("gemini-nano-banana-3: output tier follows the pixel area, up to 8K, and the extra aspect ratios", () => {
  // The 1K, 2K, 4K and 8K sizes of Google's table for several ratios.
  const cases = [
    ["1024x1024", "1:1", ""], ["2048x2048", "1:1", "2K"], ["4096x4096", "1:1", "4K"], ["8192x8192", "1:1", "8K"],
    ["352x2816", "1:8", ""], ["704x5632", "1:8", "2K"], ["1408x11264", "1:8", "4K"], ["2816x22528", "1:8", "8K"],
    ["2048x512", "4:1", ""], ["4096x1024", "4:1", "2K"], ["16384x4096", "4:1", "8K"],
    ["1344x756", "16:9", ""], ["2720x1530", "16:9", "2K"], ["5440x3060", "16:9", "4K"], ["10880x6120", "16:9", "8K"],
    ["1536x1024", "3:2", "2K"], ["1792x1024", "16:9", "2K"],
  ];
  for (const [size, ratio, tier] of cases) assert.deepEqual(imageShape(size, undefined, true), { aspectRatio: ratio, imageSize: tier }, size);
  assert.deepEqual(imageShape("1:8", "8k", true), { aspectRatio: "1:8", imageSize: "8K" });
  assert.deepEqual(imageShape(undefined, "4k", true), { aspectRatio: "1:1", imageSize: "4K" });
  assert.deepEqual(imageShape("1024x1024", "hd", true), { aspectRatio: "1:1", imageSize: "2K" });
  // Other models: unchanged rules, no 8K, no 1:8.
  assert.throws(() => imageShape("1:8"), /not supported/);
  assert.throws(() => imageShape("1024x1024", "8k"), /8K output needs gemini-nano-banana-3/);
  assert.deepEqual(imageShape("8192x8192"), { aspectRatio: "1:1", imageSize: "4K" });
});

test("gemini-nano-banana-3: transparent background on /v1/images/generations", () => {
  const body = deepFreeze({ model: NB3, prompt: "a brass compass icon", size: "1024x1024", background: "transparent", output_format: "png" });
  const out = convertRequest(ctx("/v1/images/generations"), deepFreeze({ body: body, model: NB3, stream: false }));
  assert.equal(out.path, "/v1beta/models/gemini-nano-banana-3:generateContent");
  assert.deepEqual(out.body.generationConfig, { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1", background: "TRANSPARENT" } });
  const opaque = convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "opaque", size: "8192x8192" }, model: NB3 });
  assert.deepEqual(opaque.body.generationConfig.imageConfig, { aspectRatio: "1:1", imageSize: "8K", background: "OPAQUE" });
  const auto = convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "auto" }, model: NB3 });
  assert.deepEqual(auto.body.generationConfig.imageConfig, { aspectRatio: "1:1" });
  assert.throws(() => convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "transparent", output_format: "jpeg" }, model: NB3 }), /output_format must be png/);
  assert.throws(() => convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "green" }, model: NB3 }), /auto, transparent or opaque/);
  assert.throws(() => convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "transparent" }, model: "gemini-nano-banana-2.1" }), /needs gemini-nano-banana-3/);
  // Opaque or auto on the other models: they are opaque anyway, the request is unchanged.
  const old = convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "opaque" }, model: "gemini-nano-banana-2.1" });
  assert.deepEqual(old.body.generationConfig.imageConfig, { aspectRatio: "1:1" });
});

test("gemini-nano-banana-3: a transparent PNG reply keeps OpenAI Images usage for img_o pricing", () => {
  const state = convertRequest(ctx("/v1/images/generations"), { body: { prompt: "x", background: "transparent" }, model: NB3 }).state;
  const reply = {
    candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { inlineData: { mimeType: "image/png", data: "iVBORw0KGgo=" } }] }, finishReason: "STOP" }],
    usageMetadata: { promptTokenCount: 9, candidatesTokenCount: 1120, thoughtsTokenCount: 150, totalTokenCount: 1279,
      promptTokensDetails: [{ modality: "TEXT", tokenCount: 9 }], candidatesTokensDetails: [{ modality: "IMAGE", tokenCount: 1120 }] },
  };
  const out = convertResponse(ctx("/v1/images/generations", { state: state }), ok(reply));
  assert.deepEqual(out.body.data, [{ b64_json: "iVBORw0KGgo=" }]);
  assert.deepEqual(out.body.usage, {
    input_tokens: 9, output_tokens: 1270, total_tokens: 1279,
    input_tokens_details: { text_tokens: 9, image_tokens: 0 },
    output_tokens_details: { text_tokens: 0, image_tokens: 1120, reasoning_tokens: 150 },
  });
});

test("gemini-transcribe-1 is declared; the Live model is not", () => {
  assert.ok(meta.models.includes(STT));
  assert.ok(isTranscribeModel(STT));
  assert.ok(isTranscribeModel("gemini-3.5-transcribe"));
  assert.ok(!isTranscribeModel("gemini-transcribe-live-1"));
  assert.ok(!isTranscribeModel("gemini-3.8-flash"));
});

test("transcription: the uploaded file goes inline with the transcription settings", () => {
  const form = deepFreeze(wavForm({ language: "en-US", response_format: "verbose_json", "timestamp_granularities[]": ["word", "segment"], diarization: "true", custom_vocabulary: ["Gemini", "Kubernetes"] }));
  const out = convertRequest(ctx("/v1/audio/transcriptions"), deepFreeze({ form: form, model: STT, stream: false }));
  assert.equal(out.path, "/v1beta/models/gemini-transcribe-1:generateContent");
  assert.equal(out.stream, false);
  assert.deepEqual(out.body, {
    contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: { $file: "file", encoding: "base64" } } }] }],
    generationConfig: { audioTranscriptionConfig: { languageCodes: ["en-US"], customVocabulary: ["Gemini", "Kubernetes"], wordTimestamp: true, diarization: true } },
  });
  assert.deepEqual(out.state, { kind: "transcribe", format: "verbose_json", language: "en-US", words: true, segments: true });
  // Plain request: no generationConfig at all.
  const plain = convertRequest(ctx("/v1/audio/transcriptions"), { form: wavForm(), model: STT });
  assert.deepEqual(plain.body, { contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: { $file: "file", encoding: "base64" } } }] }] });
  // API version setting applies.
  assert.equal(convertRequest(ctx("/v1/audio/transcriptions", { config: { apiVersion: "v1alpha" } }), { form: wavForm(), model: STT }).path, "/v1alpha/models/gemini-transcribe-1:generateContent");
});

test("transcription: smart mode, source text, vocabulary as a JSON array, audio types", () => {
  const smart = transcriptionRequest(wavForm({ mode: "smart", source_text: "Dear team," }), STT);
  assert.deepEqual(smart.body.generationConfig.audioTranscriptionConfig, { mode: "SMART", sourceText: "Dear team," });
  const json = transcriptionRequest(wavForm({ custom_vocabulary: "[\"BigQuery\", \" \", \"Vertex\"]" }), STT);
  assert.deepEqual(json.body.generationConfig.audioTranscriptionConfig, { customVocabulary: ["BigQuery", "Vertex"] });
  const types = [
    [{ filename: "a.mp3", contentType: "application/octet-stream" }, "audio/mp3"],
    [{ filename: "a.m4a", contentType: "" }, "audio/m4a"],
    [{ filename: "blob", contentType: "audio/x-wav" }, "audio/wav"],
    [{ filename: "a.flac", contentType: "audio/flac" }, "audio/flac"],
    [{ filename: "a.webm", contentType: "audio/webm;codecs=opus" }, "audio/webm"],
  ];
  for (const [file, mime] of types) {
    const out = transcriptionRequest(wavForm({}, [Object.assign({ field: "file", size: 1 }, file)]), STT);
    assert.equal(out.body.contents[0].parts[0].inlineData.mimeType, mime, file.filename);
  }
});

test("transcription: invalid requests are refused before anything is sent", () => {
  const bad = [
    [wavForm(), "gemini-3.8-flash", /Gemini transcription model/],
    [wavForm(), "gemini-transcribe-live-1", /Gemini transcription model/],
    [wavForm({ prompt: "x" }), STT, /form field prompt is not supported/],
    [wavForm({ temperature: "0" }), STT, /form field temperature/],
    [wavForm({ response_format: "srt" }), STT, /json or verbose_json/],
    [wavForm({ response_format: "text" }), STT, /json or verbose_json/],
    [wavForm({ "timestamp_granularities[]": "sentence" }), STT, /word or segment/],
    [wavForm({ mode: "smart", "timestamp_granularities[]": "word" }), STT, /cannot be combined/],
    [wavForm({ mode: "smart", diarization: "true" }), STT, /cannot be combined/],
    [wavForm({ source_text: "x" }), STT, /needs mode smart/],
    [wavForm({ mode: "smart", source_text: "x".repeat(65537) }), STT, /64 KiB/],
    [wavForm({ mode: "fast" }), STT, /verbatim or smart/],
    [wavForm({ diarization: "yes" }), STT, /true or false/],
    [wavForm({ language: "english please" }), STT, /BCP-47/],
    [wavForm({ custom_vocabulary: Array.from({ length: 1001 }, (_, i) => "t" + i) }), STT, /at most 1000 terms/],
    [wavForm({}, []), STT, /exactly one audio file/],
    [wavForm({}, [{ field: "file", filename: "a.wav" }, { field: "file", filename: "b.wav" }]), STT, /exactly one audio file/],
    [wavForm({}, [{ field: "file", filename: "a.txt", contentType: "text/plain" }]), STT, /WAV, MP3/],
    [undefined, STT, /multipart/],
  ];
  for (const [form, model, pattern] of bad) {
    assert.throws(() => convertRequest(ctx("/v1/audio/transcriptions"), { form: form, model: model }), pattern, String(pattern));
  }
  // Exactly 1000 terms is fine.
  assert.equal(transcriptionRequest(wavForm({ custom_vocabulary: Array.from({ length: 1000 }, (_, i) => "t" + i) }), STT).body.generationConfig.audioTranscriptionConfig.customVocabulary.length, 1000);
});

const DIARIZED = {
  candidates: [{
    content: { role: "model", parts: [
      { text: "Hello there.", audioTranscription: { text: "Hello there.", speakerLabel: "spk:0", languageCode: "en", words: [{ word: "Hello", startOffset: "0.100s", endOffset: "0.400s" }, { word: "there.", startOffset: "0.450s", endOffset: "0.900s" }] } },
      { text: "Hi.", audioTranscription: { text: "Hi.", speakerLabel: "spk:1", languageCode: "en", words: [{ word: "Hi.", startOffset: "1.200s", endOffset: "1.500s" }] } },
    ] },
    finishReason: "STOP",
  }],
  usageMetadata: { promptTokenCount: 40, candidatesTokenCount: 6, totalTokenCount: 46, promptTokensDetails: [{ modality: "AUDIO", tokenCount: 40 }], candidatesTokensDetails: [{ modality: "TEXT", tokenCount: 6 }] },
  modelVersion: "gemini-transcribe-1",
};

test("transcription reply: OpenAI json with token usage new-api bills as prompt and completion tokens", () => {
  const state = { kind: "transcribe", format: "json", language: "", words: false, segments: false };
  const out = convertResponse(deepFreeze(ctx("/v1/audio/transcriptions", { state: state })), deepFreeze(ok(DIARIZED)));
  assert.deepEqual(out, {
    body: { text: "Hello there. Hi.", usage: { type: "tokens", input_tokens: 40, output_tokens: 6, total_tokens: 46, prompt_tokens: 40, completion_tokens: 6 } },
    contentType: "application/json",
  });
});

test("transcription reply: verbose_json with words, speakers and segments", () => {
  const state = { kind: "transcribe", format: "verbose_json", language: "", words: true, segments: true };
  const out = convertResponse(ctx("/v1/audio/transcriptions", { state: state }), ok(DIARIZED)).body;
  assert.equal(out.task, "transcribe");
  assert.equal(out.language, "en");
  assert.equal(out.duration, 1.5);
  assert.equal(out.text, "Hello there. Hi.");
  assert.deepEqual(out.words, [
    { word: "Hello", start: 0.1, end: 0.4, speaker: "spk:0" },
    { word: "there.", start: 0.45, end: 0.9, speaker: "spk:0" },
    { word: "Hi.", start: 1.2, end: 1.5, speaker: "spk:1" },
  ]);
  assert.deepEqual(out.segments, [
    { id: 0, text: "Hello there.", start: 0.1, end: 0.9, speaker: "spk:0" },
    { id: 1, text: "Hi.", start: 1.2, end: 1.5, speaker: "spk:1" },
  ]);
  assert.equal(out.usage.completion_tokens, 6);
  // Without word timestamps and diarization verbose_json has no words or segments.
  const plain = convertResponse(ctx("/v1/audio/transcriptions", { state: { kind: "transcribe", format: "verbose_json", language: "en-US", words: false, segments: false } }), ok(DIARIZED)).body;
  assert.equal(plain.words, undefined);
  assert.equal(plain.segments, undefined);
  assert.equal(plain.language, "en-US");
});

test("transcription reply: silence, errors and blocked prompts", () => {
  const state = { kind: "transcribe", format: "json", language: "", words: false, segments: false };
  const silent = convertResponse(ctx("/v1/audio/transcriptions", { state: state }), ok({ candidates: [{ content: { parts: [] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 25, totalTokenCount: 25 } }));
  assert.deepEqual(silent.body, { text: "", usage: { type: "tokens", input_tokens: 25, output_tokens: 0, total_tokens: 25, prompt_tokens: 25, completion_tokens: 0 } });
  const error = { status: 400, headers: { "Content-Type": "application/json" }, body: "{\"error\":{\"code\":400,\"message\":\"bad audio\"}}" };
  assert.deepEqual(convertResponse(ctx("/v1/audio/transcriptions", { state: state }), error), { body: error.body, contentType: "application/json" });
  assert.equal(convertResponse(ctx("/v1/audio/transcriptions", { state: state }), ok({ promptFeedback: { blockReason: "OTHER" } })).error.status, 400);
});

test("pass-through body: unconverted OpenAI chat and Responses bodies are refused, Gemini bodies go on", () => {
  for (const [path, body] of [["/v1/chat/completions", { model: "m", messages: [{ role: "user", content: "hi" }] }], ["/v1/responses", { model: "m", input: "hi" }]]) {
    assert.throws(() => convertRequest(ctx(path), { body: body, model: "gemini-3.8-flash", stream: false }), /pass-through body/);
  }
  const gemini = { contents: [{ role: "user", parts: [{ text: "hi" }] }] };
  assert.deepEqual(convertRequest(ctx("/v1/chat/completions"), { body: gemini, model: "gemini-3.8-flash", stream: false }), { body: gemini, stream: false, nativeResponse: true });
});

test("relay upstream: transcription goes to the relay's /v1/audio/transcriptions as it came", () => {
  const relay = ctx("/v1/audio/transcriptions", { baseUrl: "https://relay.example.com", config: { upstreamType: "openai" } });
  const form = deepFreeze({ fields: { model: "whisper-gemini", response_format: "verbose_json", prompt: "kept" }, files: [{ field: "file", filename: "a.wav", contentType: "audio/wav", size: 10 }] });
  const out = convertRequest(deepFreeze(relay), deepFreeze({ form: form, model: "whisper-gemini", stream: false }));
  assert.deepEqual(out, {
    form: { fields: { model: "whisper-gemini", response_format: "verbose_json", prompt: "kept" }, files: [{ field: "file", from: "file" }] },
    path: "/v1/audio/transcriptions",
    stream: false,
    nativeResponse: true,
    state: { kind: "relay_pass" },
  });
});
