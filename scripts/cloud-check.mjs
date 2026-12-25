// Test doubles are mounted only in an isolated local Playwright context.
import assert from 'node:assert/strict'
export async function checkAccount(page, url) {
  const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  const email = 'learner@example.invalid'
  const profile = {id,display_name:'Test learner',role:'student'}
  const guest = 'Local notebook'
  let progress = null
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('https://folio-test.supabase.co/**',async route => {
    const req = route.request()
    const {pathname} = new URL(req.url())
    const ok = json => route.fulfill({json,headers:{'access-control-allow-origin':'*'}})
    if (pathname==='/auth/v1/token') return ok({access_token:'test.session.token',refresh_token:'test-only',
      expires_in:3600,token_type:'bearer',user:{id,email}})
    if (pathname==='/auth/v1/logout') return ok({})
    if (pathname==='/auth/v1/user') return ok({id,email})
    if (pathname==='/rest/v1/folio_profiles') return ok([profile])
    if (pathname==='/rest/v1/folio_progress') {
      if (req.method()==='GET') return ok(progress ? [progress] : [])
      const payload = req.postDataJSON()
      progress = {id,revision:'first',...payload}
      return ok({id,revision:progress.revision})
    }
    if (/^\/rest\/v1\/folio_(tasks|work|members|rooms|history|solutions)$/.test(pathname)) return ok([])
    errors.push(pathname)
    return route.abort()
  })
  const button = name => page.getByRole('button',{name,exact:true}).first()
  const click = name => button(name).click()
  await page.goto(url)
  await click('Switch to English')
  await click('My notes')
  await click('New note')
  await page.getByLabel('Note title').fill(guest)
  await click('My progress')
  await page.getByLabel('Email',{exact:true}).fill(email)
  await page.getByLabel('Password',{exact:true}).fill('test-only')
  await click('Sign in')
  await button('ອອກຈາກລະບົບ').waitFor()
  assert.equal(progress,null)
  await click('Switch to English')
  await button('Sign out').waitFor()
  await page.getByText('student · saved',{exact:true}).waitFor()
  assert.deepEqual(progress.payload.data.notes,[])
  page.once('dialog',d=>d.accept())
  await click('Compare guest and account')
  await click('Copy guest data to account')
  await page.getByText('student · saved',{exact:true}).waitFor()
  assert.equal(progress.payload.data.notes[0].title,guest)
  await click('Teacher studio')
  await button('Join classroom').waitFor()
  assert.equal(await button('Create classroom').count(),0)
  await click('My progress')
  await click('Sign out')
  await button('Sign in').waitFor()
  assert.deepEqual(errors,[])
  console.log('Mock Supabase: guest isolation, consent, sync, student permissions and sign out')
}
