import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { NewsletterSubscriber } from '../lib/newsletter'
import styles from './Admin.module.css'

type Filter = 'confirmed' | 'pending' | 'all'

const dateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
    : '–'

/**
 * Newsletter-Anmeldungen. Nur bestätigte Adressen (Double-Opt-in) dürfen angeschrieben werden;
 * „Unbestätigt“ verschwindet nach 30 Tagen automatisch.
 */
export function NewsletterPage() {
  const [rows, setRows] = useState<NewsletterSubscriber[] | null>(null)
  const [filter, setFilter] = useState<Filter>('confirmed')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const load = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false })
    if (err) setError(err.message)
    else setRows(data as NewsletterSubscriber[])
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const confirmed = useMemo(() => (rows ?? []).filter((r) => r.status === 'confirmed'), [rows])
  const shown = useMemo(() => (rows ?? []).filter((r) => filter === 'all' || r.status === filter), [rows, filter])

  async function copyConfirmed() {
    await navigator.clipboard.writeText(confirmed.map((r) => r.email).join(', '))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  function downloadCsv() {
    const header = 'email,status,quelle,angemeldet,bestaetigt'
    const lines = confirmed.map((r) => [r.email, r.status, r.source, r.created_at, r.confirmed_at ?? ''].join(','))
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pelaro-newsletter-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function remove(row: NewsletterSubscriber) {
    if (!window.confirm(`${row.email} aus dem Newsletter löschen?`)) return
    const { error: err } = await supabase.from('newsletter_subscribers').delete().eq('id', row.id)
    if (err) setError(err.message)
    else load()
  }

  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'confirmed', label: `Bestätigt (${confirmed.length})` },
    { id: 'pending', label: `Unbestätigt (${(rows ?? []).length - confirmed.length})` },
    { id: 'all', label: 'Alle' },
  ]

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Newsletter</h1>
          <p className={styles.muted}>
            Nur <strong>bestätigte</strong> Adressen anschreiben (Double-Opt-in). Versand am besten per BCC; jede Mail
            braucht einen Abmeldehinweis: <code>pelaro.one/newsletter</code>.
          </p>
        </div>
        <div className={styles.segmented} role="group" aria-label="Filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`${styles.segment} ${filter === f.id ? styles.segmentActive : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <section className={styles.card}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button type="button" className="btn btn-primary" onClick={copyConfirmed} disabled={!confirmed.length}>
            {copied ? 'Kopiert!' : `Bestätigte Adressen kopieren (${confirmed.length})`}
          </button>
          <button type="button" className="btn btn-ghost" onClick={downloadCsv} disabled={!confirmed.length}>
            Als CSV herunterladen
          </button>
        </div>

        {rows === null ? (
          <p className={styles.muted}>Lädt …</p>
        ) : shown.length === 0 ? (
          <p className={styles.muted}>Noch keine Einträge.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>E-Mail</th>
                  <th>Status</th>
                  <th>Quelle</th>
                  <th>Angemeldet</th>
                  <th>Bestätigt (Einwilligung)</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td>{r.email}</td>
                    <td>{r.status === 'confirmed' ? 'Bestätigt' : 'Unbestätigt'}</td>
                    <td>{r.source === 'popup' ? 'Popup' : 'Seite'}</td>
                    <td>{dateTime(r.created_at)}</td>
                    <td title={r.consent_text}>{dateTime(r.confirmed_at)}</td>
                    <td>
                      <button type="button" className={styles.linkButton} onClick={() => remove(r)}>
                        Löschen
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
