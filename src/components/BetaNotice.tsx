import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './BetaNotice.module.css'

interface Props {
  /** localStorage-Schlüssel – je Hinweis ein eigener, damit jeder einmal pro Gerät erscheint. */
  storageKey?: string
  badge?: string
  label?: string
  children?: ReactNode
}

/**
 * Einmaliger Hinweis (pro Gerät): frisch veröffentlicht, Testphase, Wünsche erwünscht.
 * Wegklicken wird im localStorage gemerkt (reine Anzeige-Einstellung, siehe Datenschutz).
 * Erst nach dem Laden einblenden, damit er bei wiederkehrenden Besuchern nicht aufblitzt.
 */
export function BetaNotice({
  storageKey = 'pelaro-beta-notice-dismissed',
  badge = 'Testphase',
  label = 'Hinweis zur Testphase',
  children,
}: Props) {
  const STORAGE_KEY = storageKey
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      // z. B. privater Modus – dann eben jedes Mal anzeigen
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage gibt es erst im Browser
    if (!dismissed) setVisible(true)
  }, [STORAGE_KEY])

  if (!visible) return null

  const dismiss = () => {
    setVisible(false)
    try {
      localStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignorieren
    }
  }

  return (
    <aside className={styles.notice} role="note" aria-label={label}>
      <span className={styles.badge}>{badge}</span>
      <div className={styles.text}>
        {children ?? (
          <>
        <strong>Der Konfigurator ist frisch veröffentlicht.</strong> Mit der Zeit kommen noch viele weitere Rahmen,
        Komponenten und Bike-Typen dazu. Fehlt dir etwas oder hakt es irgendwo?{' '}
        <Link to="/fragen?art=konfigurator" className={styles.link}>
          Schick mir deine Wünsche und Verbesserungsvorschläge
        </Link>
        .
          </>
        )}
      </div>
      <button type="button" className={styles.close} onClick={dismiss} aria-label="Hinweis schließen">
        ×
      </button>
    </aside>
  )
}
