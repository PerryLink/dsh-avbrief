# `dsh-avbrief` 截图分镜与本机实拍计划

> **状态**：分镜草案已就绪（待本机实拍）。在真实 `1440×900` PNG 落盘前，11 语 README 严禁嵌入占位 `<img>`。

## 实拍归档路径（`C:\dshcap\`）

- 输出目录：`C:\dshcap\dsh-avbrief\`
- 分辨率与格式：`1440×900` PNG（浅色主题优先，脱敏测试音频与路径，不含真实姓名/隐私录音）

## 3 幕核心分镜

| 序号 | 目标文件名 | 场景与镜头焦点 | 脱敏与验收要点 |
| :---: | :--- | :--- | :--- |
| 01 | `01-media-probe-and-asr-detect.png` | 在 DSH 对话中调用 `media_probe` 探测合成测试音频及本机 `ffmpeg` / `FunASR GGUF` / `whisper.cpp` 可用状态 | 路径脱敏为示例目录；清晰展示 `network:none` 与可用引擎列表 |
| 02 | `02-transcribe-rep-anchors.png` | 调用 `media_transcribe` 与 `media_clip_quote`，展示 `[HH:MM:SS.mmm]` 时间戳与 `rep:v1:media:<sha256>@...` 证据锚点 | 使用合成会议样本；确认摘要受 `maxSummaryBytes` 截断且无乱码 |
| 03 | `03-export-srt-and-config.png` | 展示 `media_export_srt` 导出结果卡片与插件设置页（`enabled`、`preferredAsrEngine`、`maxSummaryBytes`） | 设置页 3 项配置键完整可见，无外部令牌或隐私路径 |
