import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { listeningLessons } from '../src/content/listening.js'
import { wav, audioFile, generateAudio } from '../scripts/listening-audio.mjs'

test('lessons have unique IDs and valid answers', () => {
  assert.equal(new Set(listeningLessons.map(l => l.id)).size, listeningLessons.length)
  for (const lesson of listeningLessons) {
    assert.ok(lesson.options[lesson.answer])
    assert.equal(new Set(lesson.options).size, lesson.options.length)
    assert.ok(lesson.text.length > 50)
  }
})
test('generated WAV is mono 24kHz PCM and cache changes with text', () => {
  const audio = wav(Buffer.alloc(48000))
  assert.equal(audio.readUInt32LE(24), 24000)
  assert.equal(audio.readUInt16LE(22), 1)
  assert.equal(audio.readUInt32LE(40), 48000)
  assert.equal(audio.length, 48044)
  assert.notEqual(audioFile('hello'), audioFile('goodbye'))
  assert.throws(() => wav(Buffer.alloc(0)))
})
function mockSocket(transcript, status = 'completed') {
  return class extends EventEmitter {
    constructor() { super(); queueMicrotask(() => this.emit('message', JSON.stringify({ type: 'session.created' }))) }
    close() {}
    send(raw) {
      const message = JSON.parse(raw)
      const emit = event => this.emit('message', JSON.stringify(event))
      if (message.type === 'session.update') queueMicrotask(() => emit({ type: 'session.updated' }))
      if (message.type === 'response.create') queueMicrotask(() => {
        emit({ type: 'response.output_audio.delta', delta: Buffer.alloc(4).toString('base64') })
        emit({ type: 'response.output_audio_transcript.done', transcript })
        emit({ type: 'response.done', response: { status } })
      })
    }
  }
}
test('audio generation accepts exact narration and rejects changed or incomplete narration', async () => {
  const result = await generateAudio(mockSocket('Hello!'), 'test', 'Hello.')
  assert.equal(result.toString('ascii', 0, 4), 'RIFF')
  await assert.rejects(generateAudio(mockSocket('Different text'), 'test', 'Hello.'), /differs/)
  await assert.rejects(generateAudio(mockSocket('Hello', 'failed'), 'test', 'Hello'), /did not complete/)
})
test('audio generation times out instead of hanging a deployment', async () => {
  class SilentSocket extends EventEmitter { close() {} }
  await assert.rejects(generateAudio(SilentSocket, 'test', 'Hello', 10), /timed out/)
})
