import { backup, parseFile } from './storageBackup.js'

// Compare-and-swap prevents silent replacement by an older tab or another device.
export async function upload(client, state, owner, previous) {
  const payload = backup(state)
  parseFile(JSON.stringify(payload))
  const table = client.from('folio_progress')
  const operation = previous
    ? table.update({payload, revision: crypto.randomUUID()}).eq('id', owner).eq('revision', previous)
    : table.insert({id:owner,payload})
  const { data, error } = await operation.select('id,revision').single()
  if (error || data?.id !== owner) throw Error('Sync conflict')
  return data.revision
}

export function syncQueue(send, notify) {
  let pending = false, running = false, closed = false, timer
  async function flush() {
    if (closed || !pending || running) return
    running = true
    pending = false
    try {
      await send()
      if (!closed && !pending) notify('saved')
    } catch {
      pending = true
      if (!closed) notify('error')
      return
    } finally { running = false }
    if (pending) await flush()
  }
  return {
    flush,
    change() {
      if (closed) return
      pending = true
      notify('pending')
      clearTimeout(timer)
      timer = setTimeout(flush, 900)
    },
    close() { closed = true; clearTimeout(timer) },
    busy: () => running || pending,
  }
}
