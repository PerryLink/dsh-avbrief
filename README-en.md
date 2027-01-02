<div align="center">

# dsh-avbrief

**Zero-network, zero-bundled-Python local audio/video transcription plugin for DSH: bridges local ffmpeg with whisper.cpp / FunASR GGUF / sherpa-onnx for `[HH:MM:SS.mmm]` REP v1 anchors and SRT export**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Key Features

- **Zero bundled binaries or Python runtime**: Detects and bridges locally installed `ffmpeg` and local ASR CLIs (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) on demand via `media_probe`.
- **Millisecond timestamps & REP v1 evidence anchors**: `media_transcribe` and `media_clip_quote` anchor passages to `[HH:MM:SS.mmm]` timestamps and `rep:v1:media:<sha256>@...` identifiers for verifiable citations.
- **Speaker hints & SRT export**: Generates speaker-turn segmentation hints via `media_diarize_hints` and exports standard `.srt` subtitles via `media_export_srt`.
- **Offline privacy & bounded context**: Declared `network:none`; audio never leaves the local machine and summaries are capped by `maxSummaryBytes`.

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

In a DSH session, run `media_probe` to inspect media metadata and available local CLIs, then use `media_extract_audio`, `media_transcribe`, `media_clip_quote`, or `media_export_srt`.

## Tool Reference

| Tool | Boundary | Description |
| :--- | :--- | :--- |
| `media_probe` | Local read-only | Inspects duration, codec, channels, and available local `ffmpeg` / ASR CLIs |
| `media_extract_audio` | Local read/write | Extracts normalized audio tracks using local `ffmpeg` |
| `media_transcribe` | Local read-only/CLI | Runs offline transcription via `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` with REP v1 anchors |
| `media_diarize_hints` | Local read-only | Produces speaker-turn and pause segmentation hints for meeting notes |
| `media_clip_quote` | Local read-only | Extracts exact quote slices with `rep:v1:media:<sha256>@...` evidence anchors |
| `media_export_srt` | Local write | Exports timestamped transcripts to standard `.srt` subtitle files |

## Configuration

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Enables or disables the `dsh-avbrief` plugin tools |
| `preferredAsrEngine` | `string` | `funasr-gguf` | Preferred local ASR CLI to probe and bridge (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte size for structured summaries returned to the agent |

## Security & Isolation

- **Declared `network:none`**: Probing, transcription, and subtitle export run completely offline without uploading audio to cloud APIs.
- **Local CLI boundary**: Bridges only locally configured `ffmpeg` and ASR CLIs; never downloads external binaries or weights.
- **Bounded summaries**: Enforces `maxSummaryBytes` so long transcripts never flood the agent context window.

## Documentation & License

- Configuration reference: [docs/configuration.md](docs/configuration.md)
- Market copy: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Screenshot storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: [LICENSE](LICENSE)
