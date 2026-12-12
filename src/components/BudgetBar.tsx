import { SHIPPING_NOTE, formatPrice, formatWeight } from '../utils/format'
import { Popover } from './InfoTip'
import styles from './BudgetBar.module.css'
import { useConfigurator } from '../context/ConfiguratorContext'
import { IMPORT_RULES } from '../config/landedCost'

const LANDED_CHECKED = IMPORT_RULES.checkedAt
import { PriceModeToggle } from './PriceModeToggle'

interface BudgetBarProps {
  budget: number
  spent: number
  /** Gesamtgewicht der bisher gewählten Teile in Gramm. */
  weight: number
  /** Mindestens ein gewähltes Teil hat keine Gewichtsangabe. */
  weightIncomplete?: boolean
  /** Preisspanne, die für dieses Teil zum Budget passt. */
  bracket?: { min: number; max: number }
}

/** Kompakte Leiste: Gesamtpreis, Gewicht, Budget-Fortschritt und Preisempfehlung. */
export function BudgetBar({ budget, spent: partsPrice, weight, weightIncomplete, bracket }: BudgetBarProps) {
  const { priceMode, landed } = useConfigurator()
  const isLanded = priceMode === 'landed'
  const spent = isLanded ? landed.total : partsPrice
  const prefix = isLanded && landed.incomplete ? 'mind. ' : isLanded && landed.estimated ? 'ca. ' : ''
  const percent = Math.min(100, (spent / budget) * 100)
  const over = spent > budget

  return (
    <div className={styles.bar}>
      <div className={styles.figures}>
        <div className={styles.figure}>
          <span className={styles.label}>
            {isLanded ? 'Bis zur Haustür' : 'Gesamt'}
            <Popover label="Hinweis zu den Preisen" title="Preise">
              {isLanded
                ? `Inklusive Versand nach Deutschland, Zoll und Einfuhrumsatzsteuer, so wie es die Händlerkassen zeigen (Stand ${LANDED_CHECKED}). Zoll und Gebühren bei der Zustellung sind geschätzt.`
                : SHIPPING_NOTE}{' '}
              Alle Angaben ohne Gewähr.
            </Popover>
          </span>
          <strong className={over ? styles.over : undefined}>
            {prefix}
            {formatPrice(spent)}
          </strong>
        </div>
        <div className={styles.figure}>
          <span className={styles.label}>Gewicht</span>
          <strong title={weightIncomplete ? 'Nicht alle gewählten Teile haben eine Gewichtsangabe' : undefined}>
            {weight > 0 ? `${weightIncomplete ? 'mind. ' : ''}${formatWeight(weight)}` : '—'}
          </strong>
        </div>
      </div>

      <div className={styles.budget}>
        <div className={styles.track} role="presentation">
          <div className={`${styles.fill} ${over ? styles.fillOver : ''}`} style={{ width: `${percent}%` }} />
        </div>
        <span className={`${styles.remaining} ${over ? styles.over : ''}`}>
          {over ? `${formatPrice(spent - budget)} über` : `${formatPrice(budget - spent)} übrig`} · Budget{' '}
          {formatPrice(budget)}
        </span>
      </div>

      <PriceModeToggle className={styles.toggle} />

      {bracket && (
        <p className={styles.bracket}>
          Passend zu deinem Budget: <strong>{formatPrice(bracket.min)} – {formatPrice(bracket.max)}</strong> · die
          Empfehlung ist markiert
        </p>
      )}
    </div>
  )
}
