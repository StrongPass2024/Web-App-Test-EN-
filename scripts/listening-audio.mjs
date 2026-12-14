import { createHash } from 'node:crypto'

export const model = 'gpt-realtime-2.1-mini'
export const voice = 'marin'
export function audioFile(text) {
  return createHash('sha256').update(JSON.stringify({ text, model, voice, version: 1 })).digest('hex').slice(0, 24) + '.wav'
}
export function wav(pcm) {
  if (!pcm.length || pcm.length % 2) throw new Error('Invalid PCM audio')
  const header = Buffer.alloc(44)
  header.write('RIFF'); header.writeUInt32LE(36 + pcm.length, 4); header.write('WAVE', 8)
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22); header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28)
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34)
  header.write('data', 36); header.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([header, pcm])
}
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '')

// Only used by Node at build time. Never import into the application bundle.
export function generateAudio(WebSocket, apiKey, text, timeoutMs = 90000) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket('wss://api.openai.com/v1/realtime?model=' + model, {
      headers: { Authorization: 'Bearer ' + apiKey },
    })
    const chunks = []
    let transcript = '', settled = false
    const finish = (error, data) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      socket.close()
      if (error) reject(error)
      else resolve(data)
    }
    const timer = setTimeout(() => finish(new Error('Audio generation timed out')), timeoutMs)
    const send = event => socket.send(JSON.stringify(event))
    socket.on('error', () => finish(new Error('OpenAI connection failed. Check API access and network.')))
    socket.on('close', () => finish(new Error('OpenAI closed before audio completed')))
    socket.on('message', raw => {
      try {
        const event = JSON.parse(raw.toString())
        if (event.type === 'session.created') send({
          type: 'session.update', session: {
            type: 'realtime', output_modalities: ['audio'],
            audio: { output: { format: { type: 'audio/pcm', rate: 24000 }, voice } },
            instructions: 'Read the supplied English passage exactly as written. Do not add greetings, explanations or answers. Speak clearly at a relaxed pace for an English learner.',
          },
        })
        if (event.type === 'session.updated') {
          send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } })
          send({ type: 'response.create' })
        }
        if (event.type === 'response.output_audio.delta') chunks.push(Buffer.from(event.delta, 'base64'))
        if (event.type === 'response.output_audio_transcript.done') transcript = event.transcript
        if (event.type === 'error') finish(new Error('OpenAI rejected the request. Check your API key, quota and model access.'))
        if (event.type === 'response.done') {
          if (event.response?.status !== 'completed') throw new Error('OpenAI did not complete the audio response')
          if (normalize(transcript) !== normalize(text)) throw new Error('Generated transcript differs from lesson. Run generation again to retry.')
          finish(null, wav(Buffer.concat(chunks)))
        }
      } catch (error) { finish(error) }
    })
  })
}
