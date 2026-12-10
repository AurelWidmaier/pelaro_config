import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '../../components/Seo'
import type { BuildSummary } from '../../config/builds'
import type { PartSpec } from '../../config/parts'
import { loadCatalog } from '../../lib/catalog'
import { PAGES, RATGEBER, SITE_NAME, type RatgeberId } from '../../seo/pages'
import { breadcrumbLd, organizationLd, siteUrl } from '../../seo/url'
import { formatPrice, formatWeight } from '../../utils/format'
import styles from './Ratgeber.module.css'

/** Erstveröffentlichung und letzte inhaltliche Überarbeitung der Artikel (für Google). */
export const RATGEBER_DATES: Record<RatgeberId, { published: string; modified: string }> = {
  rennrad1000: { published: '2026-12-10', modified: '2026-12-10' },
  gravelTeileliste: { published: '2026-12-10', modified: '2026-12-10' },
  schaltgruppen: { published: '2026-12-10', modified: '2026-12-10' },
}

/**
 * Lädt den aktuellen Katalog aus der Datenbank und rendert danach neu. Beim
 * Vorrendern ist der Katalog schon geladen (scripts/prerender.mjs), im Browser
 * kommen so die aktuellen Preise nach.
 */
export function useLiveCatalog(): number {
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    loadCatalog().then(() => active && setVersion((v) => v + 1))
    return () => {
      active = false
    }
  }, [])
  return version
}

/** Wert einer Angabe aus den Teiledaten, z. B. „Lieferumfang“. */
export function spec(part: { specs?: PartSpec[] } | undefined, label: string): string | undefined {
  return part?.specs?.find((s) => s.label === label)?.value
}

/**
 * Offene Stelle im Artikel – nur in der lokalen Vorschau (npm run dev) sichtbar,
 * auf der Live-Seite erscheint nichts. Im Code mit „TODO“ zu finden.
 */
export function Todo({ children }: { children: ReactNode }) {
  if (!import.meta.env.DEV) return null
  return <p className={styles.todo}>TODO: {children}</p>
}

/** Teileliste eines kompletten Bikes mit Summe – alle Zahlen aus dem Katalog. */
export function BuildTable({ build, caption }: { build: BuildSummary; caption?: string }) {
  const rows = [
    { label: 'Rahmenset', name: build.frame.name, detail: spec(build.frame, 'Lieferumfang'), price: build.framePrice },
    { label: 'Schaltgruppe', name: build.groupset.name, detail: spec(build.groupset, 'Lieferumfang'), price: build.groupsetPrice },
    { label: 'Laufräder', name: build.wheels.name, detail: spec(build.wheels, 'Material'), price: build.wheelsPrice },
    ...build.standardParts.map((p) => ({ label: p.label, name: p.name, detail: p.detail, price: p.price })),
  ]
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table} aria-label={caption}>
        <thead>
          <tr>
            <th scope="col">Teil</th>
            <th scope="col">Produkt</th>
            <th scope="col" className={styles.num}>
              Preis
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>
                {row.name}
                {row.detail && <span className={styles.partDetail}>{row.detail}</span>}
              </td>
              <td className={styles.num}>{formatPrice(row.price)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>
              Gesamt{' '}
              <span className={styles.partDetail}>
                Gewicht ca. {formatWeight(build.weight)}
                {build.weightIncomplete && ' (nicht alle Händler nennen ein Gewicht)'}
              </span>
            </td>
            <td className={styles.num}>{formatPrice(build.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

/** Hinweis unter Preisangaben. */
export function PriceNote() {
  return (
    <p className={styles.tableNote}>
      Preise laut Händler zum Zeitpunkt der letzten Prüfung, ohne Gewähr – sie schwanken, vor allem bei AliExpress. Die
      aktuellen Preise siehst du im <Link to={PAGES.configurator.path}>Konfigurator</Link>. Pedale sind in der Liste nicht
      enthalten.
    </p>
  )
}

/** Aufruf zum Konfigurator am Ende jedes Artikels. */
export function ConfiguratorCta({ text }: { text: string }) {
  return (
    <aside className={styles.cta}>
      <div>
        <h2>Stell dir dein Bike zusammen</h2>
        <p>{text}</p>
      </div>
      <Link to={PAGES.configurator.path} className="btn btn-primary">
        Zum Konfigurator
      </Link>
    </aside>
  )
}

/** Rahmen eines Ratgeber-Artikels: Seo, Brotkrumen, Überschrift, weiterführende Links. */
export function ArticleLayout({
  id,
  eyebrow,
  heading,
  lead,
  children,
}: {
  id: RatgeberId
  eyebrow: string
  heading: string
  lead: ReactNode
  children: ReactNode
}) {
  const meta = RATGEBER[id]
  const dates = RATGEBER_DATES[id]
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: heading,
      description: meta.description,
      url: siteUrl(meta.path),
      mainEntityOfPage: siteUrl(meta.path),
      inLanguage: 'de-DE',
      datePublished: dates.published,
      dateModified: dates.modified,
      image: siteUrl('/og-image.png'),
      author: { '@type': 'Organization', name: SITE_NAME, url: siteUrl('/') },
      publisher: organizationLd(),
    },
    breadcrumbLd([
      { name: 'Startseite', path: '/' },
      { name: 'Ratgeber', path: PAGES.ratgeber.path },
      { name: heading, path: meta.path },
    ]),
  ]
  const others = (Object.keys(RATGEBER) as RatgeberId[]).filter((other) => other !== id)

  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={meta} jsonLd={jsonLd} />
      <nav className={styles.breadcrumb} aria-label="Brotkrumen">
        <ol>
          <li>
            <Link to={PAGES.ratgeber.path}>Ratgeber</Link>
          </li>
          <li aria-current="page">{eyebrow}</li>
        </ol>
      </nav>
      <article className={styles.article}>
        <header>
          <span className="eyebrow">Ratgeber · {eyebrow}</span>
          <h1 className={styles.title}>{heading}</h1>
          <p className={styles.lead}>{lead}</p>
          <p className={styles.updated}>
            Stand: {new Date(dates.modified).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </header>
        {children}
        <nav className={styles.related} aria-label="Weitere Ratgeber">
          <h2>Weiterlesen</h2>
          <ul>
            {others.map((other) => (
              <li key={other}>
                <Link to={RATGEBER[other].path}>{RATGEBER[other].title.replace(/ \| .*$/, '')}</Link>
              </li>
            ))}
            <li>
              <Link to={PAGES.tutorial.path}>Tutorials zum Aufbau</Link>
            </li>
          </ul>
        </nav>
      </article>
    </div>
  )
}
