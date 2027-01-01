import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const directory = new URL('../public/', import.meta.url)
const root = new URL('https://example.org/Web-App-Test-EN-/')

test('the Folio favicons, touch icon and PWA icons resolve within the Pages directory', async () => {
  const html = await readFile(new URL('index.html', directory), 'utf8')
  const links = new Map([...html.matchAll(/<link rel="([^"]+)" href="([^"]+)"/g)]
    .map(([, rel, href]) => [rel, new URL(href, root)]))
  const manifestUrl = links.get('manifest')
  assert.equal(manifestUrl.href, new URL('manifest.json', root).href)
  const manifest = JSON.parse(await readFile(new URL('manifest.json', directory), 'utf8'))
  assert.equal(manifest.theme_color, '#6D4AFF')
  assert.equal(manifest.background_color, '#F7F6FC')
  for (const key of ['start_url', 'scope']) assert.equal(new URL(manifest[key], manifestUrl).href, root.href)

  const icons = new Map()
  for (const { src, sizes, type } of manifest.icons) {
    assert.ok(src.startsWith('./'))
    const url = new URL(src, manifestUrl)
    assert.ok(url.href.startsWith(root.href))
    const png = await readFile(new URL(src, directory))
    assert.equal(type, 'image/png')
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a')
    assert.equal(sizes, png.readUInt32BE(16) + 'x' + png.readUInt32BE(20))
    icons.set(url.href, sizes)
  }
  for (const size of ['192x192', '512x512']) {
    assert.ok(manifest.icons.some(icon => icon.sizes === size && (icon.purpose || 'any') === 'any'))
  }
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'))
  const favicons = [...html.matchAll(/<link rel="icon" href="([^"]+)"[^>]*sizes="([^"]+)"/g)]
  assert.deepEqual(favicons.map(([, , sizes]) => sizes).sort(), ['16x16', '32x32'])
  for (const [, path, sizes] of favicons) assert.equal(icons.get(new URL(path, root).href), sizes)
  assert.equal(icons.get(links.get('apple-touch-icon').href), '180x180')
})
