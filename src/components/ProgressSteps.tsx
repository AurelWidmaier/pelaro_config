import { STEP_ORDER, type StepId } from '../context/ConfiguratorContext'
import styles from './ProgressSteps.module.css'
import { CheckIcon } from './CheckIcon'

const LABELS: Record<StepId, string> = {
  biketype: 'Bike-Typ',
  budget: 'Budget',
  frame: 'Rahmen',
  groupset: 'Schaltung',
  wheels: 'Laufräder',
  result: 'Ergebnis',
}

/** Fortschritt – erledigte Schritte sind anklickbar, um zurückzuspringen. */
export function ProgressSteps({ current, onSelect }: { current: StepId; onSelect?: (step: StepId) => void }) {
  const currentIndex = STEP_ORDER.indexOf(current)

  return (
    <ol className={styles.list} aria-label="Fortschritt">
      {STEP_ORDER.map((step, i) => {
        const state = i < currentIndex ? 'done' : i === currentIndex ? 'active' : 'upcoming'
        return (
          <li key={step} className={styles.item} data-state={state}>
            {state === 'done' && onSelect ? (
              <button type="button" className={styles.jump} onClick={() => onSelect(step)} aria-label={`Zurück zu ${LABELS[step]}`}>
                <span className={styles.dot}><CheckIcon size={0.9} /></span>
                <span className={styles.label}>{LABELS[step]}</span>
              </button>
            ) : (
              <>
                <span className={styles.dot}>{state === 'done' ? <CheckIcon size={0.9} /> : i + 1}</span>
                <span className={styles.label}>{LABELS[step]}</span>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}
