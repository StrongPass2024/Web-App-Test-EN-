import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// Resolve Metro's content-named bundles at build time, including lazy chunks.
const files = (await readdir('dist', {recursive:true}))
  .map(p => p.replaceAll('\\','/'))
  .filter(p => /^(index\.html|manifest\.json|fonts\.css|words\.json|folio-\d+\.png|[\w-]+\.woff2|_expo\/.+\.(js|css)|audio\/listening\/manifest\.json)$/.test(p))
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
