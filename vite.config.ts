import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { allPages, type PageMeta } from './src/seo/pages.ts'

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Titel, Beschreibung, Canonical und Open Graph einer Seite ins HTML schreiben. */
function withMeta(template: string, page: PageMeta, siteUrl: string): string {
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  const tags = [
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
  ]
  if (siteUrl) {
    tags.push(`<link rel="canonical" href="${siteUrl}${page.path}" />`, `<meta property="og:url" content="${siteUrl}${page.path}" />`)
  }
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
    .replace('</head>', `  ${tags.join('\n    ')}\n  </head>`)
}

/**
 * Beim Build bekommt jede öffentliche Seite eine eigene HTML-Datei mit passendem
 * Titel und Beschreibung (z. B. dist/tutorial/bremsen/index.html) – Suchmaschinen
 * sehen sie so schon ohne JavaScript. Dazu sitemap.xml und robots.txt.
 * Die Domain kommt aus VITE_SITE_URL (z. B. in .env.production).
 */
function seoPages(): Plugin {
  let outDir = 'dist'
  let siteUrl = ''
  return {
    name: 'pelaro-seo-pages',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
      siteUrl = (loadEnv(config.mode, process.cwd(), 'VITE_').VITE_SITE_URL ?? '').replace(/\/$/, '')
    },
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf-8')
      const pages = allPages()
      for (const page of pages) {
        const file = join(outDir, page.path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, withMeta(template, page, siteUrl))
      }

      const robots = ['User-agent: *', 'Disallow: /admin', '']
      if (siteUrl) {
        const urls = pages.map((page) => `  <url><loc>${siteUrl}${page.path}</loc></url>`).join('\n')
        writeFileSync(
          join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        )
        robots.push(`Sitemap: ${siteUrl}/sitemap.xml`, '')
      } else {
        this.warn('VITE_SITE_URL fehlt – sitemap.xml und Canonical-Links werden nicht erzeugt.')
      }
      writeFileSync(join(outDir, 'robots.txt'), robots.join('\n'))
    },
  }
}

const IMAGE_FILE = /\.(png|jpe?g|webp)$/i
const CONTENT_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

/** Bildliste eines cdn-Ordners – dieselbe Logik wie der Pages-Workflow. */
function cdnManifest(dir: string): string[] {
  if (!existsSync(dir)) return []
  const images = (folder: string) =>
    readdirSync(folder).filter((f) => IMAGE_FILE.test(f) && statSync(join(folder, f)).isFile())
  // Echte Fotos liegen je Rahmen in einem Unterordner: real/<rahmen>/<datei>
  if (normalize(dir).endsWith(normalize('bikes/real'))) {
    return readdirSync(dir)
      .filter((d) => statSync(join(dir, d)).isDirectory())
      .flatMap((d) => images(join(dir, d)).map((f) => `${d}/${f}`))
      .sort()
  }
  return images(dir).sort()
}

/**
 * Lokale Vorschau mit den Bildern aus cdn/ (npm run dev:local): Der Dev-Server
 * liefert cdn/ unter /cdn aus und erzeugt die manifest.json-Dateien, die sonst
 * erst der Pages-Workflow anlegt. Ohne sie fände der Konfigurator keine
 * KI-Komplettbikes und zeigte nur den Rahmen.
 */
function localCdn(): Plugin {
  const root = join(process.cwd(), 'cdn')
  return {
    name: 'pelaro-local-cdn',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/cdn', (req, res, next) => {
        const path = decodeURIComponent((req.url ?? '/').split('?')[0])
        const file = normalize(join(root, path))
        if (!file.startsWith(root)) return next()
        if (path.endsWith('/manifest.json')) {
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-cache')
          res.end(JSON.stringify(cdnManifest(dirname(file))))
          return
        }
        if (!existsSync(file) || !statSync(file).isFile()) return next()
        res.setHeader('Content-Type', CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream')
        res.setHeader('Cache-Control', 'no-cache')
        createReadStream(file).pipe(res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoPages(), localCdn()],
  server: {
    watch: {
      // Bildordner gehören nicht zur App. Unter Windows sind Dateien beim
      // Hineinkopieren kurz gesperrt (EBUSY), was den Dev-Server sonst abstürzen lässt.
      ignored: ['**/_incoming/**', '**/cdn/**', '**/dist/**'],
    },
  },
})
