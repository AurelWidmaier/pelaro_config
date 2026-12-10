import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { askQuestion, QUESTION_CATEGORIES, type QuestionCategory, type QuestionKind } from '../lib/questions'
import styles from './QuestionBox.module.css'
import { CheckIcon } from './CheckIcon'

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
  /** Vorausgewählte Art, z. B. über /fragen?art=konfigurator */
  defaultCategory?: QuestionCategory
}

/** „Frag mich“-Formular: Frage landet im Admin-Bereich, Antwort kommt per E-Mail. */
export function QuestionBox({
  kind,
  contextId,
  contextLabel,
  title = 'Etwas nicht verstanden?',
  intro = 'Schick mir deine Frage – ich antworte per E-Mail, als Text oder kurzes Video.',
  defaultOpen = false,
  defaultCategory = 'bike',
}: QuestionBoxProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [category, setCategory] = useState<QuestionCategory>(defaultCategory)
  const [question, setQuestion] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [allowPublic, setAllowPublic] = useState(false)
  const [consent, setConsent] = useState(false)
  const [hpTrap, setHpTrap] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setState('sending')
    try {
      await askQuestion({ kind, category, contextId, contextLabel, name, email, question, allowPublic, consent, hpTrap })
      setState('sent')
    } catch (err) {
      setError((err as Error).message)
      setState('idle')
    }
  }

  if (state === 'sent') {
    return (
      <section className={styles.box} aria-live="polite">
        <h2 className={styles.title}>
          {category === 'bike' ? 'Danke, deine Frage ist angekommen' : 'Danke für dein Feedback'} <CheckIcon />
        </h2>
        <p className={styles.intro}>
          {category === 'bike'
            ? `Sobald ich geantwortet habe, bekommst du eine E-Mail an ${email}.`
            : 'Ich lese jede Nachricht und melde mich per E-Mail, falls ich Rückfragen habe.'}
        </p>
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
          <fieldset className={styles.categories}>
            <legend>Worum geht es?</legend>
            <div className={styles.categoryPills}>
              {QUESTION_CATEGORIES.map((c) => (
                <label key={c.id} className={`${styles.pill} ${category === c.id ? styles.pillActive : ''}`}>
                  <input
                    type="radio"
                    name="category"
                    value={c.id}
                    checked={category === c.id}
                    onChange={() => setCategory(c.id)}
                  />
                  {c.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.field}>
            <span>{category === 'bike' ? 'Deine Frage' : category === 'website' ? 'Dein Feedback' : 'Dein Vorschlag'}</span>
            <textarea
              className={styles.input}
              rows={5}
              required
              minLength={10}
              maxLength={3000}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                category === 'bike'
                  ? 'Was genau ist unklar? Je genauer, desto besser die Antwort.'
                  : category === 'website'
                    ? 'Was gefällt dir, was stört dich, was fehlt?'
                    : 'Welches Teil, welcher Bike-Typ oder welche Funktion fehlt dir im Konfigurator?'
              }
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
            autoComplete="one-time-code"
            aria-hidden="true"
            name="pelaro_hp_trap"
            data-1p-ignore
            data-lpignore="true"
            data-bwignore
            value={hpTrap}
            onChange={(e) => setHpTrap(e.target.value)}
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
              {state === 'sending' ? 'Wird gesendet …' : category === 'bike' ? 'Frage senden' : 'Absenden'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
