# dsh-avbrief

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地音视频转写与 REP v1 证据锚点插件
<!-- /automd:compat -->

## 简介

`dsh-avbrief`是面向本地音视频转写与会议证据锚定的 DeepSeek Harness 纯离线插件。插件不捆绑 Python 或二进制模型，优先探测并桥接本机已安装的 `ffmpeg` 与 `whisper.cpp` / `FunASR GGUF` / `sherpa-onnx` CLI，为每条转写片段生成 `[HH:MM:SS.mmm]` 时间戳与 **REP v1 证据锚点**（`rep:v1:media:<sha256>@...`），并支持引语切片与 `.srt` 字幕导出。

## 快速上手

> **前置依赖自检（重要）**：本插件**不内置**任何 Python、音视频转码器或 ASR 模型权重。使用前请先确保本机 `PATH` 中已安装 `ffmpeg` 以及至少一个本地转写引擎（`whisper.cpp` / `FunASR GGUF` / `sherpa-onnx`）并备好对应模型权重文件。

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-avbrief
# 将 <name> 替换为 desktop 或 web
```

2. 在 Profile 中挂载 `cordis.patch.yml`：

```yaml
- insert:
    - id: perrylink-media-brief
      name: 'dsh-avbrief'
      config:
        enabled: true
        preferredAsrEngine: funasr-gguf
        maxSummaryBytes: 8192
```

3. **装完后第一句试试**：`帮我探测本机 ffmpeg 和本地语音转写引擎是否就绪`（调用 `media_probe` 自检依赖；就绪后再用 `media_transcribe` 生成带时间戳与 REP v1 锚点的转写文本，或通过 `media_export_srt` 导出字幕）。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **零 Python 强制绑定**：不内置大体积二进制或 Python 运行时，按需探测并调用本机 `ffmpeg`、`whisper.cpp`、`FunASR GGUF` 或 `sherpa-onnx` CLI。
- **REP v1 时间戳证据锚点**：每条转写片段携带 `[HH:MM:SS.mmm]` 时间戳与 `rep:v1:media:<sha256>@...` 锚点，可直接回溯原始音视频文件哈希与精确片段。
- **引语切片与字幕导出**：提供 `media_diarize_hints` 说话人分段线索、`media_clip_quote` 引语切片与 `media_export_srt` 标准 `.srt` 导出。
- **路径隔离与零外联**：`realpath` 锁定 `inputRoots` 防符号链接穿越，全程离线执行（`network:none`）。

## 工作原理

1. `media_probe` 校验媒体文件路径是否在允许的 `inputRoots` 内（经 `realpath` 解析），并检测本机可用 CLI。
2. 需要转码时由 `media_extract_audio` 调用 `ffmpeg` 提取标准音频，再由 `media_transcribe` 调用首选本地 ASR 引擎生成带时间戳与 SHA-256 锚点的结构化文本。
3. 后续可通过 `media_diarize_hints`、`media_clip_quote` 或 `media_export_srt` 提取分段线索、精确引语或 `.srt` 字幕。

## 命令、工具与界面

插件注册 6 个工具，无独立 Web UI 或 CLI 子命令：

| 工具名 | 权限 | 用途 |
| :--- | :--- | :--- |
| `media_probe` | 本地只读 | 探测媒体元信息与本机 `ffmpeg`/ASR CLI 可用性 |
| `media_extract_audio` | 本地读写 | 调用 `ffmpeg` 提取标准化音轨 |
| `media_transcribe` | 本地 CLI | 调用本地 ASR 引擎转写并生成时间戳与 REP v1 锚点 |
| `media_diarize_hints` | 本地只读 | 输出说话人切换与停顿分段线索 |
| `media_clip_quote` | 本地只读 | 按时间窗口提取引语切片与 REP v1 锚点 |
| `media_export_srt` | 本地写入 | 导出标准 `.srt` 字幕文件 |

## 配置

常用配置项：`enabled`、`preferredAsrEngine`（默认 `funasr-gguf`）、`maxSummaryBytes`（默认 `8192`）。

完整配置与工具参考见 [配置与工具参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **声明权限**：`filesystem:read`、`filesystem:write`、`process:local-asr-cli`、`network:none`。
- **路径穿越防护**：所有读写路径均经 `realpath` 校验并锁定在允许目录内，拒绝符号链接逃逸。
- **外部 CLI 依赖**：转写与抽轨依赖本机自行安装的 `ffmpeg` 及至少一个支持的本地 ASR CLI；未安装时 `media_probe` 会明确提示缺口。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **切换本地 ASR 引擎**：将 `preferredAsrEngine` 调整为 `whisper.cpp` 或 `sherpa-onnx` 以匹配本机已部署的权重格式。
- **与研究/核验工作流联动**：将 `rep:v1:media:<sha256>@...` 锚点直接引用到会议纪要或研究报告中，便于后续核验原始音视频出处。

## FAQ

**插件会自动从网络下载 Whisper 或 FunASR 模型吗？**
不会。插件声明 `network:none`，全程离线，仅桥接本机已经准备好的 `ffmpeg` 与本地 ASR CLI。

**为什么不把 Python 和模型打包进 npm 包？**
打包原生依赖或大体积模型会触发 `pnpm` 构建脚本拦截并拖慢安装；保持零运行时依赖与纯本地 CLI 桥接更稳定也更易跨平台维护。

## 生态与互操作

`dsh-avbrief` 属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，生成的 REP v1 证据锚点可与 `dsh-claim-verify`、`dsh-research-core` 等研究核验插件互操作。

## 开发与许可证

本地全量验证（类型检查、单元测试与 G1–G8 静态门禁）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
