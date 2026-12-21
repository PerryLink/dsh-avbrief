import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { MediaBriefEngine } from '../lib/core.js'
import { formatTimestampMs } from '../lib/guards.js'
import { apply } from '../lib/index.js'

test('REP v1 timestamp anchors and SRT export format accurately', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-media-'))
  t.after(() => rm(dir, { recursive: true, force: true }))

  const wav = path.join(dir, 'call.wav')
  await writeFile(wav, Buffer.from('RIFF0000WAVE'))

  const engine = new MediaBriefEngine({ inputRoots: [dir], outputDir: dir })
  assert.equal(formatTimestampMs(65_432), '00:01:05.432')

  const res = await engine.transcribe(wav, [
    { startMs: 1200, endMs: 5400, speaker: 'CEO', text: 'Q4 revenue grew 28 percent.' },
  ])
  assert.equal(res.schema, 'rep/v1')
  assert.ok(res.segments[0]?.repAnchor.startsWith('rep:v1:media:'))

  const srt = await engine.exportSrt('call.srt', res.segments)
  const content = await readFile(srt.path, 'utf8')
  assert.ok(content.includes('00:00:01,200 --> 00:00:05,400'))
})

test('path traversal outside inputRoots is blocked', async (t) => {
  const allowed = await mkdtemp(path.join(os.tmpdir(), 'dsh-media-in-'))
  const outside = await mkdtemp(path.join(os.tmpdir(), 'dsh-media-out-'))
  t.after(async () => {
    await rm(allowed, { recursive: true, force: true })
    await rm(outside, { recursive: true, force: true })
  })
  const outsideFile = path.join(outside, 'secret.mp3')
  await writeFile(outsideFile, Buffer.from('ID3'))
  const engine = new MediaBriefEngine({ inputRoots: [allowed] })
  await assert.rejects(() => engine.probe(outsideFile), /E_MEDIA_PATH_TRAVERSAL/)
})

test('apply registers exactly 6 media_* tools', async () => {
  const registered: Array<{ name: string }> = []
  await apply({ tools: { register: (t: { name: string }) => registered.push(t) } } as never)
  assert.equal(registered.length, 6)
})
