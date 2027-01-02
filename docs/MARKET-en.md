# Media Brief (`dsh-avbrief`)

> **Zero bundled Python · Local offline transcription · REP v1 millisecond timestamp anchors**

`dsh-avbrief` brings a local-first audio/video transcription and quote-anchoring workflow to DeepSeek Harness (DSH). With zero bundled Python runtimes or binaries, it bridges locally installed `ffmpeg` and `whisper.cpp`, `FunASR GGUF`, or `sherpa-onnx` to produce `[HH:MM:SS.mmm]` timestamped quotes, REP v1 evidence anchors, and `.srt` subtitles.

## What It Solves

- **Unverifiable interview or meeting quotes**: `media_clip_quote` binds extracted passages to `rep:v1:media:<sha256>@...` anchors so reviewers can verify every quote against the original media timeline.
- **Cloud ASR privacy exposure**: Declared `network:none`; audio files and transcripts stay strictly on the local machine without uploading to cloud transcription services.
- **Heavy runtime bloat**: Ships zero bundled binaries; `media_probe` detects local `ffmpeg` and ASR CLIs on demand.

## Key Capabilities (6 Tools)

1. `media_probe` (read-only): Inspects media duration, codec, channels, and available local `ffmpeg` / ASR CLIs.
2. `media_extract_audio` (read/write): Extracts normalized audio tracks via local `ffmpeg`.
3. `media_transcribe` (read-only/CLI): Runs offline transcription via local `FunASR GGUF`, `whisper.cpp`, or `sherpa-onnx` with `[HH:MM:SS.mmm]` and REP v1 anchors.
4. `media_diarize_hints` (read-only): Produces speaker-turn and pause segmentation hints for meeting summaries.
5. `media_clip_quote` (read-only): Extracts exact quote slices with `rep:v1:media:<sha256>@...` anchors.
6. `media_export_srt` (write): Exports standard `.srt` subtitle files.

## Security & Permission Boundaries

- **Network**: `network:none` — zero outbound network requests.
- **Process**: `process:local-asr-cli` — bridges only locally installed `ffmpeg` and ASR CLIs; never downloads model weights automatically.
- **Context budget**: Bounded by `maxSummaryBytes` (default `8192`) to protect the agent context window.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-avbrief
```

See [configuration.md](configuration.md) for full configuration and tool details.
