import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { apply } from '../lib/index.js'

test('media_extract_audio returns structured setupHint when DSH_FFMPEG_BIN is unset', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-avbrief-hint-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const sample = path.join(dir, 'sample.mp4')
  await writeFile(sample, Buffer.from('ftypmp42'))

  const prevFfmpeg = process.env.DSH_FFMPEG_BIN
  delete process.env.DSH_FFMPEG_BIN
  t.after(() => {
    if (prevFfmpeg !== undefined) process.env.DSH_FFMPEG_BIN = prevFfmpeg
  })

  const registered: Array<{ name: string; execute: (args?: unknown) => Promise<Record<string, unknown>> }> = []
  await apply({
    tools: { register: (t: { name: string; execute: (args?: unknown) => Promise<Record<string, unknown>> }) => registered.push(t) },
  } as never, { inputRoots: [dir], outputDir: dir })

  const extractTool = registered.find((t) => t.name === 'media_extract_audio')
  assert.ok(extractTool)
  const out = await extractTool.execute({ filePath: sample })
  const hint = out.setupHint as { code?: string; nextAction?: string } | undefined
  assert.ok(hint && typeof hint === 'object')
  assert.match(hint.code ?? '', /^E_/)
  assert.ok(typeof hint.nextAction === 'string' && hint.nextAction.length > 0)
})
