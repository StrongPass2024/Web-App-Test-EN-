import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createPractice } from '../src/core/practice.js'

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
  let count = 0, minimum = 21, primaryMinimum = 21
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
    if (el.closest('[data-primary="true"]:not(:disabled)')) primaryMinimum = Math.min(primaryMinimum, ratio)
    if (ratio < required) failures.push(['contrast', text.slice(0,45), ratio.toFixed(2), fg,bg])
    if (/[\u0e00-\u0eff]/.test(text) && (parseFloat(style.lineHeight) < size * 1.65 - 0.05 ||
      el.clientHeight < size * 1.65 - 1)) failures.push(['line height',text.slice(0,40),style.lineHeight,el.clientHeight])
    if (/[\u0e00-\u0eff]/.test(text) && style.overflowY === 'hidden' && style.textOverflow !== 'ellipsis'
      && el.scrollHeight > el.clientHeight + 1) failures.push(['clipped', text.slice(0,45), el.scrollHeight, el.clientHeight])
    if (/\u25a1|\ufffd/.test(text)) failures.push(['glyph', text.slice(0,45)])
  }
  if (document.documentElement.scrollWidth > innerWidth) failures.push(['overflow', innerWidth])
  return { count, minimum, primaryMinimum, failures }
}

const routes = ['learn','review','notes','grammar','courses','path/reading','words','cards','build','speak','listen','listen/cafe/dictation/0','library','mistakes','history','studio','about','about/guide','about/install']
const labels = { en: 'Switch to English', lo: 'ປ່ຽນເປັນພາສາລາວ', th: 'เปลี่ยนเป็นภาษาไทย' }
const button = name => page.getByRole('button', { name, exact: true }).first()
const failures = []

async function visit(route) {
  const old = await page.locator('#folio-page').elementHandle()
  if (page.url().split('#')[1] !== route) {
    await page.evaluate(hash => { location.hash = hash }, route)
    await page.waitForFunction(el => !el.isConnected, old)
  }
  await old.dispose()
  await page.locator('#folio-page').waitFor()
}

async function checkAppearance() {
  const area = page.locator('#folio-page')
  const day = Date.UTC(2027, 0, 1) / 86400000
  await page.clock.setFixedTime(await page.evaluate(() => new Date(2027, 0, 1, 12).getTime()))
  await page.evaluate(d => {
    localStorage.setItem('folio-english-1:daily', JSON.stringify({ [d]: 0, [d-1]: 2, [d-2]: 0 }))
  }, day)
  await visit('history')
  await page.reload()
  await button(labels.en).click()
  await button('Text size · 200%').click()
  await button('Text size · 100%').click()
  const expected = {
    lo: ['1 ມ.ກ.', 'ຍອມຮັບໄດ້', '3/4 ມື້', 'ເບິ່ງຂໍ້ຄວາມ'],
    th: ['1 ม.ค.', 'ยอมรับได้', '3/4 วัน', 'แสดงบทพูด'],
    en: ['1 Jan', 'ຍອມຮັບໄດ້ · ยอมรับได้', '3/4 days', 'Show transcript'],
  }
  const palettes = {
    light: {
      Lavender: ['#6D4AFF', '#5B38EB', '#EFEBFF', '#FFFFFF'],
      Teal: ['#0F766E', '#115E59', '#CCFBF1', '#FFFFFF'],
      Indigo: ['#4338CA', '#3730A3', '#EEF2FF', '#FFFFFF'],
    },
    dark: {
      Lavender: ['#A78BFA', '#C4B5FD', 'rgba(167, 139, 250, 0.16)', '#1B1433'],
      Teal: ['#2DD4BF', '#5EEAD4', 'rgba(45, 212, 191, 0.16)', '#042F2E'],
      Indigo: ['#818CF8', '#A5B4FC', 'rgba(129, 140, 248, 0.18)', '#1E1B4B'],
    },
  }
  for (const [theme, colors] of Object.entries(palettes)) {
    await button(labels.en).click()
    if (await page.locator('html').getAttribute('data-theme') !== theme) await button('Change theme').click()
    await page.locator('html[data-theme="' + theme + '"]').waitFor()
    const status = await page.evaluate(() => ['--success', '--danger', '--warning'].map(name =>
      getComputedStyle(document.documentElement).getPropertyValue(name)))
    for (const [label, palette] of Object.entries(colors)) {
      await button(labels.en).click()
      await button(label).click()
      const selector = 'html[data-accent="' + label.toLowerCase() + '"]'
      await page.locator(selector).waitFor()
      await page.reload()
      await area.locator('[data-swatch]').first().waitFor()
      assert.equal(await page.locator(selector).count(), 1)
      assert.equal(await button(label).getAttribute('aria-pressed'), 'true')
      assert.equal(await area.locator('[data-swatch] svg').count(), 1)
      const tokens = await page.evaluate(() =>
        ['--accent', '--accent-hover', '--accent-soft', '--accent-text', '--success', '--danger', '--warning'].map(name =>
          getComputedStyle(document.documentElement).getPropertyValue(name).trim()))
      assert.deepEqual(tokens, [...palette, ...status.map(s => s.trim())])
      let minimum = 21
      for (const [lang, [date, gloss, days, transcript]] of Object.entries(expected)) {
        await button(labels[lang]).click()
        for (const route of ['learn', 'words', 'listen', 'listen/cafe/dictation/1', 'history']) {
          await visit(route)
          if (route === 'learn') await area.getByText(date + ' ·').first().waitFor()
          if (route === 'words') {
            await area.locator('[data-search-field] input').fill('acceptable')
            await area.getByText(gloss, { exact: true }).first().waitFor()
            assert.equal(await area.getByText('ยอมรับได้ · ยอมรับได้').count(), 0)
          }
          if (route.startsWith('listen')) {
            assert.equal(await area.locator('select').count(), 1)
            if (route === 'listen') {
              await button(transcript).click()
              await area.locator('[data-transcript]').waitFor()
            } else {
              assert.equal(await area.locator('[data-transcript]').count(), 0)
              await area.locator('textarea').fill('I would like small coffee and a cheze sandwich please')
              await area.locator('textarea').press('Enter')
              await area.locator('[data-diff="wrong"]').waitFor()
              assert.equal(await area.locator('[data-diff="correct"]').count(), 9)
              assert.equal(await area.locator('[data-diff="missing"]').count(), 1)
            }
          }
          if (route === 'history') {
            await area.getByText(days).first().waitFor()
            const tops = await area.locator('[data-swatch]').evaluateAll(nodes =>
              nodes.map(node => node.getBoundingClientRect().top))
            assert.equal(tops.length, 3)
            assert.equal(new Set(tops).size, 1)
          }
          await page.evaluate(() => document.fonts.ready)
          const report = await page.evaluate(inspectText)
          assert.deepEqual(report.failures, [], [theme, label, lang, route].join(' '))
          minimum = Math.min(minimum, report.primaryMinimum)
        }
      }
      const primary = area.locator('[data-primary="true"]:enabled').first()
      await primary.hover()
      assert.match(await primary.evaluate(el => getComputedStyle(el).boxShadow), /rgba\(109, 74, 255, 0\.22\)/)
      const hover = await page.evaluate(inspectText)
      assert.deepEqual(hover.failures, [])
      assert.ok(minimum >= 4.5 && minimum < 21 && hover.primaryMinimum >= 4.5 && hover.primaryMinimum < 21)
      console.log(theme, label, '3 languages × 5 views, primary contrast', minimum.toFixed(2), 'hover', hover.primaryMinimum.toFixed(2))
    }
  }
}

async function checkLegacySettingsAndExercises() {
  const saved = new Map()
  const practice = createPractice({ getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) })
  const set = practice.state.catalog.sets.find(set => set.id === 'GrammarA1')
  assert.ok(practice.begin(set))
  const resultId = practice.finish()
  assert.ok(practice.begin(set, undefined, undefined, 'practice'))
  const preferences = JSON.stringify({ wordGoal: 15, accent: 'coral', dictationSpeed: 1.25 })
  await page.evaluate(({ session, preferences }) => {
    localStorage.setItem('folio-english-1:session', JSON.stringify(session))
    localStorage.setItem('folio-english-1:preferences', preferences)
  }, { session: practice.state.session, preferences })
  await page.reload()
  await button(labels.en).click()
  assert.equal(await page.locator('html').getAttribute('data-accent'), 'lavender')
  assert.equal(await button('Lavender').getAttribute('aria-pressed'), 'true')
  const exercises = ['mission', 'lesson/g-be', 'lesson/read-bag', 'placement', 'placement/adaptive',
    'cards/g-be', 'words/due', 'exam', 'result/' + resultId]
  for (const theme of ['light', 'dark']) {
    await button(labels.en).click()
    await button('Change theme').click()
    await page.locator('html[data-theme="' + theme + '"]').waitFor()
    for (const [lang, label] of Object.entries(labels)) {
      await button(label).click()
      for (const route of exercises) {
        await visit(route)
        if (route === 'words/due') await page.locator('#folio-page [data-search-field]').waitFor()
        await page.evaluate(() => document.fonts.ready)
        const report = await page.evaluate(inspectText)
        if (report.failures.length) failures.push([theme, lang, route, report.failures.slice(0, 3)])
      }
    }
  }
  assert.equal(await page.evaluate(() => localStorage.getItem('folio-english-1:preferences')), preferences)
  console.log('Legacy settings unchanged,', exercises.length, 'additional views in all languages and themes')
}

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

async function checkShortPractice() {
  const area = page.locator('#folio-page')
  const press = name => button(name).click()
  const saved = key => page.evaluate(k => JSON.parse(localStorage.getItem('folio-english-1:' + k)), key)
  await press(labels.en)
  await page.goto(base + '#learn')
  await press('Start review')
  await page.waitForURL(base + '#review')
  await page.reload()
  await area.getByText('1 / 5', { exact: true }).waitFor()
  await press('Skip')
  await area.getByText('2 / 5', { exact: true }).waitFor()
  await press('Back')
  for (let i = 1; i <= 5; i++) {
    await area.getByText(i + ' / 5', { exact: true }).waitFor()
    await area.locator('[aria-pressed="false"]').first().click()
    await press('Check answer')
    await area.getByText(/^(✓ Correct|✗ Incorrect)$/).waitFor()
    if (i === 2) {
      await press('Back')
      await area.getByText('1 / 5', { exact: true }).waitFor()
      await press('Next')
    }
    await press(i === 5 ? 'See score' : 'Next')
  }
  await area.getByText(/Done for today/).waitFor()
  const [summary] = Object.values(await saved('review'))
  assert.equal(summary.rounds, 1)
  assert.equal(summary.total, 5)
  assert.equal((await saved('scores')).Vocabulary.total, 4)
  assert.deepEqual(Object.values(await saved('daily')), [4])
  await press('Practice another round')
  await press('Exit')
  await area.getByText(/Done for today/).waitFor()
  await page.goto(base + '#cards/g-be')
  await area.getByRole('button').filter({ hasText: 'Tap to flip' }).click()
  await press('Study again')
  const cards = await saved('flashcards')
  assert.equal(Object.keys(cards).length, 1)
  assert.equal(Object.values(cards)[0].stage, 0)
  assert.deepEqual(Object.values(await saved('daily')), [4])
  await page.goto(base + '#listen')
  await press('Show transcript')
  const transcript = area.locator('[data-transcript="cafe"]')
  await transcript.waitFor()
  assert.ok(await transcript.evaluate(el => el.previousElementSibling.textContent.includes('Hide transcript')))
  await press('Hide transcript')
  assert.equal(await transcript.count(), 0)
  await press('Dictation')
  for (const level of ['A2','B1','B2','C1','C2','A1']) {
    await press(level)
    await area.getByLabel('Type what you hear').waitFor()
    assert.equal(await button(level).getAttribute('aria-pressed'), 'true')
  }
  await page.evaluate(() => {
    window.played = []
    window.SpeechSynthesisUtterance = class {}
    window.speechSynthesis.getVoices = () => [{ voiceURI: 'test-english', lang: 'en-GB', name: 'Test voice' }]
    window.speechSynthesis.dispatchEvent(new Event('voiceschanged'))
    window.speechSynthesis.speak = u => { window.played.push(u) }
  })
  await area.getByLabel('Reading voice', { exact: true }).selectOption('test-english')
  await press('Listen & answer')
  assert.equal(await area.getByLabel('Reading voice', { exact: true }).inputValue(), 'test-english')
  await press('Dictation')
  assert.equal(await area.getByLabel('Reading voice', { exact: true }).inputValue(), 'test-english')
  assert.equal(await button('1×').getAttribute('aria-pressed'), 'true')
  assert.equal(await button('Ignore punctuation').getAttribute('aria-pressed'), 'true')
  for (const name of ['Loop', 'Check answer']) {
    assert.ok((await button(name).boundingBox()).width < 200)
  }
  await press('0.75×')
  await press('Listen')
  await page.waitForFunction(() => window.played.length === 1)
  assert.deepEqual(await page.evaluate(() => {
    const u = window.played[0]
    return [u.text, u.voice.voiceURI, u.rate]
  }), ['Good morning.', 'test-english', 0.75])
  await press('1.25×')
  await press('Loop')
  await page.waitForFunction(() => window.played.length === 2)
  await page.evaluate(() => window.played[1].onend({}))
  await page.waitForFunction(() => window.played.length === 3)
  assert.equal(await page.evaluate(() => window.played[2].rate), 1.25)
  await press('Stop')
  await page.evaluate(() => window.played[2].onend({}))
  assert.equal(await page.evaluate(() => window.played.length), 3)
  assert.equal(await area.getByText('สวัสดีตอนเช้า').count(), 0)
  await press('Show hint')
  await area.getByText('2 words · G… m…', { exact: true }).waitFor()
  await press('Show translation')
  await area.getByText('สวัสดีตอนเช้า').waitFor()
  await area.getByText('ສະບາຍດີຕອນເຊົ້າ').waitFor()
  const input = area.getByLabel('Type what you hear')
  await input.fill(' GOOD morning  ')
  await input.press('Enter')
  await area.getByText('✓ Correct', { exact: true }).waitFor()
  await press('Try again')
  await press('Ignore punctuation')
  await input.fill('good morning')
  await press('Check answer')
  await area.locator('[data-diff=wrong]').waitFor()
  await press('Next sentence')
  await press('Ignore punctuation')
  await input.fill('i woud like small coffee and a cheze sandwich please')
  await input.press('Enter')
  await area.locator('[data-diff=missing]').waitFor()
  assert.equal(await area.locator('[data-diff=wrong]').count(), 2)
  assert.equal(await area.locator('[data-diff=correct]').count(), 8)
  assert.equal(await area.getByText('woud', { exact: true }).evaluate(el => getComputedStyle(el).textDecorationLine), 'line-through')
  for (let i = 0; i < 2; i++) {
    await press('Change theme')
    for (const lang of ['lo','th','en']) {
      await press(labels[lang])
      const report = await page.evaluate(inspectText)
      assert.deepEqual(report.failures, [])
    }
  }
  await press('Added to Mistake notebook')
  await area.getByText('At the café · Sentence 2').click()
  await input.waitFor()
  assert.equal((await saved('dictation'))['cafe-1'].attempts, 1)
  await page.goto(base + '#history')
  await area.getByText('Dictation · 1/3', { exact: true }).waitFor()
  await press('Indigo')
  const downloading = page.waitForEvent('download')
  await press('Export JSON')
  const file = await readFile(await (await downloading).path())
  const data = JSON.parse(file).data
  assert.equal(data.preferences.accent, 'indigo')
  await press('Teal')
  await page.locator('html[data-accent="teal"]').waitFor()
  assert.deepEqual(data.dictation, await saved('dictation'))
  assert.deepEqual(data.flashcards, cards)
  assert.deepEqual(data.review, await saved('review'))
  page.once('dialog', d => d.accept())
  await press('Reset progress')
  await area.getByText('Progress reset.').waitFor()
  for (const k of ['review','flashcards','dictation','scores','daily']) assert.deepEqual(await saved(k), {})
  assert.equal((await saved('words')).book.saved, true)
  await area.locator('input[type=file]').setInputFiles({ name: 'practice.json', mimeType: 'application/json', buffer: file })
  await press('Back up and replace')
  await area.getByText('Import complete.').waitFor()
  await page.locator('html[data-accent="indigo"]').waitFor()
  assert.deepEqual(await saved('preferences'), data.preferences)
  for (const k of ['review','flashcards','dictation','scores','daily','words','notes','drafts']) {
    assert.deepEqual(await saved(k), data[k])
  }
  // Both restored sentences scored below 80% on the last attempt.
  // Check each in the review, revisit one, and only then finish the round.
  await page.goto(base + '#review')
  const first = await area.getByText(/^1 \/ [67]$/).innerText()
  const total = Number(first.slice(-1))
  for (let i = 1; i <= total - 4; i++) {
    await area.getByText(i + ' / ' + total, { exact: true }).waitFor()
    await press('Skip')
  }
  await input.waitFor()
  assert.equal(await button('1.25×').getAttribute('aria-pressed'), 'true')
  await press('Loop')
  await page.waitForFunction(() => window.played.length === 4)
  const heard = await page.evaluate(() => window.played[3].text)
  await input.fill(heard)
  await input.press('Enter')
  await area.getByText('✓ Correct', { exact: true }).waitFor()
  assert.equal(await area.locator('[data-diff=correct]').count(), heard.split(/\s+/).length)
  await page.evaluate(() => window.played[3].onend({}))
  assert.equal(await page.evaluate(() => window.played.length), 4)
  await press('Next')
  await press('Show hint')
  await input.fill('oops')
  await press('Check answer')
  await area.locator('[data-diff=missing]').first().waitFor()
  assert.equal(await button('Added to Mistake notebook').count(), 0)
  await press('Back')
  await area.getByText('✓ Correct', { exact: true }).waitFor()
  assert.equal(await input.inputValue(), heard)
  await press('Next')
  await area.getByText('✗ Incorrect', { exact: true }).waitFor()
  await press('Next')
  assert.deepEqual(await saved('dictation'), data.dictation)
  assert.deepEqual(await saved('scores'), data.scores)
  await press('Skip')
  await area.getByText(total + ' / ' + total, { exact: true }).waitFor()
  await press('Skip')
  await area.getByText('Score · 1 / ' + total, { exact: true }).waitFor()
  const before = data.scores.Listening
  assert.deepEqual((await saved('scores')).Listening, { correct: before.correct + 1, total: before.total + 2 })
  const retried = await saved('dictation')
  for (const id of Object.keys(data.dictation)) {
    assert.equal(retried[id].attempts, data.dictation[id].attempts + 1)
  }
  await page.goto(base + '#mistakes')
  await area.getByText('Dictation · 1', { exact: true }).waitFor()
  console.log('Daily review, speech controls, word diff, notebook, reset and JSON restore OK')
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
    assert.equal(await search.evaluate(el=>getComputedStyle(el).borderTopColor), 'rgb(109, 74, 255)')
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
  assert.equal(await page.locator('html').getAttribute('data-accent'), 'lavender')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  for (const theme of ['light','dark']) {
    if (theme === 'dark') {
      await button(labels.en).click()
      await button('Change theme').click()
    }
    await page.locator('html[data-theme="'+theme+'"]').waitFor()
    const bg = theme === 'dark' ? '#12101A' : '#F7F6FC'
    assert.deepEqual(await page.locator('meta[name="theme-color"]').evaluateAll(nodes => nodes.map(n => n.content)), [bg, bg])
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
        await visit(route)
        if (route === 'words') await page.getByText('a.m.', { exact:true }).first().waitFor()
        if (route === 'review') await page.locator('#folio-page').getByRole('progressbar').waitFor()
        await page.evaluate(() => document.fonts.ready)
        if (!mobile) {
          const active = page.locator('#folio-navigation [aria-current="page"]')
          assert.equal(await active.count(), 1, route)
          const [fill, ink, marker] = await active.evaluate(el => {
            const bar = el.firstElementChild
            const label = [...el.children].find(node => node.textContent.trim())
            return [getComputedStyle(el).backgroundColor, getComputedStyle(label).color, bar.offsetWidth]
          })
          assert.deepEqual([fill, ink, marker], theme === 'dark'
            ? ['rgba(167, 139, 250, 0.16)', 'rgb(167, 139, 250)', 3]
            : ['rgb(239, 235, 255)', 'rgb(109, 74, 255)', 3])
        }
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
  await checkShortPractice()
  await checkAppearance()
  await checkLegacySettingsAndExercises()
  assert.deepEqual(errors,[])
  assert.deepEqual(failures,[])
  console.log('Language fonts, text checks and saved records OK')
} finally { await browser.close() }
