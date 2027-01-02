<div align="center">

# dsh-avbrief

**Plugin local de transcrição de áudio/vídeo sem rede e sem Python empacotado para DSH: integra ffmpeg local com whisper.cpp / FunASR GGUF / sherpa-onnx para âncoras REP v1 `[HH:MM:SS.mmm]` e legendas SRT**

> Compatível com Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Principais recursos

- **Sem binários ou Python empacotados**: Detecta e aciona sob demanda `ffmpeg` e CLIs ASR locais (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) via `media_probe`.
- **Carimbos de tempo em milissegundos e âncoras REP v1**: `media_transcribe` e `media_clip_quote` vinculam citações a `[HH:MM:SS.mmm]` e `rep:v1:media:<sha256>@...`.
- **Dicas de locutores e exportação SRT**: Gera dicas de segmentação com `media_diarize_hints` e exporta legendas `.srt` com `media_export_srt`.
- **Privacidade offline e contexto limitado**: Declarado `network:none`; arquivos permanecem locais e resumos respeitam `maxSummaryBytes`.

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

Em uma sessão do DSH, execute `media_probe` para verificar mídia e CLIs locais e depois chame `media_extract_audio`, `media_transcribe`, `media_clip_quote` ou `media_export_srt`.

## Lista de ferramentas

| Ferramenta | Limite | Descrição |
| :--- | :--- | :--- |
| `media_probe` | Somente leitura local | Inspeciona duração, codec, canais e CLIs locais `ffmpeg` / ASR |
| `media_extract_audio` | Leitura/escrita local | Extrai faixas de áudio normalizadas via `ffmpeg` local |
| `media_transcribe` | Somente leitura local/CLI | Transcreve offline via `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` com âncoras REP v1 |
| `media_diarize_hints` | Somente leitura local | Gera pistas de troca de locutor e pausas |
| `media_clip_quote` | Somente leitura local | Extrai citações exatas com âncoras `rep:v1:media:<sha256>@...` |
| `media_export_srt` | Escrita local | Exporta transcrições com timestamps para arquivos `.srt` |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Ativa ou desativa as ferramentas do plugin `dsh-avbrief` |
| `preferredAsrEngine` | `string` | `funasr-gguf` | Motor ASR local preferido (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | Tamanho máximo em bytes do resumo estruturado retornado ao agente |

## Segurança e isolamento

- **Declarado `network:none`**: Todo o processamento ocorre offline, sem envio de áudio para APIs na nuvem.
- **Limite de CLI local**: Aciona apenas `ffmpeg` e motores ASR locais já instalados, sem baixar modelos.
- **Saída limitada**: `maxSummaryBytes` protege a janela de contexto do agente.

## Documentação e licença

- Referência de configuração: [docs/configuration.md](docs/configuration.md)
- Textos de mercado: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: [LICENSE](LICENSE)
