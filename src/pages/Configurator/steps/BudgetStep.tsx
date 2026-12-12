import { useConfigurator } from '../../../context/ConfiguratorContext'
import { clampBudget, getBudgetRange } from '../../../config/budget'
import { formatPrice } from '../../../utils/format'
import { StepShell } from '../StepShell'
import styles from './BudgetStep.module.css'
import { PriceModeToggle } from '../../../components/PriceModeToggle'

export function BudgetStep() {
  const { bikeType, budget, setBudget, goNext, goBack, priceMode } = useConfigurator()
  const landed = priceMode === 'landed'
  const range = getBudgetRange(bikeType, priceMode)
  const value = clampBudget(budget, range)

  return (
    <StepShell
      title="Wie viel möchtest du ausgeben?"
      tip={
        <>
          Nimm eher <strong>den unteren Bereich</strong>, wenn du einsteigst – auch dort bekommst du ein solides
          Carbon-Bike. Nimm <strong>den oberen Bereich</strong>, wenn dir geringes Gewicht, elektronisches Schalten und
          schnelle Laufräder wichtig sind.
        </>
      }
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={goBack}>
            Zurück
          </button>
          <button type="button" className="btn btn-primary" onClick={goNext}>
            Weiter
          </button>
        </>
      }
    >
      <div className={styles.card}>
        <PriceModeToggle className={styles.toggle} />
        <div className={styles.amount}>{formatPrice(value)}</div>
        <p className={styles.modeNote}>
          {landed
            ? 'Endpreis bis zur Haustür: inkl. Versand nach Deutschland, Zoll und Einfuhrumsatzsteuer (teils geschätzt).'
            : 'Reine Teilepreise beim Händler – Versand und Zoll kommen noch dazu.'}
        </p>

        <input
          type="range"
          min={range.min}
          max={range.max}
          step={range.step}
          value={value}
          onChange={(e) => setBudget(Number(e.target.value))}
          className={styles.slider}
          aria-label="Budget in Euro"
        />

        <div className={styles.rangeLabels}>
          <span>
            {formatPrice(range.min)}
            <small>günstigstes Bike{landed ? ' inkl. Versand & Zoll' : ''}</small>
          </span>
          <span className={styles.right}>
            {formatPrice(range.max)}
            <small>teuerstes Bike{landed ? ' inkl. Versand & Zoll' : ''}</small>
          </span>
        </div>
      </div>
    </StepShell>
  )
}
