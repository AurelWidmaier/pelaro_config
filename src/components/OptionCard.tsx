import { motion } from 'framer-motion'
import { formatPrice, formatWeight } from '../utils/format'
import { Popover } from './InfoTip'
import styles from './OptionCard.module.css'
import { CheckIcon } from './CheckIcon'

interface OptionCardOption {
  id: string
  name: string
  description: string
  price: number
  image: string
  hint?: string
}

interface OptionCardProps {
  option: OptionCardOption
  selected: boolean
  onSelect: (id: string) => void
  overBudget?: boolean
  /** Kategorie-Kennzeichnung, z. B. "Alu", "Carbon", "2x mechanisch". */
  badge?: string
  /** Gesamtgewicht des Teils in Gramm (inkl. gewählter Unterauswahl). */
  weight?: number
  /** Passt am besten zum Budget – wird hervorgehoben. */
  recommended?: boolean
  /** Passt nicht zur übrigen Auswahl – Karte ist nicht wählbar und nennt den Grund. */
  disabledReason?: string
  /** Kurzer Hinweis auf eine Aktion, z. B. kommender Rabatt beim Händler. */
  promo?: string
  /** Angezeigter Preis, falls abweichend vom Teilepreis (z. B. inkl. Versand & Zoll). */
  price?: number
  /** Kleiner Zusatz unter dem Preis, z. B. „inkl. Versand & Zoll“. */
  priceNote?: string
}

export function OptionCard({ option, selected, onSelect, overBudget, badge, weight, recommended: recommendedProp, disabledReason, promo, price, priceNote }: OptionCardProps) {
  // Was nicht passt, wird auch nicht empfohlen.
  const recommended = recommendedProp && !disabledReason
  return (
    <motion.button
      type="button"
      className={`${styles.card} ${recommended ? styles.cardRecommended : ''} ${selected ? styles.cardSelected : ''} ${disabledReason ? styles.cardDisabled : ''}`}
      onClick={() => onSelect(option.id)}
      whileTap={disabledReason ? undefined : { scale: 0.98 }}
      aria-pressed={selected}
      disabled={Boolean(disabledReason)}
      title={disabledReason ? `Passt nicht – ${disabledReason}` : undefined}
    >
      <div className={styles.imageWrap}>
        {badge && <span className={styles.badge}>{badge}</span>}
        {recommended && <span className={styles.recommended}>Passt zu deinem Budget</span>}
        <img src={option.image} alt="" className={styles.image} />
      </div>
      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>
            {option.name}
            {option.hint && (
              <Popover label={`Für wen passt ${option.name}?`} title="Für wen?">
                {option.hint}
              </Popover>
            )}
          </h3>
          {selected && <span className={styles.check}><CheckIcon /></span>}
        </div>
        <p className={styles.description}>{option.description}</p>
        {(badge || recommended) && (
          <div className={styles.chips}>
            {recommended && <span className={styles.chipRecommended}>Empfohlen</span>}
            {badge && <span className={styles.chip}>{badge}</span>}
          </div>
        )}
        <div className={styles.priceRow}>
          <span className={styles.price}>
            {price !== undefined && price !== option.price ? 'ca. ' : ''}
            {formatPrice(price ?? option.price)}
            {weight !== undefined && <span className={styles.weight}> · {formatWeight(weight)}</span>}
            {priceNote && <span className={styles.priceNote}>{priceNote}</span>}
          </span>
          {overBudget && !recommended && !disabledReason && <span className={styles.warning}>sprengt dein Budget</span>}
        </div>
        {promo && !disabledReason && <p className={styles.promo}>{promo}</p>}
        {disabledReason && <p className={styles.incompatible}>Passt nicht: {disabledReason}</p>}
      </div>
    </motion.button>
  )
}
