/**
 * Vorrendern nach dem Build: Jede öffentliche Seite (siehe src/seo/pages.ts) bekommt
 * ihren fertigen Inhalt ins HTML, dazu die 404-Seite. Der Teilekatalog wird vorher
 * aus der Datenbank geladen, damit Preise in Ratgeber und Konfigurator aktuell sind.
 *
 * Läuft als Teil von `npm run build` nach dem Client- und dem SSR-Build.
 */
import { existsSync, readFileSync, readdirSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = resolve('dist')
const ssrDir = resolve('dist-ssr')
const { render, loadCatalog, allPages, PAGES } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)

await loadCatalog()

const ROOT = '<div id="root"></div>'

function inject(file, url) {
  const html = readFileSync(file, 'utf-8')
  if (!html.includes(ROOT)) throw new Error(`${file}: <div id="root"></div> nicht gefunden`)
  writeFileSync(file, html.replace(ROOT, `<div id="root">${render(url)}</div>`))
}

let count = 0
for (const page of allPages()) {
  const file = join(dist, page.path, 'index.html')
  if (!existsSync(file)) throw new Error(`Fehlt: ${file}`)
  inject(file, page.path)
  // Unterseiten als <pfad>.html statt <pfad>/index.html ablegen: Netlify liefert dann
  // /konfigurator direkt mit 200 aus, statt erst auf /konfigurator/ umzuleiten –
  // passend zu Canonical-Link und Sitemap (ohne Schrägstrich am Ende).
  if (page.path !== '/') {
    renameSync(file, join(dist, `${page.path}.html`))
    const dir = join(dist, page.path)
    if (readdirSync(dir).length === 0) rmdirSync(dir)
  }
  count++
}

// 404-Seite: eine Adresse, die es sicher nicht gibt
inject(join(dist, '404.html'), `${PAGES.notFound.path}/seite-nicht-gefunden`)

rmSync(ssrDir, { recursive: true, force: true })
console.log(`Vorgerendert: ${count} Seiten + 404.html`)
