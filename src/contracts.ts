export type AsrEngineKind = 'funasr-gguf' | 'whisper-cpp' | 'sherpa-onnx'

export interface TranscriptSegment {
  startMs: number
  endMs: number
  timestamp: string
  speaker?: string
  text: string
  repAnchor: string
}

export interface MediaBriefConfig {
  enabled: boolean
  preferredAsrEngine: AsrEngineKind
  maxSummaryBytes: number
  inputRoots: string[]
  outputDir?: string
}

export const DEFAULT_MEDIA_BRIEF_CONFIG: MediaBriefConfig = {
  enabled: true,
  preferredAsrEngine: 'funasr-gguf',
  maxSummaryBytes: 8192,
  inputRoots: [],
}

export class MediaBriefError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'MediaBriefError'
    this.code = code
  }
}
