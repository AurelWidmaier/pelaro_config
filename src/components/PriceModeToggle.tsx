import { useConfigurator, type PriceMode } from '../context/ConfiguratorContext'
import styles from './PriceModeToggle.module.css'

const OPTIONS: { mode: PriceMode; label: string }[] = [
  { mode: 'parts', label: 'Nur Teilepreise' },
  { mode: 'landed', label: 'Mit Versand & Zoll' },
]

/** Umschalter: Teilepreise oder Endpreis bis zur Haustür (Versand, Zoll, Einfuhrumsatzsteuer). */
export function PriceModeToggle({ className }: { className?: string }) {
  const { priceMode, setPriceMode } = useConfigurator()
  return (
    <div className={`${styles.wrap} ${className ?? ''}`}>
      <span className={styles.label} id="price-mode-label">
        Preis anzeigen
      </span>
      <div className={styles.segmented} role="radiogroup" aria-labelledby="price-mode-label">
        {OPTIONS.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={priceMode === mode}
            className={`${styles.segment} ${priceMode === mode ? styles.active : ''}`}
            onClick={() => setPriceMode(mode)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
