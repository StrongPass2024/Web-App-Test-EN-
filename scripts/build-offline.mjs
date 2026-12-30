import {glossesFor} from '../src/features/words/glossary.js'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// Keep navigation layout available even if a Pages edge no longer has an older CSS hash.
// Only inline Metro's global stylesheet. fonts.css has its own relative font URLs.
const indexPath = 'dist/index.html'
let html = await readFile(indexPath, 'utf8')
// Keep the theme available before the JS bundle and during offline startup.
const theme = await readFile('dist/theme.css', 'utf8')
html = html.replace('<link rel="stylesheet" href="./theme.css" />', () => '<style data-folio-theme>' + theme + '</style>')
if (!html.includes('<style data-folio-theme>')) throw Error('Missing Folio theme')
const globalStyle = /<link\b[^>]*\bhref="[^"]*?(_expo\/static\/css\/global-[\w-]+\.css)"[^>]*>/g
for (const [tag, file] of html.matchAll(globalStyle)) {
  if (tag.includes('rel="preload"')) {
    html = html.replace(tag, '')
    continue
  }
  const css = await readFile('dist/' + file, 'utf8')
  if (!css.trim() || /<\/style|@import|url\(/i.test(css)) throw Error('Expected self-contained global CSS')
  html = html.replace(tag, () => '<style data-folio-layout>' + css + '</style>')
}
if (!html.includes('<style data-folio-layout>')) throw Error('Missing global layout in web export')
await writeFile(indexPath, html)

// Let the first translated searches work while the full dictionary downloads.
const atlas=JSON.parse(await readFile('dist/words.json','utf8'))
const starter=atlas.filter(w=>glossesFor(w.word).length)
await writeFile('dist/word-starter.json',JSON.stringify(starter))

// Resolve Metro's content-named bundles at build time, including lazy chunks.
const files = (await readdir('dist', {recursive:true}))
  .map(p => p.replaceAll('\\','/'))
  .filter(p => !p.startsWith('_expo/static/css/global-'))
  .filter(p => /^(index\.html|manifest\.json|fonts\.css|words\.json|word-starter\.json|folio-(?:maskable-)?\d+\.png|[\w-]+\.woff2|_expo\/.+\.(js|css)|audio\/listening\/manifest\.json)$/.test(p))
  .sort()
if (!files.includes('index.html') || !files.includes('words.json') || !files.some(f=>f.endsWith('.js'))) throw Error('Incomplete web export')
const source = await readFile('scripts/offline-worker.js','utf8')
// Fail the export for invalid worker syntax before writing the installable artifact.
new Function(source)
const digest = createHash('sha256').update(source)
for (const file of files) digest.update(file).update(await readFile('dist/' + file))
const version = digest.digest('hex').slice(0,16)
await writeFile('dist/folio-worker.js', 'const version = "' + version + '"\nconst files = ' + JSON.stringify(files) + '\n' + source)
console.log('Offline pack',version,files.length,'files')
