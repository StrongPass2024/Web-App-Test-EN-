import assert from 'node:assert/strict'
import { chromium } from 'playwright'

// Exercise the production export in an isolated browser, without a network or a user's profile.
const mobile = process.argv.includes('--mobile')
const viewport = mobile ? { width: 375, height: 812 } : { width: 1280, height: 800 }
const channel = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'chrome'
const browser = await chromium.launch({ channel })
const page = await browser.newPage({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' })
page.setDefaultTimeout(8000)
const errors = []
page.on('pageerror', error => { errors.push(error.message); console.error(page.url(), error.message) })
const base = 'http://localhost/Folio/'
await page.route('**/*', async route => {
  const url = route.request().url()
  if (!url.startsWith(base)) return route.abort()
  const path = url.slice(base.length) || 'index.html'
  if (!/^[\w./-]+$/.test(path) || path.includes('..')) return route.abort()
  try { await route.fulfill({ path: 'dist/' + path }) }
  catch { await route.fulfill({ status: 404, body: '' }) }
})
const seed = {
  learning: { 'g-be': { stage: 'done', completed: true, index: 0 } },
  words: { book: { saved: true } },
  notes: [{ id: 'test1', title: 'Study note', body: 'Test ລາວ ไทย', tags: '', tasks: [],
    updatedAt: 1000, color: 0, pinned: false, trashed: false, lessonId: null }],
  preferences: { wordGoal: 10 },
  drafts: { 'read-bag': 'Keep this draft.' },
}
await page.addInitScript(data => {
  for (const [key, value] of Object.entries(data)) {
    const name = 'folio-english-1:' + key
    if (localStorage.getItem(name) === null) localStorage.setItem(name, JSON.stringify(value))
  }
}, seed)

function inspectText() {
  const rgb = color => color.match(/[\d.]+/g).map(Number)
  function luminance(color) {
    return color.slice(0,3).reduce((sum, n, i) => {
      const v = n / 255
      return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    }, 0)
  }
  const cache = new Map()
  function background(el) {
    if (!el) return [255,255,255]
    if (cache.has(el)) return cache.get(el)
    const [r,g,b,a = 1] = rgb(getComputedStyle(el).backgroundColor)
    const result = a === 1 ? [r,g,b] : background(el.parentElement).map((x,i) => x*(1-a) + [r,g,b][i]*a)
    cache.set(el,result)
    return result
  }
  const failures = []
  let count = 0, minimum = 21
  for (const el of document.querySelectorAll('#root *')) {
    if (!el.clientHeight || el.closest('svg,[aria-hidden="true"],[hidden]')) continue
    const text = Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
      || (el.tagName === 'INPUT' ? el.placeholder : '')
    if (!text) continue
    const style = getComputedStyle(el)
    if (style.visibility !== 'visible') continue
    count++
    const fg = rgb(getComputedStyle(el, el.tagName === 'INPUT' ? '::placeholder' : null).color)
    const bg = background(el)
    const [a,b] = [luminance(fg),luminance(bg)].sort((x,y)=>x-y)
    const ratio = (b + 0.05)/(a + 0.05)
    const size = parseFloat(style.fontSize)
    const required = size >= 24 || (size >= 18.67 && +style.fontWeight >= 700) ? 3 : 4.5
    minimum = Math.min(minimum,ratio)
    if (ratio < required) failures.push(['contrast', text.slice(0,45), ratio.toFixed(2), fg,bg])
    if (/[\u0e00-\u0eff]/.test(text) && (parseFloat(style.lineHeight) < size * 1.65 - 0.05 ||
      el.clientHeight < size * 1.65 - 1)) failures.push(['line height',text.slice(0,40),style.lineHeight,el.clientHeight])
    if (/[\u0e00-\u0eff]/.test(text) && style.overflowY === 'hidden' && style.textOverflow !== 'ellipsis'
      && el.scrollHeight > el.clientHeight + 1) failures.push(['clipped', text.slice(0,45), el.scrollHeight, el.clientHeight])
    if (/\u25a1|\ufffd/.test(text)) failures.push(['glyph', text.slice(0,45)])
  }
  if (document.documentElement.scrollWidth > innerWidth) failures.push(['overflow', innerWidth])
  return { count, minimum, failures }
}

const routes = ['learn','notes','grammar','courses','path/reading','words','cards','build','speak','listen','library','mistakes','history','studio','about','about/guide','about/install']
const labels = { en: 'Switch to English', lo: 'ປ່ຽນເປັນພາສາລາວ', th: 'เปลี่ยนเป็นภาษาไทย' }
const button = name => page.getByRole('button', { name, exact: true }).first()
const failures = []

async function checkGuideAndAnswers() {
  await button(labels.en).click()
  if (mobile) await button('Open menu').click()
  await button('About & Guide').click()
  const area = page.locator('#folio-page')
  await area.getByText('About Folio', { exact: true }).waitFor()
  await button('How to install').click()
  await page.waitForURL(base + '#about/install')
  await button('Android').click()
  await area.getByText(/Add to Home screen/).waitFor()
  await button('iPhone / iPad').click()
  await area.getByText(/Open as Web App/).waitFor()
  await button('Computer').click()
  await area.getByText(/Install page as app/).waitFor()
  await area.getByText(/Ready offline/).waitFor()
  await button('How to use').click()
  await area.getByRole('button', { name: 'Placement test', exact: true }).click()
  await area.getByText('My keys ___ on the table.').waitFor()
  await page.goto(base + '#listen')
  const wrong = button('A chocolate cake · Incorrect')
  const right = button('A cheese sandwich · Correct')
  await button('A chocolate cake').click()
  assert.equal(await wrong.count() + await right.count(), 0)
  await button('Check answer').click()
  for (const theme of ['light', 'dark']) {
    await button('Change theme').click()
    await page.locator('html[data-theme="' + theme + '"]').waitFor()
    for (const [choice, token] of [[wrong, 'danger'], [right, 'success']]) {
      const colors = await choice.evaluate((el, name) => {
        const style = getComputedStyle(el)
        const icon = el.querySelector('svg')
        return [style.getPropertyValue('--' + name).trim(), style.borderTopColor,
          getComputedStyle(icon).stroke, style.backgroundColor]
      }, token)
      const [hex, border, stroke, fill] = colors
      assert.equal(stroke, border)
      assert.notEqual(fill, border)
      assert.equal(border, 'rgb(' + hex.slice(1).match(/../g).map(v=>parseInt(v,16)).join(', ') + ')')
    }
    const report = await page.evaluate(inspectText)
    assert.deepEqual(report.failures, [])
    console.log(theme, 'checked answers and contrast OK, minimum ratio', report.minimum.toFixed(2))
  }
  await button('Try again').click()
  assert.equal(await wrong.count() + await right.count(), 0)
}

async function checkActivities() {
  const area = page.locator('#folio-page')
  const here = name => area.getByRole('button',{name,exact:true}).first()
  const menu = name => page.locator('#folio-navigation').getByRole('button',{name,exact:true}).first().click()
  const english = () => button('Switch to English').click()
  const lao = () => button('ປ່ຽນເປັນພາສາລາວ').click()
  const thai = () => button('เปลี่ยนเป็นภาษาไทย').click()
  await english()
  await button('Change theme').click()
  for (const name of ['Grammar lab','Lesson library','Read & write']) {
    await menu(name)
    const search = area.getByLabel('Search lessons',{exact:true})
    await search.click()
    assert.equal(await search.getAttribute('placeholder'), 'Search lessons')
    assert.equal(await search.evaluate(el=>getComputedStyle(el).borderTopColor), 'rgb(232, 93, 63)')
    assert.ok(await search.locator('..').locator('svg').count())
    if (name==='Grammar lab') {
      await search.fill('Present simple')
      await area.getByText('Present simple',{exact:true}).waitFor()
      await lao()
      await area.getByText('Present simple',{exact:true}).waitFor()
      await english()
      await search.fill('')
    }
  }
  console.log('Lesson search, focus and grammar subtitles OK')
  await menu('Sentence builder')
  for (const level of ['A1','A2','B1','B2','C1','C2']) {
    await here(level).click()
    await area.getByText('1 / 12',{exact:true}).waitFor()
  }
  await here('All levels').click()
  await area.getByText('1 / 72',{exact:true}).waitFor()
  const fix = here('Correct the sentence')
  assert.ok((await fix.boundingBox()).width < 240)
  await fix.click()
  await area.getByLabel('Rewrite',{exact:true}).waitFor()
  console.log('Sentence deck filters and correction OK')
  await menu('Word bank')
  await area.getByLabel('Find a word or phrase',{exact:true}).fill('ability')
  await area.getByText('ability',{exact:true}).first().click()
  const report = here('Report an issue')
  await report.waitFor()
  assert.ok((await report.boundingBox()).width < 200)
  await thai()
  await area.getByText('ความสามารถ',{exact:true}).first().waitFor()
  await lao()
  await area.getByText('ຄວາມສາມາດ',{exact:true}).first().waitFor()
  await english()
  console.log('Expanded word bank, translations and report button OK')
  await menu('Flashcards')
  await page.evaluate(()=>{ window.speechSynthesis.speak = u => { window.spoken = {text:u.text,lang:u.lang} } })
  await here('Listen').click()
  await page.waitForFunction(()=>window.spoken?.text)
  const spoken = await page.evaluate(()=>window.spoken)
  assert.equal(spoken.lang,'en-US')
  await here(spoken.text).waitFor()
  assert.equal(await here('Got it').isDisabled(), true)
  await here('Words from notes').waitFor()
  await here('Bookmarked words').waitFor()
  console.log('Speech API received the current card without flipping it')
  await menu('Speaking studio')
  await here('Listen to the English explanation').waitFor()
  console.log('English explanation label OK')
}

try {
  await page.goto(base + '#learn')
  await page.locator('#folio-page').waitFor()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  for (const theme of ['light','dark']) {
    if (theme === 'dark') {
      await button(labels.en).click()
      await button('Change theme').click()
    }
    await page.locator('html[data-theme="'+theme+'"]').waitFor()
    for (const [lang,label] of Object.entries(labels)) {
      await button(label).click()
      await page.locator('html[lang="'+lang+'"]').waitFor()
      await page.evaluate(() => document.fonts.ready)
      const {root} = await cdp.send('DOM.getDocument')
      for (const [code,family] of [['th','Thai'],['lo','Lao']]) {
        const {nodeId} = await cdp.send('DOM.querySelector', {nodeId:root.nodeId,selector:'[aria-label="'+labels[code]+'"]'})
        const {fonts} = await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
        assert.ok(fonts.some(f=>f.familyName.includes(family) && f.glyphCount > 0),JSON.stringify(fonts))
      }
      let count=0, minimum=21
      for (const route of routes) {
        const old = await page.locator('#folio-page').elementHandle()
        if (page.url().split('#')[1] !== route) {
          await page.evaluate(hash => { location.hash = hash }, route)
          await page.waitForFunction(el => !el.isConnected, old)
        }
        await old.dispose()
        await page.locator('#folio-page').waitFor()
        if (route === 'words') await page.getByText('a.m.', { exact:true }).first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        if (!mobile) assert.equal(await page.locator('#folio-navigation [aria-current="page"]').count(),1,route)
        const report = await page.evaluate(inspectText)
        if (report.failures.length) failures.push([theme,lang,route,report.failures.slice(0,3)])
        count+=report.count
        minimum=Math.min(minimum,report.minimum)
      }
      console.log(theme,lang,routes.length,'pages',count,'text checks, min ratio',minimum.toFixed(2))
    }
  }
  const saved = await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,JSON.parse(localStorage.getItem('folio-english-1:'+k))])),Object.keys(seed))
  assert.deepEqual(saved,seed)
  await checkGuideAndAnswers()
  if (!mobile) await checkActivities()
  assert.deepEqual(errors,[])
  assert.deepEqual(failures,[])
  console.log('Language fonts, text checks and saved records OK')
} finally { await browser.close() }
