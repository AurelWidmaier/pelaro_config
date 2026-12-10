import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { NewsletterForm } from '../components/NewsletterForm'
import { Seo } from '../components/Seo'
import { confirmNewsletter, rememberPopup, unsubscribeNewsletter } from '../lib/newsletter'
import { PAGES } from '../seo/pages'
import styles from './Newsletter.module.css'

type Status = { kind: 'idle' } | { kind: 'busy' } | { kind: 'ok'; text: string } | { kind: 'error'; text: string }

/**
 * Newsletter-Seite: Anmeldung, Bestätigung (?bestaetigen=token) und Abmeldung
 * (?abmelden=token oder per E-Mail-Adresse).
 */
export function Newsletter() {
  const [params] = useSearchParams()
  const confirmToken = params.get('bestaetigen')
  const unsubToken = params.get('abmelden')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [unsubEmail, setUnsubEmail] = useState('')
  const [unsubStatus, setUnsubStatus] = useState<Status>({ kind: 'idle' })
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    if (confirmToken) {
      setStatus({ kind: 'busy' })
      confirmNewsletter(confirmToken)
        .then(() => {
          rememberPopup('subscribed')
          setStatus({ kind: 'ok', text: 'Danke! Deine Anmeldung ist bestätigt – du bekommst ab jetzt den Pelaro-Newsletter.' })
        })
        .catch((e: Error) => setStatus({ kind: 'error', text: e.message }))
    } else if (unsubToken) {
      setStatus({ kind: 'busy' })
      unsubscribeNewsletter({ token: unsubToken })
        .then(() => setStatus({ kind: 'ok', text: 'Du bist abgemeldet und deine Adresse ist gelöscht. Schade, dass du gehst!' }))
        .catch((e: Error) => setStatus({ kind: 'error', text: e.message }))
    }
  }, [confirmToken, unsubToken])

  async function unsubscribe(e: FormEvent) {
    e.preventDefault()
    setUnsubStatus({ kind: 'busy' })
    try {
      await unsubscribeNewsletter({ email: unsubEmail })
      setUnsubStatus({ kind: 'ok', text: 'Erledigt – falls die Adresse eingetragen war, ist sie jetzt gelöscht.' })
    } catch (err) {
      setUnsubStatus({ kind: 'error', text: err instanceof Error ? err.message : String(err) })
    }
  }

  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.newsletter} noindex={Boolean(confirmToken || unsubToken)} />

      {status.kind !== 'idle' && (
        <div className={`${styles.status} ${status.kind === 'error' ? styles.statusError : ''}`} role="status">
          {status.kind === 'busy' ? 'Einen Moment …' : status.text}
        </div>
      )}

      <header className={styles.header}>
        <span className="eyebrow">Newsletter</span>
        <h1 className={styles.title}>Keine neuen Teile mehr verpassen</h1>
        <p className={styles.intro}>
          Neue Rahmen, Komponenten und Bike-Typen im <Link to={PAGES.configurator.path}>Konfigurator</Link>, Aufbau-Tipps
          und Rabattaktionen – kurz per E-Mail, höchstens ein- bis zweimal im Monat. Nach der Anmeldung bekommst du eine
          E-Mail, in der du sie bestätigst.
        </p>
      </header>

      <section className={styles.card}>
        <NewsletterForm source="seite" />
      </section>

      <section className={styles.unsub}>
        <h2 className={styles.subtitle}>Abmelden</h2>
        <p className={styles.small}>
          Jede Newsletter-E-Mail enthält einen Abmeldelink. Du kannst dich auch hier mit deiner Adresse austragen.
        </p>
        <form className={styles.unsubForm} onSubmit={unsubscribe}>
          <input
            className={styles.input}
            type="email"
            required
            autoComplete="email"
            placeholder="deine@email.de"
            aria-label="E-Mail-Adresse zum Abmelden"
            value={unsubEmail}
            onChange={(e) => setUnsubEmail(e.target.value)}
          />
          <button className={styles.unsubButton} type="submit" disabled={unsubStatus.kind === 'busy'}>
            Abmelden
          </button>
        </form>
        {(unsubStatus.kind === 'ok' || unsubStatus.kind === 'error') && (
          <p className={unsubStatus.kind === 'error' ? styles.error : styles.small}>{unsubStatus.text}</p>
        )}
      </section>
    </div>
  )
}
