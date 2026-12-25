import { createPractice } from './practice'
import { backup, parseFile } from './storageBackup'
import { syncQueue, upload } from './cloud'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export async function connect(guest, show, refresh) {
  if (!url || !key) return () => {}
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !key.startsWith('sb_publishable_')) throw Error('Invalid public configuration')
  const { createClient } = await import('@supabase/supabase-js')
  const client = createClient(url, key, {auth:{flowType:'pkce', storage:sessionStorage}})
  let current, generation = 0, active
  async function open(user) {
    const id = user?.id || null
    if (current === id) return
    current = id
    const version = ++generation
    active?.queue.close()
    if (active) window.removeEventListener('online', active.queue.flush)
    active = null
    guest.cloud = {client}
    show(guest)
    if (!user) return
    const cacheKey = 'folio-account:' + id
    const cached = JSON.parse(sessionStorage.getItem(cacheKey))
    const profiles = client.from('folio_profiles')
    let {data:profile,error} = await profiles.select().eq('id',id).maybeSingle()
    if (error && !cached) throw error
    if (!profile && !error) {
      const created = await client.from('folio_profiles').insert({display_name:''}).select().single()
      if (created.error) throw created.error
      profile = created.data
    }
    const remote = await client.from('folio_progress').select('revision,payload').eq('id',id).maybeSingle()
    if (remote.error && !cached) throw remote.error
    if (version !== generation) return
    const source = cached?.pending || remote.error ? cached : remote.data
    const records = new Map()
    const account = createPractice({
      getItem:k => records.get(k) ?? null,
      setItem:(k,v) => records.set(k,v),
      removeItem:k => records.delete(k),
    })
    if (source && !account.commit(parseFile(JSON.stringify(source.payload)))) throw Error()
    const cloud = { client, profile, user, guest, cacheKey, revision:source?.revision, status:'ready', syncedAt:cached?.syncedAt }
    const cache = pending => sessionStorage.setItem(cacheKey, JSON.stringify({revision:cloud.revision, syncedAt:cloud.syncedAt, pending, payload:backup(account.state)}))
    cloud.queue = syncQueue(async () => {
      cloud.revision = await upload(client, account.state, id, cloud.revision)
      cache(true)
    }, status => {
      cloud.status = status
      if (status==='saved') cloud.syncedAt=Date.now()
      try { cache(status !== 'saved') } catch { cloud.status = 'error' }
      refresh()
    })
    account.cloud = active = cloud
    account.onChange(cloud.queue.change)
    window.addEventListener('online', cloud.queue.flush)
    if (cached?.pending) cloud.queue.change()
    else cache(false)
    show(account)
  }
  const {data} = client.auth.onAuthStateChange((event,session) => {
    setTimeout(() => open(session?.user).catch(() => { current = undefined; guest.cloud.error = true; show(guest); refresh() }),0)
    if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') location.hash = 'history'
  })
  return () => {
    generation++
    data.subscription.unsubscribe()
    active?.queue.close()
    if (active) window.removeEventListener('online', active.queue.flush)
  }
}
