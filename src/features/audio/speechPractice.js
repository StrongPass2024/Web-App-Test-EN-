import ipa from './ipa.js'

export const wordsOf = text => text.match(/[A-Za-zé]+(?:['’-][A-Za-zé]+)*/gi) || []
const clean = word => word.toLowerCase().replace(/’/g, "'").replace(/é/g, 'e')
export function pronunciation(text) {
  return '/' + wordsOf(text).map(w => ipa[clean(w)] || '?').join(' ') + '/'
}

// Match words in order so a skipped or repeated word does not shift every later match.
export function compareSpeech(model, transcript) {
  const words = wordsOf(model)
  const target = words.map(clean)
  const heard = wordsOf(transcript).map(clean)
  const lengths = Array.from({ length: target.length + 1 }, () => new Uint16Array(heard.length + 1))
  for (let i = 1; i <= target.length; i++) {
    for (let j = 1; j <= heard.length; j++) {
      lengths[i][j] = target[i - 1] === heard[j - 1]
        ? lengths[i - 1][j - 1] + 1
        : Math.max(lengths[i - 1][j], lengths[i][j - 1])
    }
  }
  const result = words.map(word => ({ word, matched: false }))
  let i = target.length, j = heard.length
  while (i && j) {
    if (target[i - 1] === heard[j - 1]) {
      result[--i].matched = true
      j--
    } else if (lengths[i - 1][j] > lengths[i][j - 1]) i--
    else j--
  }
  return result
}

// Exam snapshots keep only the matches against the model, never the transcript.
export function speechAnswer(model, transcript) {
  return { matches: compareSpeech(model, transcript).map(w => w.matched) }
}

export function recognize(Engine, onResult, onFailure) {
  let engine, timer, ended = false
  function finish(text) {
    if (ended) return
    ended = true
    clearTimeout(timer)
    try { engine?.abort() } catch {}
    if (text === null) return
    if (text) onResult(text)
    else onFailure()
  }
  try {
    engine = new Engine()
    engine.lang = 'en-US'
    engine.continuous = false
    engine.interimResults = false
    engine.onresult = event => finish(event.results?.[0]?.[0]?.transcript?.trim())
    engine.onerror = engine.onend = () => finish()
    timer = setTimeout(() => finish(), 30000)
    engine.start()
  } catch { finish() }
  return () => finish(null)
}

// Compare short-window levels in this take only. This does not assess pronunciation.
export function recordingWarning(samples,sampleRate) {
  const size=Math.max(1,Math.round(sampleRate*0.05))
  const levels=[]
  let clipped=0
  for(let i=0;i+size<=samples.length;i+=size){
    let power=0
    for(let j=i;j<i+size;j++){
      power+=samples[j]**2
      if(Math.abs(samples[j])>=0.995)clipped++
    }
    levels.push(Math.sqrt(power/size))
  }
  if(levels.length<10)return 'short'
  levels.sort((a,b)=>a-b)
  const floor=levels[Math.floor(levels.length*0.1)]
  const high=levels[Math.floor(levels.length*0.9)]
  if(high<0.003)return 'quiet'
  if(clipped>samples.length*0.01)return 'clipping'
  if(floor>0.02 && high<floor*3)return 'steady'
  return ''
}
