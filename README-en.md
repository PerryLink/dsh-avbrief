# dsh-avbrief

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline local A/V transcription & REP v1 anchoring
<!-- automd:compat -->

## Overview

`dsh-avbrief` (Cordis Row ID: `perrylink-media-brief`) is an offline DeepSeek Harness plugin for local audio/video transcription and timestamped evidence anchoring. Without bundling Python or model binaries, it detects and bridges locally installed `ffmpeg` plus `whisper.cpp`, `FunASR GGUF`, or `sherpa-onnx` CLIs, producing `[HH:MM:SS.mmm]` timestamps, **REP v1 evidence anchors** (`rep:v1:media:<sha256>@...`), quote clips, and `.srt` subtitles.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <profile> add dsh-avbrief
```

2. Mount `cordis.patch.yml` in your profile:

```yaml
- insert:
    - id: perrylink-media-brief
      name: 'dsh-avbrief'
      config:
        enabled: true
        preferredAsrEngine: funasr-gguf
        maxSummaryBytes: 8192
```

3. Run `media_probe` to inspect local `ffmpeg` and ASR CLI availability, transcribe with `media_transcribe`, and export `.srt` subtitles via `media_export_srt`.

## Core Capabilities

- **Zero bundled Python or binaries (G4)**: Bridges locally installed `ffmpeg` and `whisper.cpp` / `FunASR GGUF` / `sherpa-onnx` CLIs with zero runtime npm dependencies.
- **REP v1 timestamp evidence anchors**: Attaches `[HH:MM:SS.mmm]` timestamps and `rep:v1:media:<sha256>@...` anchors to every transcript segment for verifiable provenance.
- **Speaker hints, quote clips & SRT export**: Includes `media_diarize_hints`, `media_clip_quote`, and `media_export_srt`.
- **Path isolation & offline execution (G7)**: Enforces `realpath`-checked `inputRoots` to block symlink traversal and runs fully offline (`network:none`).

## How It Works

1. `media_probe` validates media paths against `realpath`-locked `inputRoots` and detects installed local CLIs.
2. `media_extract_audio` invokes `ffmpeg` when audio normalization is needed, and `media_transcribe` runs the preferred local ASR CLI to emit timestamped, SHA-256-anchored segments.
3. Downstream tools (`media_diarize_hints`, `media_clip_quote`, `media_export_srt`) produce speaker-turn hints, bounded quote excerpts, or `.srt` subtitle files.

## Commands, Tools & UI

This plugin registers 6 tools and provides no standalone web UI or CLI subcommands:

| Tool | Access | Purpose |
| :--- | :--- | :--- |
| `media_probe` | Local read | Inspect media metadata and available local `ffmpeg`/ASR CLIs |
| `media_extract_audio` | Local read/write | Extract normalized audio tracks via `ffmpeg` |
| `media_transcribe` | Local CLI | Transcribe locally with `[HH:MM:SS.mmm]` timestamps and REP v1 anchors |
| `media_diarize_hints` | Local read | Generate speaker-turn and pause segmentation hints |
| `media_clip_quote` | Local read | Extract exact quote windows with REP v1 evidence anchors |
| `media_export_srt` | Local write | Export standard `.srt` subtitle files |

## Configuration

Key options: `enabled`, `preferredAsrEngine` (default `funasr-gguf`), and `maxSummaryBytes` (default `8192`).

See [Configuration & Tool Reference](docs/configuration.md) for the full schema and tool details.

## Security Boundaries, Permissions & Known Limitations

- **Declared permissions**: `filesystem:read`, `filesystem:write`, `process:local-asr-cli`, `network:none`.
- **Symlink & traversal protection**: All file paths are resolved with `realpath` and restricted to configured `inputRoots`.
- **Local CLI prerequisite**: Transcription and extraction require locally installed `ffmpeg` and at least one supported ASR CLI; `media_probe` reports missing tools explicitly.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Switch local ASR engine**: Set `preferredAsrEngine` to `whisper.cpp` or `sherpa-onnx` to match your local model setup.
- **Evidence-backed notes**: Embed `rep:v1:media:<sha256>@...` anchors directly in research notes or meeting summaries for verifiable quote lookup.

## FAQ

**Does the plugin download Whisper or FunASR weights automatically?**
No. It runs strictly offline (`network:none`) and only invokes `ffmpeg` and ASR binaries already present on your machine.

**Why not bundle Python or native ASR binaries inside the npm package?**
Bundling native builds or large weights triggers `pnpm` build-script blocks and slows installation; bridging local CLIs keeps installs clean and cross-platform.

## Ecosystem & Interoperability

`dsh-avbrief` is part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family and emits REP v1 anchors compatible with `dsh-claim-verify` and `dsh-research-core`.

## Development & License

Run the full local verification suite (typecheck, tests, and G1–G8 static gate):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
