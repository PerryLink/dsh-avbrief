<div align="center">

# dsh-avbrief

**Plugin local de transcription audio/vidéo sans réseau ni Python embarqué pour DSH : relie ffmpeg local à whisper.cpp / FunASR GGUF / sherpa-onnx avec ancres REP v1 `[HH:MM:SS.mmm]` et export SRT**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Fonctionnalités principales

- **Zéro binaire ni Python embarqué** : Détecte et relie à la demande `ffmpeg` et les CLI ASR locaux (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) via `media_probe`.
- **Horodatages à la milliseconde et ancres REP v1** : `media_transcribe` et `media_clip_quote` ancrent chaque citation à `[HH:MM:SS.mmm]` et `rep:v1:media:<sha256>@...`.
- **Indices de locuteurs et export SRT** : Fournit des indices de segmentation via `media_diarize_hints` et exporte des sous-titres `.srt` via `media_export_srt`.
- **Confidentialité hors ligne et contexte borné** : Déclaré `network:none` ; aucun envoi cloud et résumés limités par `maxSummaryBytes`.

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-avbrief
```

Dans une session DSH, lancez `media_probe` pour inspecter le média et les CLI locaux, puis appelez `media_extract_audio`, `media_transcribe`, `media_clip_quote` ou `media_export_srt`.

## Liste des outils

| Outil | Périmètre | Description |
| :--- | :--- | :--- |
| `media_probe` | Lecture seule locale | Inspecte durée, codec, canaux et CLI locaux `ffmpeg` / ASR |
| `media_extract_audio` | Lecture/écriture locale | Extrait une piste audio normalisée avec `ffmpeg` local |
| `media_transcribe` | Lecture seule locale/CLI | Transcrit hors ligne via `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` avec ancres REP v1 |
| `media_diarize_hints` | Lecture seule locale | Produit des indices de changements de locuteur et de pauses |
| `media_clip_quote` | Lecture seule locale | Extrait des citations exactes avec ancres `rep:v1:media:<sha256>@...` |
| `media_export_srt` | Écriture locale | Exporte la transcription horodatée en fichier `.srt` |

## Configuration

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Active ou désactive les outils du plugin `dsh-avbrief` |
| `preferredAsrEngine` | `string` | `funasr-gguf` | Moteur ASR local préféré (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | Taille maximale en octets du résumé structuré retourné à l'agent |

## Sécurité et isolation

- **Déclaré `network:none`** : Détection, transcription et export fonctionnent entièrement hors ligne.
- **Périmètre CLI local** : N'invoque que les outils `ffmpeg` et ASR locaux existants sans téléchargement automatique.
- **Résumé borné** : `maxSummaryBytes` protège la fenêtre de contexte de l'agent.

## Documentation et licence

- Référence de configuration : [docs/configuration.md](docs/configuration.md)
- Textes de marché : [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Scénario de captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : [LICENSE](LICENSE)
