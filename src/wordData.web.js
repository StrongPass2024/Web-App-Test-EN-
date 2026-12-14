let cached
export async function loadWords() {
  if (!cached) {
    const response = await fetch(new URL('words.json', window.location.href))
    if (!response.ok) throw new Error('Cannot load word bank')
    cached = await response.json()
  }
  return cached
}
