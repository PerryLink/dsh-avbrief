<div align="center">

# dsh-avbrief

**面向 DSH 的零網路、零 Python 綁定本機音視訊轉寫外掛：橋接本機 ffmpeg 與 whisper.cpp / FunASR GGUF / sherpa-onnx，輸出 `[HH:MM:SS.mmm]` REP v1 時間軸證據與 SRT 字幕**

> 適配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **零綑綁二進位與零 Python 強制綁定**：不隨套件下載重型執行環境或權重，透過 `media_probe` 偵測並橋接本機 `ffmpeg` 與本地 ASR CLI（`FunASR GGUF`、`whisper.cpp`、`sherpa-onnx`）。
- **毫秒級時間戳與 REP v1 證據錨點**：透過 `media_transcribe` 與 `media_clip_quote` 產生 `[HH:MM:SS.mmm]` 時間軸與 `rep:v1:media:<sha256>@...` 錨點。
- **說話人分段線索與 SRT 匯出**：透過 `media_diarize_hints` 提供分段線索，並以 `media_export_srt` 匯出標準 `.srt` 字幕。
- **離線隱私與摘要上限**：宣告 `network:none`，音視訊檔案全程留在本機，回傳摘要受 `maxSummaryBytes` 限制。

## 快速開始

將外掛安裝到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-avbrief
```

在 DSH 對話中先執行 `media_probe` 檢查檔案與本機 CLI，再依序呼叫 `media_extract_audio`、`media_transcribe`、`media_clip_quote` 或 `media_export_srt`。

## 工具清單

| 工具名稱 | 權限邊界 | 說明 |
| :--- | :--- | :--- |
| `media_probe` | 本機唯讀 | 偵測本機音視訊時長、編碼、聲道及可用 `ffmpeg` / ASR CLI |
| `media_extract_audio` | 本機讀寫 | 呼叫本機 `ffmpeg` 擷取標準化音軌 |
| `media_transcribe` | 本機唯讀/CLI | 呼叫本機 `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` 離線轉寫並產生 REP v1 錨點 |
| `media_diarize_hints` | 本機唯讀 | 輸出說話人分段與停頓切分線索 |
| `media_clip_quote` | 本機唯讀 | 依時間戳視窗擷取引語切片與 `rep:v1:media:<sha256>@...` 錨點 |
| `media_export_srt` | 本機寫入 | 匯出標準 `.srt` 字幕檔案 |

## 配置說明

| 鍵 | 類型 | 預設值 | 說明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | 是否啟用 `dsh-avbrief` 外掛與轉寫工具 |
| `preferredAsrEngine` | `string` | `funasr-gguf` | 優先偵測與橋接的本機 ASR 引擎（`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`） |
| `maxSummaryBytes` | `number` | `8192` | 回傳給 Agent 的結構化摘要最大位元組數上限 |

## 安全與隔離邊界

- **宣告 `network:none`**：所有偵測、轉寫與字幕匯出皆完全離線執行，不上傳音檔至雲端 API。
- **本機 CLI 邊界**：僅呼叫本機已安裝的 `ffmpeg` 與 ASR CLI，不自動下載模型權重。
- **上下文體積控管**：受 `maxSummaryBytes` 約束，避免過長轉寫內容佔滿上下文視窗。

## 更多文檔與許可

- 詳細配置與工具參考：[docs/configuration.md](docs/configuration.md)
- 市場展示文案：[docs/MARKET-zh.md](docs/MARKET-zh.md) · [docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡與驗收規範：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：[LICENSE](LICENSE)
