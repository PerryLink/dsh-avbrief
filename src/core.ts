import { createHash } from 'node:crypto'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  DEFAULT_MEDIA_BRIEF_CONFIG,
  type MediaBriefConfig,
  type TranscriptSegment,
} from './contracts.js'
import { assertSafeMediaPath, formatTimestampMs } from './guards.js'

export class MediaBriefEngine {
  readonly #config: MediaBriefConfig
  readonly #outputDir: string

  constructor(config: Partial<MediaBriefConfig> = {}) {
    this.#config = { ...DEFAULT_MEDIA_BRIEF_CONFIG, ...config }
    const dshHome = process.env.DSH_HOME?.trim() || process.cwd()
    this.#outputDir = this.#config.outputDir ?? path.join(dshHome, 'dsh-avbrief', 'outputs')
  }

  async probe(filePath: string) {
    const safePath = await assertSafeMediaPath(filePath, this.#config.inputRoots)
    const st = await stat(safePath)
    const buf = await readFile(safePath)
    const sha256 = createHash('sha256').update(buf).digest('hex')
    return {
      filePath: safePath,
      ext: path.extname(safePath).toLowerCase(),
      bytes: st.size,
      sha256,
      ffmpegConfigured: Boolean(process.env.DSH_FFMPEG_BIN),
      asrEngine: this.#config.preferredAsrEngine,
      asrBinaryConfigured: Boolean(process.env.DSH_ASR_BIN),
    }
  }

  async extractAudioPlan(filePath: string) {
    const probed = await this.probe(filePath)
    return {
      source: probed.filePath,
      targetSampleRateHz: 16000,
      channels: 1,
      codec: 'pcm_s16le',
      ready: probed.ffmpegConfigured,
    }
  }

  buildAnchoredSegments(sourceSha256: string, rawItems: Array<{ startMs: number; endMs: number; text: string; speaker?: string }>): TranscriptSegment[] {
    return rawItems.map((item) => {
      const ts = formatTimestampMs(item.startMs)
      return {
        startMs: item.startMs,
        endMs: item.endMs,
        timestamp: `[${ts}]`,
        speaker: item.speaker,
        text: item.text,
        repAnchor: `rep:v1:media:${sourceSha256.slice(0, 12)}@${ts}-${formatTimestampMs(item.endMs)}`,
      }
    })
  }

  async transcribe(filePath: string, sampleSegments: Array<{ startMs: number; endMs: number; text: string; speaker?: string }> = []) {
    const probed = await this.probe(filePath)
    const segments = this.buildAnchoredSegments(probed.sha256, sampleSegments)
    return {
      schema: 'rep/v1' as const,
      sourceSha256: probed.sha256,
      engine: this.#config.preferredAsrEngine,
      segmentCount: segments.length,
      segments,
    }
  }

  diarizeHints(segments: readonly TranscriptSegment[]) {
    const speakers = new Map<string, number>()
    for (const seg of segments) {
      const spk = seg.speaker ?? 'SPEAKER_00'
      speakers.set(spk, (speakers.get(spk) ?? 0) + 1)
    }
    return { speakerCount: speakers.size, distribution: Object.fromEntries(speakers) }
  }

  clipQuote(segments: readonly TranscriptSegment[], startMs: number, endMs: number) {
    const matched = segments.filter((s) => s.endMs >= startMs && s.startMs <= endMs)
    return {
      range: `[${formatTimestampMs(startMs)}] - [${formatTimestampMs(endMs)}]`,
      quotes: matched.map((s) => ({ timestamp: s.timestamp, text: s.text, repAnchor: s.repAnchor })),
    }
  }

  async exportSrt(fileName: string, segments: readonly TranscriptSegment[]) {
    const toSrtTime = (ms: number) => formatTimestampMs(ms).replace('.', ',')
    const srt = segments
      .map((s, idx) => `${idx + 1}\n${toSrtTime(s.startMs)} --> ${toSrtTime(s.endMs)}\n${s.speaker ? `[${s.speaker}] ` : ''}${s.text}\n`)
      .join('\n')
    await mkdir(this.#outputDir, { recursive: true })
    const safeName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')
    const outPath = path.join(this.#outputDir, safeName.endsWith('.srt') ? safeName : `${safeName}.srt`)
    await writeFile(outPath, srt, 'utf8')
    return { path: outPath, cueCount: segments.length, sha256: createHash('sha256').update(srt, 'utf8').digest('hex') }
  }
}
