import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { VisitsChart, type DayStats } from './VisitsChart'
import styles from './Admin.module.css'
import { isDeviceExcluded, setDeviceExcluded } from '../lib/analytics'

interface Summary {
  page_views: number
  visits: number
  unique_visitors: number
  consented_share: number | null
}

const RANGES = [
  { days: 1, label: 'Heute' },
  { days: 7, label: '7 Tage' },
  { days: 30, label: '30 Tage' },
  { days: 90, label: '90 Tage' },
]

const numberFormat = new Intl.NumberFormat('de-DE')

export function Dashboard() {
  const [excluded, setExcluded] = useState(isDeviceExcluded)
  const toggleExcluded = (value: boolean) => {
    setDeviceExcluded(value)
    setExcluded(value)
  }
  const [days, setDays] = useState(30)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [daily, setDaily] = useState<DayStats[]>([])
  const [topPages, setTopPages] = useState<{ path: string; page_views: number }[]>([])
  const [videoStats, setVideoStats] = useState<{ item_id: string; item_name: string | null; home: number; tutorial: number; plays: number }[]>([])
  const [socialClicks, setSocialClicks] = useState<{ channel: string; source: string | null; clicks: number }[]>([])
  const [sources, setSources] = useState<{ channel: string; source: string; visits: number }[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    // Das Diagramm zeigt mindestens 7 Tage, damit „Heute“ nicht nur eine Säule ist.
    const chartDays = Math.max(days, 7)
    Promise.all([
      supabase.rpc('admin_visit_summary', { days }),
      supabase.rpc('admin_visit_stats', { days: chartDays }),
      supabase.rpc('admin_top_pages', { days, max_rows: 10 }),
      supabase.rpc('admin_traffic_sources', { days, max_rows: 50 }),
      supabase.rpc('admin_video_stats', { days }),
      supabase.rpc('admin_social_clicks', { days }),
    ]).then(([s, d, t, q, v, c]) => {
      if (!active) return
      const failed = s.error ?? d.error ?? t.error ?? q.error ?? v.error ?? c.error
      setVideoStats(
        ((v.data as typeof videoStats | null) ?? []).map((r) => ({
          ...r,
          home: Number(r.home),
          tutorial: Number(r.tutorial),
          plays: Number(r.plays),
        })),
      )
      setSocialClicks(((c.data as typeof socialClicks | null) ?? []).map((r) => ({ ...r, clicks: Number(r.clicks) })))
      setSources(
        ((q.data as { channel: string; source: string; visits: number }[] | null) ?? []).map((row) => ({
          ...row,
          visits: Number(row.visits),
        })),
      )
      setError(failed ? failed.message : null)
      setSummary((s.data as Summary[] | null)?.[0] ?? null)
      setDaily(
        ((d.data as DayStats[] | null) ?? []).map((row) => ({
          day: row.day,
          page_views: Number(row.page_views),
          visits: Number(row.visits),
          unique_visitors: Number(row.unique_visitors),
        })),
      )
      setTopPages((t.data as { path: string; page_views: number }[] | null) ?? [])
    })
    return () => {
      active = false
    }
  }, [days])

  // Testbesuche (localhost, eigene Domain) nicht mitrechnen
  const channels = Object.values(
    sources
      .filter((s) => s.channel !== 'Intern / Test')
      .reduce<Record<string, { channel: string; visits: number; sources: { source: string; visits: number }[] }>>((acc, s) => {
        const c = (acc[s.channel] ??= { channel: s.channel, visits: 0, sources: [] })
        c.visits += s.visits
        c.sources.push({ source: s.source, visits: s.visits })
        return acc
      }, {}),
  ).sort((a, b) => b.visits - a.visits)
  const channelTotal = channels.reduce((sum, c) => sum + c.visits, 0) || 1

  const tiles = [
    { label: 'Eindeutige Besucher', value: summary?.unique_visitors, sub: 'mit Einwilligung gezählt' },
    { label: 'Besuche', value: summary?.visits, sub: 'Sitzungen inkl. anonymer' },
    { label: 'Seitenaufrufe', value: summary?.page_views, sub: 'alle Aufrufe' },
    {
      label: 'Einwilligungsquote',
      value: summary?.consented_share != null ? `${Math.round(Number(summary.consented_share) * 100)} %` : undefined,
      sub: 'Aufrufe mit Besucher-ID',
    },
  ]

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Übersicht</h1>
          <p className={styles.muted}>Besuche der Website (ohne /admin), Zeitzone Berlin.</p>
          <label className={styles.muted} style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <input type="checkbox" checked={excluded} onChange={(e) => toggleExcluded(e.target.checked)} />
            Dieses Gerät nicht mitzählen (wird beim Admin-Login automatisch gesetzt, gilt pro Browser)
          </label>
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
            <span className={styles.tileValue}>
              {typeof tile.value === 'number' ? numberFormat.format(tile.value) : (tile.value ?? '–')}
            </span>
            <span className={styles.tileSub}>{tile.sub}</span>
          </div>
        ))}
      </div>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Besuche pro Tag</h2>
        <VisitsChart data={daily} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Woher die Besucher kommen</h2>
        <p className={styles.muted}>
          Je Besuch die Herkunft beim Einstieg. Instagram, TikTok und WhatsApp geben sie oft nicht weiter – solche Besuche
          stehen unter „Direkt / unbekannt“. Abhilfe: Links mit Kennzeichnung teilen, z. B.{' '}
          <code>pelaro.one/?utm_source=instagram&amp;utm_campaign=bio</code>.
        </p>
        {channels.length === 0 ? (
          <p className={styles.muted}>Noch keine Besuche im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Kanal</th>
                <th>Quellen</th>
                <th className={styles.num}>Besuche</th>
                <th className={styles.num}>Anteil</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((c) => (
                <tr key={c.channel}>
                  <td>{c.channel}</td>
                  <td className={styles.muted}>
                    {c.sources
                      .slice(0, 4)
                      .map((s) => `${s.source} (${numberFormat.format(s.visits)})`)
                      .join(', ')}
                    {c.sources.length > 4 ? ' …' : ''}
                  </td>
                  <td className={styles.num}>{numberFormat.format(c.visits)}</td>
                  <td className={styles.num}>{Math.round((c.visits / channelTotal) * 100)} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>YouTube-Videos &amp; Social-Klicks</h2>
        <p className={styles.muted}>
          Gestartete Videos (Klick auf „Abspielen“) und Klicks auf die Kanal-Links.{' '}
          {['YouTube-Kanal', 'Instagram', 'TikTok']
            .map((ch) => {
              const rows = socialClicks.filter((r) => r.channel === ch)
              const total = rows.reduce((sum, r) => sum + r.clicks, 0)
              const where = rows.map((r) => `${r.source === 'home' ? 'Startseite' : r.source === 'footer' ? 'Footer' : (r.source ?? '–')} ${r.clicks}`)
              return `${ch}: ${numberFormat.format(total)}${where.length ? ` (${where.join(', ')})` : ''}`
            })
            .join(' · ')}
        </p>
        {videoStats.length === 0 ? (
          <p className={styles.muted}>Noch keine Videos gestartet im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Video</th>
                <th className={styles.num}>Startseite</th>
                <th className={styles.num}>Tutorials</th>
                <th className={styles.num}>Gesamt</th>
              </tr>
            </thead>
            <tbody>
              {videoStats.map((v) => (
                <tr key={v.item_id}>
                  <td>
                    <a href={`https://www.youtube.com/watch?v=${v.item_id}`} target="_blank" rel="noopener noreferrer">
                      {v.item_name ?? v.item_id}
                    </a>
                  </td>
                  <td className={styles.num}>{numberFormat.format(v.home)}</td>
                  <td className={styles.num}>{numberFormat.format(v.tutorial)}</td>
                  <td className={styles.num}>{numberFormat.format(v.plays)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Meistbesuchte Seiten</h2>
        {topPages.length === 0 ? (
          <p className={styles.muted}>Noch keine Aufrufe im Zeitraum.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Seite</th>
                <th className={styles.num}>Aufrufe</th>
              </tr>
            </thead>
            <tbody>
              {topPages.map((page) => (
                <tr key={page.path}>
                  <td>{page.path}</td>
                  <td className={styles.num}>{numberFormat.format(Number(page.page_views))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <p className={styles.muted}>
        Eindeutige Besucher werden nur gezählt, wenn Besucher der Statistik zustimmen. Ohne Zustimmung
        zählt ein Besuch anonym als Aufruf bzw. Besuch, aber nicht als eindeutiger Besucher.
      </p>
    </>
  )
}
