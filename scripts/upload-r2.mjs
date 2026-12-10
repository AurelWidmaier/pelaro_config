// Lädt den Ordner cdn/ in den Cloudflare-R2-Bucket (Bilder, Videos, Manifeste).
//
//   node scripts/upload-r2.mjs            nur geänderte/neue Dateien (Größe + MD5 per ETag)
//   node scripts/upload-r2.mjs --all      alles neu hochladen
//   node scripts/upload-r2.mjs --dry-run  nur anzeigen
//
// Lokal reicht die Anmeldung per `cf auth login`; in GitHub Actions setzt der
// Workflow CLOUDFLARE_API_TOKEN und CLOUDFLARE_ACCOUNT_ID.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, relative, extname, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'cdn')
const BUCKET = process.env.R2_BUCKET ?? 'pelaro-images'
const ALL = process.argv.includes('--all')
const DRY = process.argv.includes('--dry-run')
const IMAGE = /\.(png|jpe?g|webp)$/i
// Unter Windows ist `cf` ein .cmd-Skript und braucht eine Shell
const CF = process.platform === 'win32' ? 'cf.cmd' : 'cf'
const cf = (args) => run(CF, args, { maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32' })

const TYPES = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mov': 'video/quicktime', '.json': 'application/json', '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
}

/** Manifeste wie früher im Pages-Workflow: welche Komplettbike-, Foto- und Export-Bilder es gibt. */
function writeManifests() {
  for (const dir of ['bikes', 'bikes/jpg', 'exports']) {
    const abs = join(ROOT, dir)
    mkdirSync(abs, { recursive: true })
    const files = readdirSync(abs, { withFileTypes: true })
      .filter((e) => e.isFile() && IMAGE.test(e.name))
      .map((e) => e.name)
      .sort()
    writeFileSync(join(abs, 'manifest.json'), JSON.stringify(files, null, 2) + '\n')
  }
  // Echte Fotos liegen je Rahmen in einem Unterordner: real/<rahmen>/<datei>
  const real = join(ROOT, 'bikes', 'real')
  mkdirSync(real, { recursive: true })
  const photos = readdirSync(real, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .flatMap((d) =>
      readdirSync(join(real, d.name), { withFileTypes: true })
        .filter((e) => e.isFile() && IMAGE.test(e.name))
        .map((e) => `${d.name}/${e.name}`),
    )
    .sort()
  writeFileSync(join(real, 'manifest.json'), JSON.stringify(photos, null, 2) + '\n')
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    if (e.isDirectory()) return walk(p)
    if (e.name.startsWith('.') || e.name === 'README.md') return []
    return [p]
  })
}

/** Was schon im Bucket liegt: Schlüssel -> ETag (MD5 bei normalen Uploads). */
async function remoteEtags() {
  const map = new Map()
  let cursor
  do {
    const args = ['r2', 'buckets', 'objects', 'list', '--bucket-name', BUCKET, '--per-page', '1000']
    if (cursor) args.push('--cursor', cursor)
    const { stdout } = await cf(args)
    if (process.env.CI && !cursor) console.log('Bucket-Liste (Anfang):', stdout.slice(0, 200).replace(/\s+/g, ' '))
    const res = JSON.parse(stdout)
    if (!Array.isArray(res) && !res.objects && !res.result) throw new Error(`Unerwartete Antwort: ${stdout.slice(0, 300)}`)
    const items = Array.isArray(res) ? res : (res.objects ?? res.result ?? [])
    for (const o of items) map.set(o.key, String(o.etag ?? '').replaceAll('"', ''))
    cursor = res.cursor ?? res.result_info?.cursor
    if (!(res.truncated ?? res.result_info?.is_truncated)) cursor = undefined
  } while (cursor)
  return map
}

writeManifests()
const files = walk(ROOT)
const remote = ALL ? new Map() : await remoteEtags().catch((e) => {
  console.warn('Bucket-Inhalt nicht lesbar, lade alles hoch:', e.message.split('\n')[0])
  return new Map()
})

const todo = files.filter((f) => {
  const key = relative(ROOT, f).split('\\').join('/')
  const md5 = createHash('md5').update(readFileSync(f)).digest('hex')
  return remote.get(key) !== md5
})
console.log(`${files.length} Dateien in cdn/, ${todo.length} hochzuladen nach R2-Bucket „${BUCKET}“`)

let done = 0
let failed = 0
async function upload(f) {
  const key = relative(ROOT, f).split('\\').join('/')
  const type = TYPES[extname(f).toLowerCase()] ?? 'application/octet-stream'
  if (DRY) return console.log('würde hochladen:', key, type, statSync(f).size)
  try {
    await cf(['r2', 'buckets', 'objects', 'upload', key, '--bucket-name', BUCKET, '--file', f, '--content-type', type, '-q'])
    done++
    console.log(`✓ ${key}`)
  } catch (e) {
    failed++
    // Beim ersten Fehler alles ausgeben, danach nur noch den Dateinamen
    if (failed === 1) console.error(`✗ ${key}\n--- stderr ---\n${e.stderr}\n--- stdout ---\n${e.stdout}\n--- ${e.message}`)
    else console.error(`✗ ${key}`)
  }
}

// 6 Uploads gleichzeitig
const queue = [...todo]
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await upload(queue.shift()) }))
console.log(`Fertig: ${done} hochgeladen, ${failed} Fehler`)
if (failed) process.exit(1)
