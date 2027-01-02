<div align="center">

# dsh-avbrief

**DSH 向けオフライン・Python 同梱不要のローカル音声／動画文字起こしプラグイン：ローカル ffmpeg と whisper.cpp / FunASR GGUF / sherpa-onnx を連携し、`[HH:MM:SS.mmm]` REP v1 証拠アンカーと SRT 字幕を出力**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な機能

- **バイナリ・Python 同梱ゼロ**：重量級ランタイムやモデル重みを同梱せず、`media_probe` でローカル導入済みの `ffmpeg` と ASR CLI（`FunASR GGUF`、`whisper.cpp`、`sherpa-onnx`）を検出・連携します。
- **ミリ秒タイムスタンプと REP v1 証拠アンカー**：`media_transcribe` と `media_clip_quote` により `[HH:MM:SS.mmm]` と `rep:v1:media:<sha256>@...` を付与し、発言の原音確認を容易にします。
- **話者区切りヒントと SRT 出力**：`media_diarize_hints` で話者切替ヒントを生成し、`media_export_srt` で標準 `.srt` 字幕を書き出します。
- **オフライン保護と出力上限**：`network:none` を宣言し、音声データを外部へ送信せず `maxSummaryBytes` で要約サイズを制限します。

## クイックスタート

DSH プロファイルにプラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-avbrief
```

DSH セッション内で `media_probe` により媒体情報とローカル CLI を確認したうえで、`media_extract_audio`、`media_transcribe`、`media_clip_quote`、`media_export_srt` を呼び出します。

## ツール一覧

| ツール名 | 権限境界 | 説明 |
| :--- | :--- | :--- |
| `media_probe` | ローカル読み取り専用 | 再生時間・コーデック・チャンネルとローカル `ffmpeg` / ASR CLI を検出 |
| `media_extract_audio` | ローカル読み書き | ローカル `ffmpeg` で標準化音声トラックを抽出 |
| `media_transcribe` | ローカル読み取り専用/CLI | ローカル `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` でオフライン文字起こしと REP v1 アンカー生成 |
| `media_diarize_hints` | ローカル読み取り専用 | 話者分割とポーズ区切りのヒントを出力 |
| `media_clip_quote` | ローカル読み取り専用 | タイムスタンプ範囲から引用抜粋と `rep:v1:media:<sha256>@...` を抽出 |
| `media_export_srt` | ローカル書き込み | タイムスタンプ付き文字起こしを `.srt` 字幕として書き出し |

## 設定

| キー | 型 | デフォルト | 説明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | `dsh-avbrief` プラグインツールの有効・無効を切り替え |
| `preferredAsrEngine` | `string` | `funasr-gguf` | 優先的に検出・連携するローカル ASR CLI（`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`） |
| `maxSummaryBytes` | `number` | `8192` | エージェントへ返す構造化サマリーの最大バイト数 |

## セキュリティと分離

- **`network:none` 宣言**：すべての処理は完全にオフラインで動作し、音声や文字起こしを外部 API へ送信しません。
- **ローカル CLI 境界**：既存のローカル `ffmpeg` と ASR CLI のみを呼び出し、モデル重みを自動ダウンロードしません。
- **コンテキスト保護**：`maxSummaryBytes` により長文出力のコンテキスト圧迫を防止します。

## ドキュメントとライセンス

- 設定リファレンス：[docs/configuration.md](docs/configuration.md)
- マーケット掲載文：[docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- スクリーンショット構成案：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE)
