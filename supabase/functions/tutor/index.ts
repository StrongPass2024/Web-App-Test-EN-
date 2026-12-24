import { tutorRequest } from './request.js'

Deno.serve(async req => {
  const origin = Deno.env.get('FOLIO_ORIGIN')
  if (!origin || req.headers.get('origin') !== origin) return new Response(null,{status:403})
  const headers = { 'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods':'POST, OPTIONS', 'Cache-Control':'no-store' }
  const reply = (status:number, text='') => Response.json({text},{status,headers})
  if (req.method === 'OPTIONS') return new Response(null,{headers})
  if (req.method !== 'POST' || Number(req.headers.get('content-length')) > 48000) return reply(400)
  const authorization = req.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ')) return reply(401)
  const endpoint = Deno.env.get('TUTOR_ENDPOINT')
  const apiKey = Deno.env.get('TUTOR_API_KEY')
  if (!endpoint?.startsWith('https://') || !apiKey) return reply(503)
  try {
    const base = Deno.env.get('SUPABASE_URL')
    const auth = {authorization, apikey:Deno.env.get('SUPABASE_ANON_KEY')!}
    const user = await fetch(base + '/auth/v1/user', {headers:auth})
    if (!user.ok || !(await user.json()).id) return reply(401)
    let payload
    try { payload = tutorRequest(await req.json(), Deno.env.get('TUTOR_MODEL')) }
    catch { return reply(400) }
    const limit = await fetch(base + '/rest/v1/rpc/folio_tutor_turn', {method:'POST',headers:{...auth,'Content-Type':'application/json'},body:'{}'})
    if (!limit.ok || await limit.json() !== true) return reply(429)
    const result = await fetch(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(25000),
      headers:{Authorization:'Bearer ' + apiKey,'Content-Type':'application/json'}, body:JSON.stringify(payload)})
    if (!result.ok) return reply(502)
    const text = (await result.json()).choices?.[0]?.message?.content
    return typeof text === 'string' && text.trim() ? reply(200,text.slice(0,3000)) : reply(502)
  } catch { return reply(503) }
})
