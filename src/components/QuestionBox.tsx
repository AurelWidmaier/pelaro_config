import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { askQuestion, type QuestionKind } from '../lib/questions'
import styles from './QuestionBox.module.css'

interface QuestionBoxProps {
  kind: QuestionKind
  /** Tutorial-Thema oder Rahmen-ID */
  contextId: string
  /** Lesbarer Bezug, z. B. „Bremsen“ oder „BXT Pro-145 · ER7 · ENT 2.0“ */
  contextLabel: string
  title?: string
  intro?: string
  /** Formular gleich aufgeklappt zeigen (z. B. auf der Fragen-Seite). */
  defaultOpen?: boolean
}

/** „Frag mich“-Formular: Frage landet im Admin-Bereich, Antwort kommt per E-Mail. */
export function QuestionBox({
  kind,
  contextId,
  contextLabel,
  title = 'Etwas nicht verstanden?',
  intro = 'Schick mir deine Frage – ich antworte per E-Mail, als Text oder kurzes Video.',
  defaultOpen = false,
}: QuestionBoxProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [question, setQuestion] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [allowPublic, setAllowPublic] = useState(false)
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setState('sending')
    try {
      await askQuestion({ kind, contextId, contextLabel, name, email, question, allowPublic, consent, website })
      setState('sent')
    } catch (err) {
      setError((err as Error).message)
      setState('idle')
    }
  }

  if (state === 'sent') {
    return (
      <section className={styles.box} aria-live="polite">
        <h2 className={styles.title}>Danke, deine Frage ist angekommen ✓</h2>
        <p className={styles.intro}>Sobald ich geantwortet habe, bekommst du eine E-Mail an {email}.</p>
      </section>
    )
  }

  return (
    <section className={styles.box}>
      <div className={styles.head}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.intro}>{intro}</p>
        </div>
        {!open && (
          <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
            Frage stellen
          </button>
        )}
      </div>

      {open && (
        <form className={styles.form} onSubmit={submit}>
          <p className={styles.context}>
            Zu: <strong>{contextLabel}</strong>
          </p>
          <label className={styles.field}>
            <span>Deine Frage</span>
            <textarea
              className={styles.input}
              rows={5}
              required
              minLength={10}
              maxLength={3000}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Was genau ist unklar? Je genauer, desto besser die Antwort."
            />
          </label>
          <div className={styles.row}>
            <label className={styles.field}>
              <span>Name (optional)</span>
              <input className={styles.input} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
            </label>
            <label className={styles.field}>
              <span>E-Mail für die Antwort</span>
              <input
                className={styles.input}
                type="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
          </div>
          {/* Honeypot für Bots – für Menschen unsichtbar */}
          <input
            className={styles.honeypot}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <label className={styles.check}>
            <input type="checkbox" checked={allowPublic} onChange={(e) => setAllowPublic(e.target.checked)} />
            <span>Meine Frage darf mit Antwort ohne Namen und E-Mail als Q&amp;A veröffentlicht werden, damit andere auch etwas davon haben.</span>
          </label>
          <label className={styles.check}>
            <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              Ich bin einverstanden, dass meine Angaben zur Beantwortung gespeichert werden und ich per E-Mail benachrichtigt werde. Mehr in der{' '}
              <Link to="/datenschutz#fragen">Datenschutzerklärung</Link>.
            </span>
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.actions}>
            {!defaultOpen && (
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                Abbrechen
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
              {state === 'sending' ? 'Wird gesendet …' : 'Frage senden'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
