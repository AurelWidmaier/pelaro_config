import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { rememberPopup, subscribeNewsletter, type NewsletterSource } from '../lib/newsletter'
import { CheckIcon } from './CheckIcon'
import styles from './NewsletterForm.module.css'

interface Props {
  source: NewsletterSource
  /** Nach erfolgreicher Anmeldung (z. B. Popup später schließen). */
  onDone?: () => void
  compact?: boolean
}

/** Anmeldung mit Einwilligungs-Häkchen; die Bestätigung läuft per E-Mail (Double-Opt-in). */
export function NewsletterForm({ source, onDone, compact }: Props) {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [hpTrap, setHpTrap] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setState('sending')
    try {
      await subscribeNewsletter(email, consent, source, hpTrap)
      rememberPopup('subscribed')
      setState('done')
      onDone?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setState('idle')
    }
  }

  if (state === 'done') {
    return (
      <div className={styles.done} role="status">
        <CheckIcon size={1.2} />
        <div>
          <strong>Fast geschafft!</strong> Wir haben dir eine E-Mail an <strong>{email}</strong> geschickt. Bitte klick
          dort auf „Anmeldung bestätigen“ – erst dann bist du eingetragen. Schau notfalls im Spam-Ordner nach.
        </div>
      </div>
    )
  }

  return (
    <form className={`${styles.form} ${compact ? styles.compact : ''}`} onSubmit={submit}>
      <div className={styles.row}>
        <label className={styles.srOnly} htmlFor={`nl-email-${source}`}>
          E-Mail-Adresse
        </label>
        <input
          id={`nl-email-${source}`}
          className={styles.input}
          type="email"
          required
          autoComplete="email"
          placeholder="deine@email.de"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className={styles.button} type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Wird gesendet …' : 'Anmelden'}
        </button>
      </div>
      {/* Honeypot für Bots – für Menschen unsichtbar */}
      <input
        className={styles.honeypot}
        tabIndex={-1}
        autoComplete="one-time-code"
        aria-hidden="true"
        name="pelaro_nl_trap"
        data-1p-ignore
        data-lpignore="true"
        data-bwignore
        value={hpTrap}
        onChange={(e) => setHpTrap(e.target.value)}
      />
      <label className={styles.consent}>
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          Ich möchte den Pelaro-Newsletter mit neuen Rahmen, Komponenten und Funktionen per E-Mail erhalten. Die
          Einwilligung kann ich jederzeit über den Abmeldelink in jeder E-Mail widerrufen. Mehr in der{' '}
          <Link to="/datenschutz#newsletter">Datenschutzerklärung</Link>.
        </span>
      </label>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  )
}
