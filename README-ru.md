<div align="center">

# dsh-avbrief

**Автономный плагин локальной транскрибации аудио и видео без встроенного Python для DSH: связывает локальный ffmpeg с whisper.cpp / FunASR GGUF / sherpa-onnx для якорей REP v1 `[HH:MM:SS.mmm]` и экспорта SRT**

> Совместим с Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Основные возможности

- **Без встроенных бинарников и Python**: Обнаруживает и подключает локально установленные `ffmpeg` и ASR CLI (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) через `media_probe`.
- **Миллисекундные метки времени и якоря REP v1**: `media_transcribe` и `media_clip_quote` привязывают цитаты к `[HH:MM:SS.mmm]` и `rep:v1:media:<sha256>@...`.
- **Подсказки смены дикторов и экспорт SRT**: `media_diarize_hints` выделяет сегменты пауз и спикеров, а `media_export_srt` сохраняет субтитры `.srt`.
- **Офлайн-приватность и ограничение контекста**: Заявлено `network:none`; файлы не покидают компьютер, а сводки ограничены `maxSummaryBytes`.

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

В сессии DSH выполните `media_probe` для проверки файла и локальных CLI, затем используйте `media_extract_audio`, `media_transcribe`, `media_clip_quote` или `media_export_srt`.

## Список инструментов

| Инструмент | Граница | Описание |
| :--- | :--- | :--- |
| `media_probe` | Локальное только чтение | Проверяет длительность, кодек, каналы и локальные `ffmpeg` / ASR CLI |
| `media_extract_audio` | Локальное чтение/запись | Извлекает нормализованную аудиодорожку через локальный `ffmpeg` |
| `media_transcribe` | Локальное только чтение/CLI | Офлайн-транскрибация через `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` с якорями REP v1 |
| `media_diarize_hints` | Локальное только чтение | Формирует подсказки по паузам и сегментации спикеров |
| `media_clip_quote` | Локальное только чтение | Извлекает точные цитаты с якорями `rep:v1:media:<sha256>@...` |
| `media_export_srt` | Локальная запись | Экспортирует расшифровку с таймкодами в `.srt` |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Включает или отключает инструменты плагина `dsh-avbrief` |
| `preferredAsrEngine` | `string` | `funasr-gguf` | Предпочитаемый локальный ASR CLI (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер структурированной сводки для агента в байтах |

## Безопасность и изоляция

- **Заявлено `network:none`**: Анализ, расшифровка и экспорт выполняются офлайн без загрузки аудио в облако.
- **Граница локальных CLI**: Запускаются только локальные `ffmpeg` и ASR CLI без автозагрузки весов моделей.
- **Ограничение вывода**: `maxSummaryBytes` защищает контекстное окно агента.

## Документация и лицензия

- Справочник конфигурации: [docs/configuration.md](docs/configuration.md)
- Описания для каталога: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Сценарий скриншотов: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: [LICENSE](LICENSE)
