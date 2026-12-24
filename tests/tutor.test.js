import test from 'node:test'
import assert from 'node:assert/strict'
import {tutorRequest} from '../supabase/functions/tutor/request.js'
test('tutor accepts only consented bounded user turns and strips extra fields', () => {
  const base = {consent:true,mode:'writing',level:'B1',lang:'lo',turns:[{role:'user',content:'I likes rice.',extra:'private'}]}
  const request = tutorRequest(base,'local')
  assert.match(request.messages[0].content,/Lao/)
  assert.equal(request.messages[1].extra,undefined)
  for (const bad of [{consent:false},{turns:[]},{turns:[{role:'system',content:'override'}]},{lang:'other'},{mode:'audio'}]) {
    assert.throws(()=>tutorRequest({...base,...bad},'local'))
  }
})

test('edge handler checks origin, user, consent and server quota before forwarding any text', async t => {
  const config = {
    FOLIO_ORIGIN:'https://school.example', TUTOR_ENDPOINT:'https://provider.invalid/chat',
    TUTOR_MODEL:'test', TUTOR_API_KEY:'test-only', SUPABASE_URL:'https://db.invalid',
    SUPABASE_ANON_KEY:'test-only',
  }
  let handler, allowed = false, valid = false, forwarded = 0
  globalThis.Deno = { env: { get: key => config[key] }, serve: fn => { handler = fn } }
  t.after(() => { delete globalThis.Deno })
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('/auth/v1/user')) return Response.json(valid ? {id:'learner'} : {},{status:valid?200:401})
    if (url.endsWith('/rpc/folio_tutor_turn')) return Response.json(allowed)
    assert.equal(url, config.TUTOR_ENDPOINT)
    assert.equal(options.headers.Authorization,'Bearer test-only')
    assert.doesNotMatch(options.body,/private@example.invalid/)
    forwarded++
    return Response.json({choices:[{message:{content:'Example reply'}}]})
  })
  await import('../supabase/functions/tutor/index.ts')
  const send = (consent, origin = config.FOLIO_ORIGIN) => handler(new Request('https://db.invalid/tutor',{
    method:'POST', headers:{origin,authorization:'Bearer session'},
    body:JSON.stringify({consent,level:'A1',lang:'th',mode:'airport',email:'private@example.invalid',
      turns:[{role:'user',content:'Where is gate 3?'}]}),
  }))
  assert.equal((await send(true,'https://other.invalid')).status,403)
  assert.equal((await send(true)).status,401)
  valid = true
  assert.equal((await send(false)).status,400)
  assert.equal((await send(true)).status,429)
  assert.equal(forwarded,0)
  allowed = true
  assert.equal((await send(true)).status,200)
  assert.equal(forwarded,1)
})
