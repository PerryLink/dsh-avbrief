<div align="center">

# dsh-avbrief

**DSH용 무네트워크·Python 미번들 로컬 오디오/비디오 전사 플러그인: 로컬 ffmpeg 및 whisper.cpp / FunASR GGUF / sherpa-onnx를 연동해 `[HH:MM:SS.mmm]` REP v1 증거 앵커와 SRT 자막 출력**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 호환 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 기능

- **바이너리·Python 번들 없음**: 무거운 런타임이나 가중치를 포함하지 않고 `media_probe`로 로컬 `ffmpeg` 및 ASR CLI(`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`)를 탐지·연동합니다.
- **밀리초 타임스탬프 및 REP v1 증거 앵커**: `media_transcribe`와 `media_clip_quote`로 `[HH:MM:SS.mmm]` 및 `rep:v1:media:<sha256>@...` 앵커를 부여합니다.
- **화자 구분 힌트 및 SRT 내보내기**: `media_diarize_hints`로 구간 분리 힌트를 제공하고 `media_export_srt`로 표준 `.srt` 자막을 저장합니다.
- **오프라인 프라이버시 및 크기 제한**: `network:none`으로 외부 전송을 차단하며 `maxSummaryBytes`로 요약 크기를 제한합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

DSH 세션에서 `media_probe`로 미디어와 로컬 CLI를 확인한 뒤 `media_extract_audio`, `media_transcribe`, `media_clip_quote`, `media_export_srt`를 호출하세요.

## 도구 목록

| 도구 이름 | 권한 경계 | 설명 |
| :--- | :--- | :--- |
| `media_probe` | 로컬 읽기 전용 | 재생 시간·코덱·채널 및 사용 가능한 로컬 `ffmpeg` / ASR CLI 탐지 |
| `media_extract_audio` | 로컬 읽기/쓰기 | 로컬 `ffmpeg`로 표준화된 오디오 트랙 추출 |
| `media_transcribe` | 로컬 읽기 전용/CLI | 로컬 `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx`로 오프라인 전사 및 REP v1 앵커 생성 |
| `media_diarize_hints` | 로컬 읽기 전용 | 화자 구간 및 휴지 분할 힌트 제공 |
| `media_clip_quote` | 로컬 읽기 전용 | 타임스탬프 구간의 인용 발췌 및 `rep:v1:media:<sha256>@...` 앵커 추출 |
| `media_export_srt` | 로컬 쓰기 | 타임스탬프 전사 결과를 표준 `.srt` 자막 파일로 내보내기 |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | `dsh-avbrief` 플러그인 도구 활성화 여부 |
| `preferredAsrEngine` | `string` | `funasr-gguf` | 우선 탐지 및 연동할 로컬 ASR CLI (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | 에이전트에 반환하는 구조화 요약의 최대 바이트 크기 |

## 보안 및 격리

- **`network:none` 선언**: 모든 탐지·전사·자막 내보내기가 오프라인으로 동작하며 오디오를 외부로 업로드하지 않습니다.
- **로컬 CLI 경계**: 로컬에 설치된 `ffmpeg`와 ASR CLI만 호출하며 외부 모델을 자동 다운로드하지 않습니다.
- **컨텍스트 보호**: `maxSummaryBytes`로 긴 전사문이 컨텍스트 창을 넘치지 않도록 제한합니다.

## 문서 및 라이선스

- 설정 참고 문서: [docs/configuration.md](docs/configuration.md)
- 마켓 소개 문서: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE)
