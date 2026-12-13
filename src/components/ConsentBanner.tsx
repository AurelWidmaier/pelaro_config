import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CONSENT_OPEN_EVENT, getConsent, setConsent, type Consent } from '../lib/analytics'
import styles from './ConsentBanner.module.css'

/**
 * Fragt nach der Einwilligung für die zufällige Besucher-ID. Erscheint beim
 * ersten Besuch und jederzeit wieder über „Cookie-Einstellungen“ im Footer.
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && getConsent() === null)

  useEffect(() => {
    const reopen = () => setOpen(true)
    window.addEventListener(CONSENT_OPEN_EVENT, reopen)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen)
  }, [])

  if (!open) return null

  const current = getConsent()
  const choose = (value: Consent) => {
    setConsent(value)
    setOpen(false)
  }

  return (
    <div className={styles.banner} role="dialog" aria-label="Einwilligung Statistik">
      <p className={styles.text}>
        Wir zählen anonym Besuche und Klicks, etwa welche Produkte angeklickt und wie viele Konfigurationen
        abgeschlossen werden – ohne IP-Adresse, ohne Namen, ohne Werbung. Mit deiner Zustimmung speichern wir dafür
        zusätzlich eine zufällige Besucher-ID in deinem Browser, damit wir wiederkehrende Besucher erkennen. Gespeichert
        wird bei unserem Hoster Supabase, nicht bei Werbe- oder Analysefirmen. Du kannst deine Wahl jederzeit über
        „Cookie-Einstellungen“ unten auf der Seite ändern. Mehr dazu in der <Link to="/datenschutz">Datenschutzerklärung</Link>.
      </p>
      {current && (
        <p className={styles.current}>
          Aktuell: {current === 'granted' ? 'Besucher-ID erlaubt' : 'Besucher-ID abgelehnt'}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost" onClick={() => choose('denied')}>
          Ablehnen
        </button>
        <button type="button" className="btn btn-primary" onClick={() => choose('granted')}>
          Einverstanden
        </button>
      </div>
    </div>
  )
}
