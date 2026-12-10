import { Link, useSearchParams } from 'react-router-dom'
import { PublicAnswers } from '../components/PublicAnswers'
import { QuestionBox } from '../components/QuestionBox'
import { QUESTION_CATEGORIES } from '../lib/questions'
import { Seo } from '../components/Seo'
import { PAGES } from '../seo/pages'
import styles from './Fragen.module.css'

const HOW = [
  { n: '1', text: 'Frage stellen – zum Aufbau, zur Schaltung oder zur Teilewahl.' },
  { n: '2', text: 'Antwort kommt per E-Mail, als Text oder kurzes Video.' },
  { n: '3', text: 'Wenn du magst, hilft sie anonym auch anderen.' },
]

/** Eigene Seite fürs Fragen-Tool: Formular gleich offen, darunter die öffentlichen Antworten. */
export function Fragen() {
  // Link aus dem Konfigurator-Hinweis: /fragen?art=konfigurator wählt die Art vor
  const [params] = useSearchParams()
  const category = QUESTION_CATEGORIES.find((c) => c.id === params.get('art'))?.id ?? 'bike'
  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.fragen} />
      <header className={styles.header}>
        <span className="eyebrow">Frag mich</span>
        <h1 className={styles.title}>Du hängst irgendwo fest?</h1>
        <p className={styles.intro}>
          Ich helfe dir persönlich weiter. Vieles steht auch schon in den <Link to={PAGES.tutorial.path}>Tutorials</Link>.
        </p>
        <ol className={styles.how}>
          {HOW.map((step) => (
            <li key={step.n}>
              <span className={styles.howNumber}>{step.n}</span>
              {step.text}
            </li>
          ))}
        </ol>
      </header>

      <QuestionBox
        key={category}
        defaultCategory={category}
        kind="tutorial"
        contextId="allgemein"
        contextLabel="Allgemeine Frage"
        title="Deine Frage"
        intro="Je genauer du beschreibst, was du vorhast oder wo es hakt, desto besser die Antwort."
        defaultOpen
      />

      <div className={styles.answers}>
        <PublicAnswers kind="tutorial" title="Antworten aus der Community" showContext />
      </div>
    </div>
  )
}
