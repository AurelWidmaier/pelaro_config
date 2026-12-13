import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { OG_IMAGE, PAGES, allPages, type PageMeta } from './src/seo/pages.ts'

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Google AdSense. Kommt nur beim Build auf die öffentlichen Seiten – nicht in den Admin-Bereich,
 * nicht auf die 404-Seite und nicht in die lokale Entwicklung. Die Einwilligung holt Googles
 * eigene Abfrage ein (AdSense → „Datenschutz und Mitteilungen“), die dieses Script mitlädt.
 */
const ADSENSE_SCRIPT = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9159148252983518"
     crossorigin="anonymous"></script>`

/** Titel, Beschreibung, Canonical, Open Graph und Twitter-Card einer Seite ins HTML schreiben. */
function withMeta(template: string, page: PageMeta, siteUrl: string, { noindex = false } = {}): string {
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  const tags = [
    `<meta property="og:type" content="${page.type ?? 'website'}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
  ]
  if (!noindex) tags.push(ADSENSE_SCRIPT)
  if (siteUrl) {
    const image = `${siteUrl}${page.image ?? OG_IMAGE.path}`
    tags.push(
      `<meta property="og:image" content="${image}" />`,
      `<meta property="og:image:width" content="${OG_IMAGE.width}" />`,
      `<meta property="og:image:height" content="${OG_IMAGE.height}" />`,
      `<meta property="og:image:alt" content="${escapeHtml(OG_IMAGE.alt)}" />`,
      `<meta name="twitter:image" content="${image}" />`,
    )
    if (!noindex) {
      tags.push(`<link rel="canonical" href="${siteUrl}${page.path}" />`, `<meta property="og:url" content="${siteUrl}${page.path}" />`)
    }
  }
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}" />`)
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
  let skip = false
  return {
    name: 'pelaro-seo-pages',
    apply: 'build',
    configResolved(config) {
      // Der zweite Build fürs Vorrendern (vite build --ssr) braucht das nicht
      skip = Boolean(config.build.ssr)
      outDir = config.build.outDir
      siteUrl = (loadEnv(config.mode, process.cwd(), 'VITE_').VITE_SITE_URL ?? '').replace(/\/$/, '')
    },
    closeBundle() {
      if (skip) return
      const template = readFileSync(join(outDir, 'index.html'), 'utf-8')
      // Leere App-Hülle für den Admin-Bereich (Netlify leitet /admin/* hierher) und die 404-Seite
      mkdirSync(join(outDir, 'admin'), { recursive: true })
      writeFileSync(
        join(outDir, 'admin', 'index.html'),
        withMeta(template, { path: '/admin', title: 'Pelaro Admin', description: 'Verwaltung' }, siteUrl, { noindex: true }),
      )
      writeFileSync(join(outDir, '404.html'), withMeta(template, PAGES.notFound, siteUrl, { noindex: true }))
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
