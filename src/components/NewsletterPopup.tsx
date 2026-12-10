import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { NEWSLETTER_POPUP_KEY, rememberPopup } from '../lib/newsletter'
import { NewsletterForm } from './NewsletterForm'
import styles from './NewsletterPopup.module.css'

/** Seiten, auf denen das Popup stören würde. */
const SKIP = ['/newsletter', '/datenschutz', '/impressum']
const DELAY_MS = 25_000

/**
 * Einmaliges Newsletter-Popup (pro Gerät): erscheint nach ~25 Sekunden auf der Seite,
 * lässt sich mit dem Kreuz, Escape oder einem Klick daneben schließen und kommt danach
 * nicht wieder. Die Entscheidung liegt im localStorage (siehe Datenschutz).
 */
export function NewsletterPopup() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [subscribed, setSubscribed] = useState(false)
  const skip = SKIP.includes(pathname)

  useEffect(() => {
    if (skip || open) return
    let seen = false
    try {
      seen = localStorage.getItem(NEWSLETTER_POPUP_KEY) !== null
    } catch {
      seen = true // ohne Speicher lieber gar nicht nerven
    }
    if (seen) return
    const timer = window.setTimeout(() => setOpen(true), DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [skip, open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function close() {
    if (!subscribed) rememberPopup('dismissed')
    setOpen(false)
  }

  if (!open || skip) return null

  return (
    <div className={styles.backdrop} onClick={close}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="newsletter-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className={styles.close} onClick={close} aria-label="Schließen">
          ×
        </button>
        <span className={styles.eyebrow}>Newsletter</span>
        <h2 id="newsletter-title" className={styles.title}>
          Keine neuen Teile mehr verpassen
        </h2>
        <p className={styles.text}>
          Neue Rahmen, Komponenten und Bike-Typen im Konfigurator, Aufbau-Tipps und Rabattaktionen – kurz per E-Mail,
          höchstens ein- bis zweimal im Monat. Kein Spam, jederzeit abbestellbar.
        </p>
        <NewsletterForm source="popup" compact onDone={() => setSubscribed(true)} />
      </div>
    </div>
  )
}
