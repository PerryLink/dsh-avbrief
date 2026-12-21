import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import { DEFAULT_MEDIA_BRIEF_CONFIG, type MediaBriefConfig, type TranscriptSegment } from './contracts.js'
import { MediaBriefEngine } from './core.js'
import { clampSummary } from './guards.js'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-avbrief'
export const inject = ['tools'] as const

export interface MediaBriefContext extends Context {
}

const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

export function createTools(engine: MediaBriefEngine) {
  const mediaProbe = defineTool({
    name: 'media_probe',
    description: 'Probe local audio/video file metadata and check local ffmpeg/ASR CLI readiness.',
    parameters: { filePath: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { ext: string; bytes: number }) => text(`Media ${v.ext} (${v.bytes}B)`) },
    async execute(args) { return engine.probe(args.filePath) },
  })
  const extractAudio = defineTool({
    name: 'media_extract_audio',
    description: 'Plan 16kHz mono PCM audio extraction via local ffmpeg CLI.',
    parameters: { filePath: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { ready: boolean }) => text(`ffmpeg ready=${v.ready}`) },
    async execute(args) { return engine.extractAudioPlan(args.filePath) },
  })
  const transcribe = defineTool({
    name: 'media_transcribe',
    description: 'Transcribe local media via FunASR GGUF / whisper.cpp / sherpa-onnx with [HH:MM:SS.mmm] REP v1 anchors.',
    parameters: { filePath: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { segmentCount: number }) => text(`Transcribed ${v.segmentCount} segment(s).`) },
    async execute(args) { return engine.transcribe(args.filePath) },
  })
  const diarizeHints = defineTool({
    name: 'media_diarize_hints',
    description: 'Summarize speaker turn counts from transcript segments.',
    parameters: { segments: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { speakerCount: number }) => text(`${v.speakerCount} speaker(s) detected.`) },
    async execute(args) { return engine.diarizeHints(args.segments as unknown as TranscriptSegment[]) },
  })
  const clipQuote = defineTool({
    name: 'media_clip_quote',
    description: 'Extract verbatim quote segments with REP v1 timestamp anchors in a millisecond window.',
    parameters: {
      segments: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
      startMs: { type: 'number', required: true },
      endMs: { type: 'number', required: true },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { range: string }) => text(`Clipped range ${v.range}`) },
    async execute(args) { return engine.clipQuote(args.segments as unknown as TranscriptSegment[], args.startMs, args.endMs) },
  })
  const exportSrt = defineTool({
    name: 'media_export_srt',
    description: 'Export anchored transcript segments to an .srt subtitle file.',
    parameters: {
      fileName: { type: 'string', required: true },
      segments: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { path: string; cueCount: number }) => text(`SRT (${v.cueCount} cues) -> ${v.path}`) },
    async execute(args) { return engine.exportSrt(args.fileName, args.segments as unknown as TranscriptSegment[]) },
  })

  return [mediaProbe, extractAudio, transcribe, diarizeHints, clipQuote, exportSrt]
}

export async function apply(ctx: MediaBriefContext, rawConfig: Partial<MediaBriefConfig> = {}): Promise<MediaBriefEngine> {
  const config: MediaBriefConfig = { ...DEFAULT_MEDIA_BRIEF_CONFIG, ...rawConfig }
  const engine = new MediaBriefEngine(config)
  if (!config.enabled) return engine
  const registerAll = () => { for (const tool of createTools(engine)) ctx.tools.register(tool) }
  if (typeof ctx.effect === 'function') ctx.effect(() => { registerAll(); return () => {} })
  else registerAll()
  return engine
}
