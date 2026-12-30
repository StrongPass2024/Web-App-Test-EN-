import WebSocket from 'ws'
import { audioCatalog } from '../src/features/audio/audioCatalog.js'
import { generateAudio } from './listening-audio.mjs'
import { prepareAudio } from './prepare-audio.mjs'

const directory = new URL('../public/audio/listening/', import.meta.url)
try {
  const result = await prepareAudio({
    directory,
    items: audioCatalog,
    apiKey: process.env.OPENAI_API_KEY?.trim(),
    generate: (key, text) => generateAudio(WebSocket, key, text),
    allowDeviceVoice: process.argv.includes('--allow-device-voice'),
  })
  if (result.missing) {
    const warning = process.env.GITHUB_ACTIONS === 'true' ? '::warning::' : ''
    console.warn(`${warning}OPENAI_API_KEY is missing. Using device voice for ${result.missing} items. ${result.ready} OpenAI clips are ready.`)
  } else console.log(`All ${result.ready} OpenAI listening passages and speaking phrases are ready.`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
