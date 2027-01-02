# 音视频本地转写与时间戳证据（`dsh-avbrief`）

> **零 Python 强制绑定 · 本机离线转写 · REP v1 毫秒级时间轴证据锚点**

`dsh-avbrief` 为 DeepSeek Harness（DSH）提供纯本地的音视频转写与引文溯源工作流：无需内置重型 Python 运行时，直接桥接本机已安装的 `ffmpeg` 与 `whisper.cpp` / `FunASR GGUF` / `sherpa-onnx`，将会议录音、访谈与视频整理为带 `[HH:MM:SS.mmm]` 时间戳的引文切片与 `.srt` 字幕。

## 解决什么问题

- **引文无法回溯原话**：转写稿件经 `media_clip_quote` 自动绑定 `rep:v1:media:<sha256>@...` 证据锚点，核对纪要或访谈引语时可秒级定位原声位置。
- **云端转写隐私顾虑**：核心管线声明 `network:none`，音视频文件与转写文本全程留在本地，不上传至任何外部 ASR API。
- **环境臃肿难维护**：零捆绑二进制与 Python 依赖，经 `media_probe` 自动探测本机可用的 `ffmpeg` 与本地 ASR CLI。

## 核心能力（6 个工具）

1. `media_probe`（只读）：探测本地音视频时长、编码、声道及本机可用 `ffmpeg` / ASR CLI。
2. `media_extract_audio`（读写）：调用本机 `ffmpeg` 提取标准化音轨。
3. `media_transcribe`（只读/CLI）：调用本机 `FunASR GGUF`、`whisper.cpp` 或 `sherpa-onnx` 执行离线转写并生成 `[HH:MM:SS.mmm]` 与 REP v1 锚点。
4. `media_diarize_hints`（只读）：生成说话人分段与停顿切分线索，辅助会议纪要整理。
5. `media_clip_quote`（只读）：按时间戳窗口提取精确引语切片与证据锚点。
6. `media_export_srt`（写入）：导出标准 `.srt` 字幕文件。

## 安全与权限边界

- **网络边界**：`network:none`，不发起外部网络请求。
- **进程边界**：`process:local-asr-cli`，仅调用本机配置的 `ffmpeg` 与本地 ASR CLI，不下载远程权重。
- **上下文保护**：受 `maxSummaryBytes`（默认 `8192`）约束，避免长转写原文撑爆上下文窗口。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-avbrief
```

完整配置说明见 [configuration.md](configuration.md)。
