import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import { DEFAULT_MEDIA_BRIEF_CONFIG, type MediaBriefConfig, type TranscriptSegment } from './contracts.js'
import { MediaBriefEngine } from './core.js'
import { clampSummary } from './guards.js'
import { formatSetupHintText, toStructuredSetupHint, type SetupHintPayload } from './internal/setup-hint.js'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  isConcurrencySafe?: (args: InferArgs<S>) => boolean
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-avbrief'
export const inject = ['tools'] as const

export interface MediaBriefContext extends Context {
}

const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

const SETUP_HINT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string' },
    summary: { type: 'string' },
    nextAction: { type: 'string' },
    yamlSnippet: { type: 'string' },
    docUrl: { type: 'string' },
  },
}

const TRANSCRIPT_SEGMENT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    startMs: { type: 'number' },
    endMs: { type: 'number' },
    timestamp: { type: 'string' },
    speaker: { type: 'string' },
    text: { type: 'string' },
    repAnchor: { type: 'string' },
  },
}

export function createTools(engine: MediaBriefEngine) {
  const mediaProbe = defineTool({
    name: 'media_probe',
    description: 'Probe local audio/video file metadata and check local ffmpeg/ASR CLI readiness.',
    parameters: { filePath: { type: 'string', required: true } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          filePath: { type: 'string' },
          ext: { type: 'string' },
          bytes: { type: 'number' },
          sha256: { type: 'string' },
          ffmpegConfigured: { type: 'boolean' },
          asrEngine: { type: 'string' },
          asrBinaryConfigured: { type: 'boolean' },
        },
      },
      render: (_a, v: { ext: string; bytes: number }) => text(`Media ${v.ext} (${v.bytes}B)`),
    },
    async execute(args) { return engine.probe(args.filePath) },
  })
  const extractAudio = defineTool({
    name: 'media_extract_audio',
    description: 'Plan 16kHz mono PCM audio extraction via local ffmpeg CLI.',
    parameters: { filePath: { type: 'string', required: true } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string' },
          targetSampleRateHz: { type: 'number' },
          channels: { type: 'number' },
          codec: { type: 'string' },
          ready: { type: 'boolean' },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { ready: boolean; setupHint?: SetupHintPayload }) =>
        text(v.ready ? 'ffmpeg ready=true' : (v.setupHint ? formatSetupHintText(v.setupHint) : 'ffmpeg ready=false')),
    },
    async execute(args) {
      const plan = await engine.extractAudioPlan(args.filePath)
      if (!plan.ready) {
        return {
          ...plan,
          setupHint: toStructuredSetupHint({
            code: 'E_MEDIA_FFMPEG_MISSING',
            summary: '未检测到本地 ffmpeg（环境变量 DSH_FFMPEG_BIN 未配置）。',
            nextAction: '安装 ffmpeg 并将可执行文件路径写入环境变量 DSH_FFMPEG_BIN 后重试。',
          }),
        }
      }
      return plan
    },
  })
  const transcribe = defineTool({
    name: 'media_transcribe',
    description: 'Transcribe local media via FunASR GGUF / whisper.cpp / sherpa-onnx with [HH:MM:SS.mmm] REP v1 anchors.',
    parameters: { filePath: { type: 'string', required: true } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          schema: { type: 'string' },
          sourceSha256: { type: 'string' },
          engine: { type: 'string' },
          segmentCount: { type: 'number' },
          segments: { type: 'array', items: TRANSCRIPT_SEGMENT_SCHEMA },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { segmentCount: number; setupHint?: SetupHintPayload }) =>
        text(v.segmentCount > 0 ? `Transcribed ${v.segmentCount} segment(s).` : (v.setupHint ? formatSetupHintText(v.setupHint) : 'Transcribed 0 segment(s).')),
    },
    async execute(args) {
      const res = await engine.transcribe(args.filePath)
      if (res.segmentCount === 0 && !process.env.DSH_ASR_BIN) {
        return {
          ...res,
          setupHint: toStructuredSetupHint({
            code: 'E_MEDIA_ASR_MISSING',
            summary: '未配置本地 ASR 引擎（DSH_ASR_BIN 为空），当前返回 0 条转写分段。',
            nextAction: '安装 FunASR GGUF / whisper.cpp / sherpa-onnx 并配置环境变量 DSH_ASR_BIN 后重试。',
          }),
        }
      }
      return res
    },
  })
  const diarizeHints = defineTool({
    name: 'media_diarize_hints',
    description: 'Summarize speaker turn counts from transcript segments.',
    parameters: { segments: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          speakerCount: { type: 'number' },
          distribution: { type: 'object', additionalProperties: true },
        },
      },
      render: (_a, v: { speakerCount: number }) => text(`${v.speakerCount} speaker(s) detected.`),
    },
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
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          range: { type: 'string' },
          quotes: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                timestamp: { type: 'string' },
                text: { type: 'string' },
                repAnchor: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_a, v: { range: string }) => text(`Clipped range ${v.range}`),
    },
    async execute(args) { return engine.clipQuote(args.segments as unknown as TranscriptSegment[], args.startMs, args.endMs) },
  })
  const exportSrt = defineTool({
    name: 'media_export_srt',
    description: 'Export anchored transcript segments to an .srt subtitle file.',
    parameters: {
      fileName: { type: 'string', required: true },
      segments: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string' },
          cueCount: { type: 'number' },
          sha256: { type: 'string' },
        },
      },
      render: (_a, v: { path: string; cueCount: number }) => text(`SRT (${v.cueCount} cues) -> ${v.path}`),
    },
    async execute(args) { return engine.exportSrt(args.fileName, args.segments as unknown as TranscriptSegment[]) },
  })

  return [mediaProbe, extractAudio, transcribe, diarizeHints, clipQuote, exportSrt]
}

export async function apply(ctx: MediaBriefContext, rawConfig: Partial<MediaBriefConfig> = {}): Promise<void> {
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted) return
  const config: MediaBriefConfig = { ...DEFAULT_MEDIA_BRIEF_CONFIG, ...rawConfig }
  const engine = new MediaBriefEngine(config)
  if (!config.enabled) return
  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(engine)) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-avbrief: tools')
  else registerAll()
}
