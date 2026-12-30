import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { audioCatalog, audioEntry, speakingAudioId } from '../src/features/audio/audioCatalog.js'
import { course } from '../src/content/curriculum.js'
import { listeningLessons } from '../src/content/listening.js'
import { audioFile, wav } from '../scripts/listening-audio.mjs'
import { prepareAudio } from '../scripts/prepare-audio.mjs'

const temporaryDirectory = async () => pathToFileURL((await mkdtemp(join(tmpdir(), 'folio-audio-'))) + '/')
const items = [{ id: 'one', text: 'Hello.' }, { id: 'two', text: 'Good morning.' }]

test('audio catalog covers every listening passage and speaking phrase', () => {
  assert.equal(new Set(audioCatalog.map(item => item.id)).size, audioCatalog.length)
  for (const lesson of listeningLessons) assert.ok(audioCatalog.some(item => item.id === lesson.id && item.text === lesson.text))
  for (const lesson of course) lesson.examples.forEach((example, index) => {
    assert.ok(audioCatalog.some(item => item.id === speakingAudioId(lesson.id, index) && item.text === example.text))
  })
})

test('playback rejects stale text and unsafe audio filenames', () => {
  const entry = { text: 'Hello.', file: 'clip.wav' }
  assert.equal(audioEntry({ one: entry }, 'one', 'Hello.'), entry)
  assert.equal(audioEntry({ one: entry }, 'one', 'Changed.'), null)
  assert.equal(audioEntry({}, 'one', 'Hello.'), null)
  for (const file of ['../clip.wav', 'https://example.com/clip.wav', 'clip.wav?old']) {
    assert.equal(audioEntry({ one: { ...entry, file } }, 'one', 'Hello.'), null)
  }
})

test('missing credentials fail instead of silently publishing device voice', async () => {
  const directory = await temporaryDirectory()
  await writeFile(new URL('manifest.json', directory), '{"previous":true}')
  await assert.rejects(prepareAudio({ directory, items }), /Set OPENAI_API_KEY/)
  assert.equal(await readFile(new URL('manifest.json', directory), 'utf8'), '{"previous":true}')
})

test('generation publishes all clips, reuses valid cache and detects damaged audio', async () => {
  const directory = await temporaryDirectory()
  let calls = 0
  const options = { directory, items, apiKey: 'test', generate: async () => { calls++; return wav(Buffer.alloc(4)) } }
  assert.deepEqual(await prepareAudio(options), { ready: 2, missing: 0 })
  assert.equal(calls, 2)
  const manifest = JSON.parse(await readFile(new URL('manifest.json', directory), 'utf8'))
  assert.ok(audioEntry(manifest, 'one', 'Hello.'))
  await prepareAudio({ ...options, apiKey: undefined })
  assert.equal(calls, 2)
  await writeFile(new URL(audioFile(items[0].text), directory), Buffer.from('RIFF' + 'x'.repeat(50)))
  await assert.rejects(prepareAudio({ ...options, apiKey: undefined }), /missing for 1/)
  await prepareAudio(options)
  assert.equal(calls, 3)
})

test('API failure preserves the published manifest and explicit preview allows fallback', async () => {
  const directory = await temporaryDirectory()
  await writeFile(new URL('manifest.json', directory), '{"previous":true}')
  await assert.rejects(prepareAudio({ directory, items, apiKey: 'test', generate: async () => { throw Error('API unavailable') } }), /API unavailable/)
  assert.equal(await readFile(new URL('manifest.json', directory), 'utf8'), '{"previous":true}')
  assert.deepEqual(await prepareAudio({ directory, items, allowDeviceVoice: true }), { ready: 0, missing: 2 })
})

test('device voice fills only missing clips without a key and never masks API errors', async () => {
  const directory = await temporaryDirectory()
  const options = { directory, items, allowDeviceVoice: true }
  await writeFile(new URL(audioFile(items[0].text), directory), wav(Buffer.alloc(4)))
  assert.deepEqual(await prepareAudio(options), { ready: 1, missing: 1 })
  const manifest = JSON.parse(await readFile(new URL('manifest.json', directory), 'utf8'))
  assert.ok(audioEntry(manifest, 'one', items[0].text))
  assert.equal(manifest.two, undefined)
  await assert.rejects(prepareAudio({
    ...options, apiKey: 'test', generate: async () => { throw Error('API unavailable') },
  }), /API unavailable/)
})
