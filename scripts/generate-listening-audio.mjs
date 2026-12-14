import WebSocket from 'ws'
import { audioCatalog } from '../src/audioCatalog.js'
import { generateAudio } from './listening-audio.mjs'
import { prepareAudio } from './prepare-audio.mjs'

const directory = new URL('../public/audio/listening/', import.meta.url)
try {
  const result = await prepareAudio({
    directory,
    items: audioCatalog,
    apiKey: process.env.OPENAI_API_KEY,
    generate: (key, text) => generateAudio(WebSocket, key, text),
    allowDeviceVoice: process.argv.includes('--allow-device-voice'),
  })
  if (result.missing) console.warn(`${result.missing} items use device voice (explicit preview mode).`)
  else console.log(`All ${result.ready} OpenAI listening passages and speaking phrases are ready.`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
