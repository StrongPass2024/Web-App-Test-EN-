import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import { audioFile, model, voice } from './listening-audio.mjs'

export function validWav(data) {
  return !!data && data.length > 44 && data.toString('ascii', 0, 4) === 'RIFF'
    && data.toString('ascii', 8, 12) === 'WAVE'
    && data.toString('ascii', 36, 40) === 'data'
    && data.readUInt32LE(40) === data.length - 44
    && data.readUInt32LE(4) === data.length - 8
}

export async function prepareAudio({ directory, items, apiKey, generate, allowDeviceVoice = false }) {
  await mkdir(directory, { recursive: true })
  const manifest = {}, cachedFiles = new Set()
  for (const { text } of items) {
    const file = audioFile(text)
    if (validWav(await readFile(new URL(file, directory)).catch(() => null))) cachedFiles.add(file)
  }
  const missing = items.filter(item => !cachedFiles.has(audioFile(item.text)))
  if (missing.length && !apiKey && !allowDeviceVoice) {
    throw new Error(`OpenAI audio is missing for ${missing.length} items. Set OPENAI_API_KEY in your environment or GitHub Actions repository secrets, then run npm run audio:generate again. Use --allow-device-voice only for an intentional device-voice preview.`)
  }
  for (const item of items) {
    const file = audioFile(item.text)
    if (!cachedFiles.has(file)) {
      if (!apiKey) continue
      console.log('Generating OpenAI audio: ' + item.id)
      const data = await generate(apiKey, item.text)
      if (!validWav(data)) throw new Error('Invalid generated WAV: ' + item.id)
      await writeFile(new URL(file + '.tmp', directory), data)
      await rename(new URL(file + '.tmp', directory), new URL(file, directory))
      cachedFiles.add(file)
    }
    manifest[item.id] = { file, text: item.text, model, voice }
  }
  // Publish only after every requested clip has succeeded; preserve the last manifest on failure.
  await writeFile(new URL('manifest.json.tmp', directory), JSON.stringify(manifest, null, 2) + '\n')
  await rename(new URL('manifest.json.tmp', directory), new URL('manifest.json', directory))
  return { ready: Object.keys(manifest).length, missing: items.length - Object.keys(manifest).length }
}
