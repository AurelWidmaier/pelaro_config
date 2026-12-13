import { Link } from 'react-router-dom'
import { Seo } from '../../components/Seo'
import { PAGES, RATGEBER, type RatgeberId } from '../../seo/pages'
import { breadcrumbLd, organizationLd, siteUrl } from '../../seo/url'
import styles from './Ratgeber.module.css'

const TEASER: Record<RatgeberId, string> = {
  rennrad1000: 'Was kostet ein selbst gebautes Rennrad mit Carbonrahmen wirklich? Durchgerechnet mit unseren Teilen.',
  gravelTeileliste: 'Jedes Teil, das du für ein fahrfertiges Gravelbike brauchst – mit Checkliste vor der Bestellung.',
  schaltgruppen: 'Mechanisch oder elektronisch, 2 × 11 oder 2 × 12: die günstigen Gruppen im Vergleich.',
}

/** Übersicht aller Ratgeber-Artikel. */
export function RatgeberOverview() {
  const ids = Object.keys(RATGEBER) as RatgeberId[]
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Ratgeber',
      url: siteUrl(PAGES.ratgeber.path),
      inLanguage: 'de-DE',
      publisher: organizationLd(),
      hasPart: ids.map((id) => ({ '@type': 'Article', headline: RATGEBER[id].title.replace(/ \| .*$/, ''), url: siteUrl(RATGEBER[id].path) })),
    },
    breadcrumbLd([
      { name: 'Startseite', path: '/' },
      { name: 'Ratgeber', path: PAGES.ratgeber.path },
    ]),
  ]

  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.ratgeber} jsonLd={jsonLd} />
      <header>
        <span className="eyebrow">Ratgeber</span>
        <h1 className={styles.title}>Rennrad &amp; Gravelbike selbst aufbauen</h1>
        <p className={styles.lead}>
          Budgets, Teilelisten und Schaltgruppen – gerechnet mit den echten Teilen aus unserem Konfigurator. Wie der Aufbau
          selbst funktioniert, zeigen die <Link to={PAGES.tutorial.path}>Tutorials</Link>.
        </p>
      </header>
      <div className={styles.grid}>
        {ids.map((id) => (
          <Link key={id} to={RATGEBER[id].path} className={styles.card}>
            <h2>{RATGEBER[id].title.replace(/ \| .*$/, '')}</h2>
            <p>{TEASER[id]}</p>
            <span className={styles.cardMore}>Weiterlesen →</span>
          </Link>
        ))}
        <Link to={PAGES.groesse.path} className={styles.card}>
          <h2>Rahmengröße berechnen</h2>
          <p>Körpergröße eingeben und die passende Größe für jeden Rahmen sehen – mit Tabellen für Rennrad und MTB.</p>
          <span className={styles.cardMore}>Größe berechnen →</span>
        </Link>
        <Link to={PAGES.rahmen.path} className={styles.card}>
          <h2>Carbonrahmen im Vergleich</h2>
          <p>Alle Rahmen mit Gewicht, Größen und dem Preis inklusive Versand und Zoll.</p>
          <span className={styles.cardMore}>Vergleichen →</span>
        </Link>
      </div>
    </div>
  )
}
