<div align="center">

# dsh-avbrief

**Netzwerkfreies lokales Audio-/Video-Transkriptions-Plugin ohne gebündeltes Python für DSH: verbindet lokales ffmpeg mit whisper.cpp / FunASR GGUF / sherpa-onnx für `[HH:MM:SS.mmm]` REP-v1-Anker und SRT-Export**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Hauptfunktionen

- **Keine gebündelten Binaries oder Python-Laufzeiten**: Erkennt und nutzt lokal installiertes `ffmpeg` sowie ASR-CLIs (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) über `media_probe`.
- **Millisekunden-Zeitstempel & REP-v1-Beleganker**: `media_transcribe` und `media_clip_quote` verknüpfen Zitate mit `[HH:MM:SS.mmm]` und `rep:v1:media:<sha256>@...`.
- **Sprecherhinweise & SRT-Export**: Liefert Segmentierungshinweise per `media_diarize_hints` und exportiert `.srt`-Untertitel per `media_export_srt`.
- **Offline-Datenschutz & Kontextlimit**: Als `network:none` deklariert; Mediendaten bleiben lokal und Ausgaben unterliegen `maxSummaryBytes`.

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

Prüfe in einer DSH-Sitzung zuerst Dateien und lokale CLIs mit `media_probe` und nutze anschließend `media_extract_audio`, `media_transcribe`, `media_clip_quote` oder `media_export_srt`.

## Tool-Übersicht

| Tool | Grenze | Beschreibung |
| :--- | :--- | :--- |
| `media_probe` | Lokales Nur-Lesen | Prüft Dauer, Codec, Kanäle sowie lokale `ffmpeg`- und ASR-CLIs |
| `media_extract_audio` | Lokales Lesen/Schreiben | Extrahiert normalisierte Audiospuren via lokalem `ffmpeg` |
| `media_transcribe` | Lokales Nur-Lesen/CLI | Transkribiert offline via `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` mit REP-v1-Ankern |
| `media_diarize_hints` | Lokales Nur-Lesen | Liefert Hinweise zu Sprecherwechseln und Pausen |
| `media_clip_quote` | Lokales Nur-Lesen | Extrahiert exakte Zitatausschnitte mit `rep:v1:media:<sha256>@...` |
| `media_export_srt` | Lokales Schreiben | Exportiert Zeitstempel-Transkripte als `.srt`-Untertitel |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert die `dsh-avbrief`-Plugin-Tools |
| `preferredAsrEngine` | `string` | `funasr-gguf` | Bevorzugte lokale ASR-CLI (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | Maximale Byte-Größe strukturierter Zusammenfassungen für den Agenten |

## Sicherheit & Isolation

- **Deklariert als `network:none`**: Analyse, Transkription und Export laufen vollständig offline ohne Cloud-Upload.
- **Lokale CLI-Grenze**: Ruft nur lokal vorhandene `ffmpeg`- und ASR-CLIs auf und lädt keine Gewichte herunter.
- **Begrenzte Ausgabe**: `maxSummaryBytes` schützt das Kontextfenster des Agenten.

## Dokumentation & Lizenz

- Konfigurationsreferenz: [docs/configuration.md](docs/configuration.md)
- Markttexte: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: [LICENSE](LICENSE)
