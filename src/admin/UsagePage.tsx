import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { STEP_ORDER } from '../context/ConfiguratorContext'
import styles from './Admin.module.css'

interface UsageSummary {
  config_starts: number
  config_completes: number
  outbound_clicks: number
  pdf_exports: number
  tools_pdf_exports: number
  video_plays: number
}

interface CompletedPart {
  kind: 'bikeType' | 'frame' | 'groupset' | 'wheels'
  item_name: string
  completes: number
}

const RANGES = [
  { days: 1, label: 'Heute' },
  { days: 7, label: '7 Tage' },
  { days: 30, label: '30 Tage' },
  { days: 90, label: '90 Tage' },
]

const STEP_LABELS: Record<string, string> = {
  budget: 'Bike-Typ gewählt',
  frame: 'Budget festgelegt',
  groupset: 'Rahmen gewählt',
  wheels: 'Schaltgruppe gewählt',
  result: 'Ergebnis erreicht',
}

const SOURCE_LABELS: Record<string, string> = {
  result: 'Ergebnis',
  gear: 'Zubehör-Sets',
  rahmen: 'Rahmenseite',
  tools: 'Werkzeugliste',
  shop: 'Shop',
  tutorial: 'Tutorial',
  home: 'Startseite',
  fragen: 'Fragen',
  footer: 'Footer',
}

const MERCHANT_LABELS: Record<string, string> = {
  aliexpress: 'AliExpress',
  lameda: 'Lameda',
  velobuild: 'Velobuild',
  bike24: 'bike24',
  'bike-components': 'bike-components',
  andere: 'Andere',
  unbekannt: 'Unbekannt (alte Klicks)',
}
const merchantLabel = (m: string | null) => (m ? (MERCHANT_LABELS[m] ?? m) : '–')

const KIND_LABELS: Record<CompletedPart['kind'], string> = {
  bikeType: 'Bike-Typ',
  frame: 'Rahmen',
  groupset: 'Schaltgruppe',
  wheels: 'Laufräder',
}

const BIKE_TYPE_LABELS: Record<string, string> = {
  rennrad: 'Rennrad',
  gravel: 'Gravel',
  timetrial: 'Zeitfahren / Triathlon',
  'hardtail-mtb': 'Hardtail-MTB',
}

const numberFormat = new Intl.NumberFormat('de-DE')
const fmt = (n: number | undefined) => (n === undefined ? '–' : numberFormat.format(n))
const percent = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)} %` : '–')

/** Nutzung der Website: Konfigurator-Trichter, Händler-Klicks, beliebte Teile, PDFs, Videos. */
export function UsagePage() {
  const [days, setDays] = useState(30)
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [funnel, setFunnel] = useState<Record<string, number>>({})
  const [clicks, setClicks] = useState<
    { item_id: string; item_name: string | null; merchant: string | null; sources: string | null; clicks: number }[]
  >([])
  const [merchants, setMerchants] = useState<{ merchant: string; clicks: number; products: number }[]>([])
  const [merchantFilter, setMerchantFilter] = useState<string | null>(null)
  const [origins, setOrigins] = useState<{ channel: string; origin: string; clicks: number }[]>([])
  const [places, setPlaces] = useState<{ place: string; clicks: number }[]>([])
  const [parts, setParts] = useState<CompletedPart[]>([])
  const [videos, setVideos] = useState<{ item_id: string; item_name: string | null; plays: number }[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      supabase.rpc('admin_usage_summary', { days }),
      supabase.rpc('admin_config_funnel', { days }),
      supabase.rpc('admin_top_clicks', { days, max_rows: 30, only_merchant: merchantFilter }),
      supabase.rpc('admin_completed_parts', { days, max_rows: 8 }),
      supabase.rpc('admin_top_videos', { days, max_rows: 10 }),
      supabase.rpc('admin_click_merchants', { days }),
      supabase.rpc('admin_click_origins', { days }),
      supabase.rpc('admin_click_places', { days }),
    ]).then(([s, f, c, p, v, m, o, w]) => {
      if (!active) return
      const failed = s.error ?? f.error ?? c.error ?? p.error ?? v.error ?? m.error ?? o.error ?? w.error
      setError(failed ? failed.message : null)
      const row = (s.data as UsageSummary[] | null)?.[0]
      setSummary(
        row
          ? (Object.fromEntries(Object.entries(row).map(([k, n]) => [k, Number(n)])) as unknown as UsageSummary)
          : null,
      )
      setFunnel(
        Object.fromEntries(((f.data as { step: string; reached: number }[] | null) ?? []).map((r) => [r.step, Number(r.reached)])),
      )
      setClicks(((c.data as typeof clicks | null) ?? []).map((r) => ({ ...r, clicks: Number(r.clicks) })))
      setParts(((p.data as CompletedPart[] | null) ?? []).map((r) => ({ ...r, completes: Number(r.completes) })))
      setVideos(((v.data as typeof videos | null) ?? []).map((r) => ({ ...r, plays: Number(r.plays) })))
      setMerchants(
        ((m.data as typeof merchants | null) ?? []).map((r) => ({ ...r, clicks: Number(r.clicks), products: Number(r.products) })),
      )
      setOrigins(((o.data as typeof origins | null) ?? []).map((r) => ({ ...r, clicks: Number(r.clicks) })))
      setPlaces(((w.data as typeof places | null) ?? []).map((r) => ({ ...r, clicks: Number(r.clicks) })))
    })
    return () => {
      active = false
    }
  }, [days, merchantFilter])

  const totalClicks = merchants.reduce((sum, m) => sum + m.clicks, 0)

  const productClicks = places.reduce((sum, p) => sum + p.clicks, 0)
  const channels = Object.values(
    origins.reduce<Record<string, { channel: string; clicks: number; origins: { origin: string; clicks: number }[] }>>((acc, row) => {
      const c = (acc[row.channel] ??= { channel: row.channel, clicks: 0, origins: [] })
      c.clicks += row.clicks
      if (row.origin !== '–') c.origins.push(row)
      return acc
    }, {}),
  ).sort((a, b) => b.clicks - a.clicks)

  const starts = summary?.config_starts ?? 0
  const tiles = [
    { label: 'Konfigurationen gestartet', value: fmt(summary?.config_starts), sub: 'Bike-Typ gewählt' },
    {
      label: 'Abgeschlossen',
      value: fmt(summary?.config_completes),
      sub: `Abschlussquote ${percent(summary?.config_completes ?? 0, starts)}`,
    },
    { label: 'Händler-Klicks', value: fmt(summary?.outbound_clicks), sub: 'Affiliate-Links, alle Seiten' },
    {
      label: 'PDF-Downloads',
      value: fmt(summary ? summary.pdf_exports + summary.tools_pdf_exports : undefined),
      sub: summary ? `${fmt(summary.pdf_exports)} Teileliste · ${fmt(summary.tools_pdf_exports)} Werkzeug` : '',
    },
    { label: 'Videos gestartet', value: fmt(summary?.video_plays), sub: 'Tutorials + Startseite' },
  ]

  const funnelSteps = STEP_ORDER.filter((step) => step !== 'biketype')
  const kinds = (['bikeType', 'frame', 'groupset', 'wheels'] as const).filter((kind) => parts.some((p) => p.kind === kind))

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Nutzung</h1>
          <p className={styles.muted}>Konfigurator, Händler-Klicks und Downloads, Zeitzone Berlin.</p>
        </div>
        <div className={styles.segmented} role="group" aria-label="Zeitraum">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              className={`${styles.segment} ${days === range.days ? styles.segmentActive : ''}`}
              aria-pressed={days === range.days}
              onClick={() => setDays(range.days)}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className={styles.error}>Statistik konnte nicht geladen werden: {error}</p>}

      <div className={styles.tiles}>
        {tiles.map((tile) => (
          <div key={tile.label} className={styles.tile}>
            <span className={styles.tileLabel}>{tile.label}</span>
            <span className={styles.tileValue}>{tile.value}</span>
            <span className={styles.tileSub}>{tile.sub}</span>
          </div>
        ))}
      </div>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Konfigurator: wie weit kommen die Leute?</h2>
        {starts === 0 ? (
          <p className={styles.muted}>Noch keine Konfiguration im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Schritt</th>
                <th className={styles.num}>Durchläufe</th>
                <th className={styles.num}>vom Start</th>
              </tr>
            </thead>
            <tbody>
              {funnelSteps.map((step) => (
                <tr key={step}>
                  <td>{STEP_LABELS[step] ?? step}</td>
                  <td className={styles.num}>{fmt(funnel[step] ?? 0)}</td>
                  <td className={styles.num}>{percent(funnel[step] ?? 0, starts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Ausgehende Klicks nach Händler</h2>
        {totalClicks === 0 ? (
          <p className={styles.muted}>Noch keine Händler-Klicks im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Händler</th>
                <th className={styles.num}>Klicks</th>
                <th className={styles.num}>Anteil</th>
                <th className={styles.num}>Produkte</th>
              </tr>
            </thead>
            <tbody>
              {merchants.map((row) => (
                <tr key={row.merchant}>
                  <td>{merchantLabel(row.merchant)}</td>
                  <td className={styles.num}>{fmt(row.clicks)}</td>
                  <td className={styles.num}>{percent(row.clicks, totalClicks)}</td>
                  <td className={styles.num}>{fmt(row.products)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <strong>Gesamt</strong>
                </td>
                <td className={styles.num}>
                  <strong>{fmt(totalClicks)}</strong>
                </td>
                <td className={styles.num}>100 %</td>
                <td />
              </tr>
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Woher die Produkt-Klicks kommen</h2>
        <p className={styles.muted}>
          Über welchen Kanal die Leute auf Pelaro gekommen sind, die einen Händler-Link angeklickt haben. „Nicht erfasst“
          sind Klicks von vor dieser Auswertung. Klicks auf die eigenen Social-Media-Kanäle zählen hier nicht mit.
        </p>
        {productClicks === 0 ? (
          <p className={styles.muted}>Noch keine Produkt-Klicks im Zeitraum.</p>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Kanal</th>
                  <th>Quellen</th>
                  <th className={styles.num}>Klicks</th>
                  <th className={styles.num}>Anteil</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((c) => (
                  <tr key={c.channel}>
                    <td>{c.channel}</td>
                    <td className={styles.muted}>
                      {c.origins
                        .slice(0, 6)
                        .map((o) => `${o.origin} (${fmt(o.clicks)})`)
                        .join(', ') || '–'}
                      {c.origins.length > 6 ? ' …' : ''}
                    </td>
                    <td className={styles.num}>{fmt(c.clicks)}</td>
                    <td className={styles.num}>{percent(c.clicks, productClicks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Geklickt auf der Website in</th>
                  <th className={styles.num}>Klicks</th>
                  <th className={styles.num}>Anteil</th>
                </tr>
              </thead>
              <tbody>
                {places.map((p) => (
                  <tr key={p.place}>
                    <td>{SOURCE_LABELS[p.place] ?? p.place}</td>
                    <td className={styles.num}>{fmt(p.clicks)}</td>
                    <td className={styles.num}>{percent(p.clicks, productClicks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <section className={styles.card}>
        <div className={styles.pageHeader}>
          <h2 className={styles.cardTitle}>Ranking: meistgeklickte Produkte</h2>
          <div className={styles.segmented} role="group" aria-label="Händler">
            {[null, 'aliexpress', 'lameda'].map((m) => (
              <button
                key={m ?? 'alle'}
                type="button"
                className={`${styles.segment} ${merchantFilter === m ? styles.segmentActive : ''}`}
                aria-pressed={merchantFilter === m}
                onClick={() => setMerchantFilter(m)}
              >
                {m ? merchantLabel(m) : 'Alle'}
              </button>
            ))}
          </div>
        </div>
        {clicks.length === 0 ? (
          <p className={styles.muted}>Noch keine Händler-Klicks im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.num}>#</th>
                <th>Produkt</th>
                <th>Händler</th>
                <th>Geklickt in</th>
                <th className={styles.num}>Klicks</th>
                <th className={styles.num}>Anteil</th>
              </tr>
            </thead>
            <tbody>
              {clicks.map((row, i) => (
                <tr key={row.item_id}>
                  <td className={styles.num}>{i + 1}</td>
                  <td>{row.item_name ?? row.item_id}</td>
                  <td>{merchantLabel(row.merchant)}</td>
                  <td className={styles.muted}>
                    {(row.sources ?? '')
                      .split(', ')
                      .filter(Boolean)
                      .map((s) => SOURCE_LABELS[s] ?? s)
                      .join(', ')}
                  </td>
                  <td className={styles.num}>{fmt(row.clicks)}</td>
                  <td className={styles.num}>{percent(row.clicks, totalClicks)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Beliebt in abgeschlossenen Konfigurationen</h2>
        {kinds.length === 0 ? (
          <p className={styles.muted}>Noch keine abgeschlossene Konfiguration im Zeitraum.</p>
        ) : (
          kinds.map((kind) => (
            <table key={kind} className={styles.table}>
              <thead>
                <tr>
                  <th>{KIND_LABELS[kind]}</th>
                  <th className={styles.num}>Konfigurationen</th>
                </tr>
              </thead>
              <tbody>
                {parts
                  .filter((p) => p.kind === kind)
                  .map((p) => (
                    <tr key={p.item_name}>
                      <td>{kind === 'bikeType' ? (BIKE_TYPE_LABELS[p.item_name] ?? p.item_name) : p.item_name}</td>
                      <td className={styles.num}>{fmt(p.completes)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ))
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Meistgestartete Videos</h2>
        {videos.length === 0 ? (
          <p className={styles.muted}>Noch keine Videos gestartet im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Video</th>
                <th className={styles.num}>Starts</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((row) => (
                <tr key={row.item_id}>
                  <td>{row.item_name ?? row.item_id}</td>
                  <td className={styles.num}>{fmt(row.plays)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <p className={styles.muted}>
        Gezählt wird anonym: ohne IP-Adresse und ohne Besucher-ID, nur Produkt, Bike-Typ, Herkunft und Zeitpunkt. Budget und
        Körpermaße werden nie übertragen. Ein Durchlauf zählt jeden Schritt einmal, bis „Neu starten“ gedrückt oder die
        Seite neu geladen wird. Die Daten werden nach 14 Monaten automatisch gelöscht.
      </p>
    </>
  )
}
