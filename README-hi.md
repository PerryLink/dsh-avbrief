<div align="center">

# dsh-avbrief

**DSH के लिए ज़ीरो-नेटवर्क, बिना बंडल Python वाला स्थानीय ऑडियो/वीडियो ट्रांसक्रिप्शन प्लगइन: स्थानीय ffmpeg और whisper.cpp / FunASR GGUF / sherpa-onnx को जोड़कर `[HH:MM:SS.mmm]` REP v1 एंकर और SRT सबटाइटल तैयार करता है**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-media-brief`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **कोई बंडल बाइनरी या Python नहीं**: `media_probe` से स्थानीय `ffmpeg` और ASR CLI (`FunASR GGUF`, `whisper.cpp`, `sherpa-onnx`) को स्वतः पहचानकर उपयोग करता है।
- **मिलीसेकंड टाइमस्टैम्प और REP v1 साक्ष्य एंकर**: `media_transcribe` और `media_clip_quote` उद्धरणों को `[HH:MM:SS.mmm]` तथा `rep:v1:media:<sha256>@...` से जोड़ते हैं।
- **स्पीकर संकेत और SRT एक्सपोर्ट**: `media_diarize_hints` से विभाजन संकेत और `media_export_srt` से `.srt` सबटाइटल बनाएँ।
- **ऑफ़लाइन गोपनीयता और सीमित सारांश**: `network:none` घोषित है और आउटपुट `maxSummaryBytes` से सीमित रहता है।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-avbrief
```

DSH सत्र में `media_probe` से फ़ाइल और स्थानीय CLI जांचें, फिर `media_extract_audio`, `media_transcribe`, `media_clip_quote` या `media_export_srt` चलाएँ।

## टूल सूची

| टूल | सीमा | विवरण |
| :--- | :--- | :--- |
| `media_probe` | स्थानीय रीड-ओनली | अवधि, कोडेक, चैनल और उपलब्ध स्थानीय `ffmpeg` / ASR CLI की जांच |
| `media_extract_audio` | स्थानीय रीड/राइट | स्थानीय `ffmpeg` से मानकीकृत ऑडियो ट्रैक निकालता है |
| `media_transcribe` | स्थानीय रीड-ओनली/CLI | `FunASR GGUF` / `whisper.cpp` / `sherpa-onnx` से ऑफ़लाइन ट्रांसक्रिप्शन व REP v1 एंकर |
| `media_diarize_hints` | स्थानीय रीड-ओनली | स्पीकर विभाजन और पॉज़ संकेत प्रदान करता है |
| `media_clip_quote` | स्थानीय रीड-ओनली | टाइमस्टैम्प विंडो से सटीक उद्धरण और `rep:v1:media:<sha256>@...` निकालता है |
| `media_export_srt` | स्थानीय लेखन | टाइमस्टैम्प ट्रांसक्रिप्ट को `.srt` फ़ाइल के रूप में एक्सपोर्ट करता है |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | `dsh-avbrief` प्लगइन टूल्स को सक्षम या अक्षम करता है |
| `preferredAsrEngine` | `string` | `funasr-gguf` | प्राथमिकता वाला स्थानीय ASR CLI (`funasr-gguf` / `whisper.cpp` / `sherpa-onnx`) |
| `maxSummaryBytes` | `number` | `8192` | एजेंट को लौटाए जाने वाले संरचित सारांश की अधिकतम बाइट सीमा |

## सुरक्षा और आइसोलेशन

- **घोषित `network:none`**: सभी प्रोबिंग, ट्रांसक्रिप्शन और एक्सपोर्ट पूरी तरह ऑफ़लाइन चलते हैं।
- **स्थानीय CLI सीमा**: केवल स्थानीय रूप से स्थापित `ffmpeg` और ASR CLI का उपयोग करता है, कोई मॉडल स्वतः डाउनलोड नहीं करता।
- **संदर्भ सुरक्षा**: `maxSummaryBytes` एजेंट कॉन्टेक्स्ट विंडो को सुरक्षित रखता है।

## दस्तावेज़ और लाइसेंस

- कॉन्फ़िगरेशन संदर्भ: [docs/configuration.md](docs/configuration.md)
- मार्केट विवरण: [docs/MARKET-en.md](docs/MARKET-en.md) · [docs/MARKET-zh.md](docs/MARKET-zh.md)
- स्क्रीनशॉट स्टोरीबोर्ड: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: [LICENSE](LICENSE)
