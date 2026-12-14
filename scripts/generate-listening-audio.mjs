import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import WebSocket from 'ws'
import { listeningLessons } from '../src/listening.js'
import { audioFile, generateAudio, model, voice } from './listening-audio.mjs'

const directory = new URL('../public/audio/listening/', import.meta.url)
await mkdir(directory, { recursive: true })
const manifest = {}
let missing = 0
for (const lesson of listeningLessons) {
  const file = audioFile(lesson.text)
  const target = new URL(file, directory)
  const cached = await readFile(target).catch(() => null)
  if (!cached || cached.length <= 44 || cached.toString('ascii', 0, 4) !== 'RIFF') {
    if (!process.env.OPENAI_API_KEY) { missing++; continue }
    console.log('Generating OpenAI audio: ' + lesson.id)
    const data = await generateAudio(WebSocket, process.env.OPENAI_API_KEY, lesson.text)
    await writeFile(new URL(file + '.tmp', directory), data)
    await rename(new URL(file + '.tmp', directory), target)
  }
  manifest[lesson.id] = { file, text: lesson.text, model, voice }
}
await writeFile(new URL('manifest.json', directory), JSON.stringify(manifest, null, 2) + '\n')
if (missing) console.log(`${missing} lessons use device voice. Set OPENAI_API_KEY to generate OpenAI audio.`)
else console.log('All OpenAI listening audio is ready.')
