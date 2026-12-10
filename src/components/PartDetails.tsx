import { motion } from 'framer-motion'
import {
  getConfiguredPrice,
  getConfiguredWeight,
  getSelectedVariantOptions,
  type PartSpec,
  type VariantGroup,
  type VariantSelection,
} from '../config/parts'
import { formatPrice, formatWeight } from '../utils/format'
import { VARIANT_HINTS } from '../config/hints'
import { glossaryEntryIn, glossifyText } from '../utils/glossify'
import { Popover } from './InfoTip'
import styles from './PartDetails.module.css'

interface PartDetailsPart {
  name: string
  brand?: string
  price: number
  weight?: number
  specs?: PartSpec[]
  variants?: VariantGroup[]
}

interface ExtraPartPreview {
  id: string
  label: string
  name: string
  image?: string
  price: number
}

interface PartDetailsProps {
  part: PartDetailsPart
  selection: VariantSelection
  onChange: (groupId: string, optionId: string) => void
  /** Von anderen Teilen festgelegte Unterauswahlen – nur die passende Option ist wählbar. */
  locked?: VariantSelection
  /** Optionen, die nicht passen, mit Grund – sichtbar, aber nicht wählbar: { gruppe: { option: grund } }. */
  disabled?: Record<string, Record<string, string>>
  /** Teile, die nicht im Set sind und separat dazukommen (z. B. Kurbel, Kassette). */
  extras?: ExtraPartPreview[]
}

/**
 * Detail-Panel unter der Auswahl-Grid: technische Daten des gewählten Teils
 * plus Unterauswahlen (Größe, Oberfläche, Felgenhöhe, …). Specs einer
 * gewählten Option (z. B. Gewicht je Felgenhöhe) werden mit angezeigt.
 */
export function PartDetails({ part, selection, onChange, locked = {}, disabled = {}, extras = [] }: PartDetailsProps) {
  const selected = getSelectedVariantOptions(part, selection)
  const optionSpecs = selected.flatMap(({ option }) => option.specs ?? [])
  const weight = getConfiguredWeight(part, selection)
  const specs = [
    ...(weight !== undefined ? [{ label: 'Gesamtgewicht', value: formatWeight(weight) }] : []),
    ...(part.specs ?? []),
    ...optionSpecs,
  ].filter((spec, i, all) => all.findIndex((s) => s.label === spec.label) === i)

  if (selected.length === 0 && specs.length === 0) return null
  // Jeder Fachbegriff bekommt im ganzen Panel nur ein „?“
  const seen = new Set<string>()
  // Auswahlgruppen: ein Icon mit Tipp und Begriffserklärung statt Text unter der Überschrift
  const groupInfo = (label: string, hint?: string) => {
    const entry = glossaryEntryIn(label)
    if (entry) seen.add(entry.id)
    if (!hint && !entry) return null
    return (
      <Popover label={`Hilfe zu ${label}`} title={label}>
        {hint && <p>{hint}</p>}
        {entry && (
          <p>
            {hint && <strong>{entry.term}: </strong>}
            {entry.text}
          </p>
        )}
      </Popover>
    )
  }

  return (
    <motion.section
      className={styles.panel}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <header className={styles.header}>
        <div>
          {part.brand && <span className={styles.eyebrow}>{part.brand}</span>}
          <h3 className={styles.title}>{part.name} konfigurieren</h3>
        </div>
        <span className={styles.price}>
          {formatPrice(getConfiguredPrice(part, selection))}
          {weight !== undefined && <span className={styles.weight}>{formatWeight(weight)}</span>}
        </span>
      </header>

      {selected.map(({ group, option: activeOption }) => (
        <fieldset key={group.id} className={styles.group}>
          <legend className={styles.groupLabel}>
            {group.label}
            {groupInfo(group.label, VARIANT_HINTS[group.id])}
            {locked[group.id] && <span className={styles.lockedHint}> · passend zu deiner Auswahl</span>}
          </legend>
          <div className={styles.pills}>
            {/* Vorgegebene Auswahl: nur die passende Option zeigen */}
            {(locked[group.id] ? [activeOption] : group.options).map((option) => {
              const active = option.id === activeOption.id
              const reason = disabled[group.id]?.[option.id]
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.pill} ${active ? styles.pillActive : ''} ${reason ? styles.pillDisabled : ''}`}
                  aria-pressed={active}
                  disabled={Boolean(locked[group.id]) || Boolean(reason)}
                  title={reason ? `Passt nicht – ${reason}` : undefined}
                  onClick={() => onChange(group.id, option.id)}
                >
                  {option.label}
                  {option.priceDelta ? ` (+${formatPrice(option.priceDelta)})` : ''}
                </button>
              )
            })}
          </div>
          {disabled[group.id] && !locked[group.id] && (
            <p className={styles.disabledNote}>
              Nicht wählbar:{' '}
              {Object.entries(disabled[group.id])
                .map(([id, reason]) => `${group.options.find((o) => o.id === id)?.label ?? id} (${reason})`)
                .join(', ')}
            </p>
          )}
        </fieldset>
      ))}

      {extras.length > 0 && (
        <div className={styles.group}>
          <p className={styles.groupLabel}>Kommt separat dazu</p>
          <ul className={styles.extras}>
            {extras.map((extra) => (
              <li key={extra.id} className={styles.extra}>
                {extra.image && <img src={extra.image} alt="" className={styles.extraImage} loading="lazy" />}
                <span className={styles.extraText}>
                  <span className={styles.extraLabel}>{extra.label}</span>
                  {extra.name}
                </span>
                <span className={styles.extraPrice}>{formatPrice(extra.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {specs.length > 0 && (
        <details className={styles.specsToggle}>
          <summary className={styles.specsSummary}>Technische Daten</summary>
          <dl className={styles.specs}>
            {specs.map((spec) => (
              <div key={spec.label} className={styles.specRow}>
                <dt>{glossifyText(spec.label, seen)}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </motion.section>
  )
}
