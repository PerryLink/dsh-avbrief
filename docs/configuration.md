# dsh-avbrief 配置与工具参考

本文件收录 `dsh-avbrief`（Cordis Row ID：`perrylink-media-brief`）的完整配置项、安全边界与 6 个工具说明。

## 插件配置（`cordis.patch.yml`）

```yaml
- insert:
    - id: perrylink-media-brief
      name: 'dsh-avbrief'
      config:
        enabled: true
        preferredAsrEngine: funasr-gguf
        maxSummaryBytes: 8192
```

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | 是否启用本插件。 |
| `preferredAsrEngine` | `string` | `funasr-gguf` | 优先探测并桥接的本地语音识别引擎 CLI（支持 `funasr-gguf`、`whisper.cpp`、`sherpa-onnx`）。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回摘要的最大字节数上限，用于控制上下文体积（G8）。 |

## 工具清单（6 个）

| 工具名 | 访问权限 | 说明 |
| :--- | :--- | :--- |
| `media_probe` | 本地只读 | 探测本地音视频文件的时长、编码、声道与可用 ASR/ffmpeg CLI。 |
| `media_extract_audio` | 本地读写 | 调用本机 `ffmpeg` 提取标准化音轨供本地转写。 |
| `media_transcribe` | 本地只读/CLI | 调用本机 `whisper.cpp`、`FunASR GGUF` 或 `sherpa-onnx` 执行离线转写并生成 `[HH:MM:SS.mmm]` 时间戳与 REP v1 锚点。 |
| `media_diarize_hints` | 本地只读 | 输出说话人分段与停顿切分线索，辅助会议纪要整理。 |
| `media_clip_quote` | 本地只读 | 按时间戳窗口提取精确引语切片及 `rep:v1:media:<sha256>@...` 证据锚点。 |
| `media_export_srt` | 本地写入 | 将带时间戳的转写结果导出为标准 `.srt` 字幕文件。 |
