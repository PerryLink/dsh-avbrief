import { realpath } from 'node:fs/promises'
import path from 'node:path'
import { MediaBriefError } from './contracts.js'

const ALLOWED_MEDIA_EXTS = new Set(['.mp3', '.wav', '.m4a', '.flac', '.ogg', '.mp4', '.mkv', '.mov', '.webm'])

export async function assertSafeMediaPath(filePath: string, inputRoots: readonly string[]): Promise<string> {
  const resolved = await realpath(path.resolve(filePath)).catch(() => {
    throw new MediaBriefError('E_MEDIA_NOT_FOUND', `Media file not found: ${filePath}`)
  })
  const ext = path.extname(resolved).toLowerCase()
  if (!ALLOWED_MEDIA_EXTS.has(ext)) {
    throw new MediaBriefError('E_MEDIA_UNSUPPORTED_EXT', `Unsupported media extension: ${ext}`)
  }
  if (inputRoots.length > 0) {
    const canonRoots = await Promise.all(inputRoots.map((r) => realpath(path.resolve(r)).catch(() => path.resolve(r))))
    const normRes = process.platform === 'win32' ? resolved.toLowerCase() : resolved
    const ok = canonRoots.some((r) => {
      const nr = process.platform === 'win32' ? r.toLowerCase() : r
      return normRes === nr || normRes.startsWith(`${nr}${path.sep}`)
    })
    if (!ok) throw new MediaBriefError('E_MEDIA_PATH_TRAVERSAL', `Media path escapes inputRoots: ${resolved}`)
  }
  return resolved
}

export function formatTimestampMs(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms))
  const hours = Math.floor(clamped / 3600_000)
  const mins = Math.floor((clamped % 3600_000) / 60_000)
  const secs = Math.floor((clamped % 60_000) / 1000)
  const rem = clamped % 1000
  const pad = (n: number, len = 2) => String(n).padStart(len, '0')
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}.${pad(rem, 3)}`
}

export function clampSummary(text: string, maxBytes = 8192): string {
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text
  const suffix = '\n...[truncated to <=8 KB budget]'
  return Buffer.from(text, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8') + suffix
}
