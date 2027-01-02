<div align="center">

# dsh-avbrief

**Complemento de transcripción local de audio/vídeo sin red ni Python empaquetado para DSH: conecta ffmpeg local con whisper.cpp / FunASR GGUF / sherpa-onnx para anclas REP v1 `[HH:MM:SS.mmm]` y subtítulos SRT**

> Compatible con Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Características principales

- **Sin binarios ni Python empaquetados**: Detecta y conecta bajo demanda `ffmpeg` y CLI ASR locales (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) mediante `media_probe`.
- **Marcas de tiempo en milisegundos y anclas REP v1**: `media_transcribe` y `media_clip_quote` vinculan citas a `[HH:MM:SS.mmm]` y `rep:v1:media:<sha256>@...`.
- **Pistas de locutores y exportación SRT**: Genera pistas de segmentación con `media_diarize_hints` y exporta subtítulos `.srt` con `media_export_srt`.
- **Privacidad sin conexión y contexto acotado**: Declarado `network:none`; los archivos permanecen locales y los resúmenes respetan `maxSummaryBytes`.

## Inicio rápido

Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

En una sesión de DSH, ejecuta `media_probe` para verificar los medios y CLI locales, y luego usa `media_extract_audio`, `media_transcribe`, `media_clip_quote` o `media_export_srt`.

## Lista de herramientas

| Herramienta | Límite | Descripción |
| :--- | :--- | :--- |
| `media_probe` | Solo lectura local | Inspecciona duración, códec, canales y CLI locales `ffmpeg` / ASR |
| `media_extract_audio` | Lectura/escritura local | Extrae pistas de audio normalizadas usando `ffmpeg` local |
| `media_transcribe` | Solo lectura local/CLI | Transcribe sin conexión con `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` y anclas REP v1 |
| `media_diarize_hints` | Solo lectura local | Genera pistas de cambio de locutor y pausas |
| `media_clip_quote` | Solo lectura local | Extrae citas exactas con anclas `rep:v1:media:<sha256>@...` |
| `media_export_srt` | Escritura local | Exporta transcripciones con marcas de tiempo a `.srt` |

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Activa o desactiva las herramientas del complemento `dsh-avbrief` |
| `preferredAsrEngine` | `string` | `funasr-gguf` | Motor ASR local preferido (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | Límite máximo en bytes del resumen estructurado devuelto al agente |

## Seguridad y aislamiento

- **Declarado `network:none`**: La transcripción y exportación se ejecutan sin conexión ni subidas a la nube.
- **Límite de CLI local**: Solo invoca `ffmpeg` y motores ASR locales existentes sin descargar modelos.
- **Salida acotada**: `maxSummaryBytes` protege la ventana de contexto del agente.

## Documentación y licencia

- Referencia de configuración: [docs/configuration.md](docs/configuration.md)
- Textos de mercado: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: [LICENSE](LICENSE)
