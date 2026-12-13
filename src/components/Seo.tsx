import { useEffect } from 'react'
import { OG_IMAGE, SITE_NAME, type PageMeta } from '../seo/pages'
import { siteUrl } from '../seo/url'

interface SeoProps {
  meta: PageMeta
  /** Strukturierte Daten (schema.org) für Google */
  jsonLd?: object | object[]
  noindex?: boolean
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

/**
 * Setzt Titel, Beschreibung, Canonical und Open Graph der aktuellen Seite.
 * Beim Build bekommt jede Seite dieselben Angaben schon ins HTML (scripts/prerender.mjs).
 * Die strukturierten Daten stehen direkt im Seiteninhalt – so sind sie auch im
 * vorgerenderten HTML enthalten.
 */
export function Seo({ meta, jsonLd, noindex }: SeoProps) {
  useEffect(() => {
    const url = siteUrl(meta.path)
    const image = siteUrl(meta.image ?? OG_IMAGE.path)
    document.title = meta.title
    setMeta('name', 'description', meta.description)
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
    setMeta('property', 'og:type', meta.type ?? 'website')
    setMeta('property', 'og:title', meta.title)
    setMeta('property', 'og:description', meta.description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:image', image)
    setMeta('name', 'twitter:title', meta.title)
    setMeta('name', 'twitter:description', meta.description)
    setMeta('name', 'twitter:image', image)
    setCanonical(url)
  }, [meta.path, meta.title, meta.description, meta.type, meta.image, noindex])

  if (!jsonLd) return null
  // JSON.stringify maskiert "<" nicht – damit kein Text den Script-Block beenden kann
  const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
