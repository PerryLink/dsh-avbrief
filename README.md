# dsh-avbrief（本地音视频转写与时间戳证据锚点）

> **npm 包名**：`dsh-avbrief` · **Cordis Row ID**：`perrylink-media-brief` · **Wave 3 (P1)**

## 能力边界与安全模型
- 零 Python 强制绑定（G4），优先探测并桥接本机 `ffmpeg` + `whisper.cpp` / `FunASR GGUF` / `sherpa-onnx` CLI。
- 每条转写片段携带 `[HH:MM:SS.mmm]` 时间戳与 **REP v1 证据锚点**（`rep:v1:media:<sha256>@...`），支持引语切片与 `.srt` 导出。
- `realpath` 锁定 `inputRoots`，防符号链接穿越（G7）。

## 工具清单（6 个）
`media_probe` · `media_extract_audio` · `media_transcribe` · `media_diarize_hints` · `media_clip_quote` · `media_export_srt`
