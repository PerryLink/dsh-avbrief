<div align="center">

# dsh-avbrief

**面向 DSH 的零网络、零 Python 绑定本地音视频转写插件：桥接本机 ffmpeg 与 whisper.cpp / FunASR GGUF / sherpa-onnx，输出 `[HH:MM:SS.mmm]` REP v1 时间轴证据与 SRT 字幕**

> 适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **零捆绑二进制与零 Python 强制绑定**：不随包下载重型运行时或模型权重，直接通过 `media_probe` 探测并桥接本机已安装的 `ffmpeg` 与本地 ASR CLI（`FunASR GGUF`、`whisper.cpp`、`sherpa-onnx`）。
- **毫秒级时间戳与 REP v1 证据锚点**：通过 `media_transcribe` 与 `media_clip_quote` 生成 `[HH:MM:SS.mmm]` 时间轴与 `rep:v1:media:<sha256>@...` 引文锚点，让会议与访谈引语可回溯至原声。
- **说话人分段线索与 SRT 导出**：通过 `media_diarize_hints` 提供停顿与说话人切分线索，并用 `media_export_srt` 导出标准 `.srt` 字幕文件。
- **离线隐私与上下文保护**：声明 `network:none`，音视频文件全程留在本机，返回摘要严格受 `maxSummaryBytes` 上限截断。

## 快速开始

将插件安装到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-avbrief
```

在 DSH 对话中先调用 `media_probe` 检查媒体文件与本机 ASR CLI 可用性，再依次使用 `media_extract_audio`、`media_transcribe`、`media_clip_quote` 或 `media_export_srt` 完成转写与引文整理。

## 工具清单

| 工具名称 | 权限边界 | 说明 |
| :--- | :--- | :--- |
| `media_probe` | 本地只读 | 探测本地音视频时长、编码、声道及可用 `ffmpeg` / ASR CLI |
| `media_extract_audio` | 本地读写 | 调用本机 `ffmpeg` 提取标准化音轨供本地转写 |
| `media_transcribe` | 本地只读/CLI | 调用本机 `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` 离线转写并生成 REP v1 锚点 |
| `media_diarize_hints` | 本地只读 | 输出说话人分段与停顿切分线索，辅助会议纪要整理 |
| `media_clip_quote` | 本地只读 | 按时间戳窗口提取精确引语切片与 `rep:v1:media:<sha256>@...` 证据锚点 |
| `media_export_srt` | 本地写入 | 将带时间戳的转写结果导出为标准 `.srt` 字幕文件 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | 是否启用 `dsh-avbrief` 插件与音视频转写工具 |
| `preferredAsrEngine` | `string` | `funasr-gguf` | 优先探测并桥接的本地 ASR 引擎（`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`） |
| `maxSummaryBytes` | `number` | `8192` | 返回给 Agent 的结构化摘要最大字节数上限 |

## 安全与隔离边界

- **声明 `network:none`**：全部媒体探测、转写与字幕导出完全离线运行，不向云端 ASR 服务上传音频或文本。
- **本机 CLI 桥接边界**：仅调用本机已配置的 `ffmpeg` 与本地语音识别 CLI，不自动下载外部二进制或权重。
- **上下文体积控制**：受 `maxSummaryBytes` 约束，避免长转写原文撑爆对话上下文窗口。

## 更多文档与许可

- 详细配置与工具参考：[docs/configuration.md](docs/configuration.md)
- 市场展示文案：[docs/MARKET-zh.md](docs/MARKET-zh.md) · [docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与验收规范：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 许可协议：[LICENSE](LICENSE)
