import type { AccessorySelection, AccessorySlot } from '../config/standardParts'
import styles from './PartDetails.module.css'

interface AccessoryPickerProps {
  slots: AccessorySlot[]
  selection: AccessorySelection
  onChange: (slotId: string, optionId: string) => void
}

/**
 * Optionale Teile (Sattel, Lenkerband/Griffe, Reifen, Schläuche, Pedale):
 * mit oder ohne – wer etwas schon hat, lässt es weg, Preis und Gewicht passen sich an.
 */
export function AccessoryPicker({ slots, selection, onChange }: AccessoryPickerProps) {
  if (slots.length === 0) return null
  return (
    <section className={styles.panel} aria-label="Ausstattung anpassen">
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Optional</span>
          <h3 className={styles.title}>Ausstattung anpassen</h3>
        </div>
      </header>
      {slots.map((slot) => {
        const active = slot.options.some((o) => o.id === selection[slot.id]) ? selection[slot.id] : slot.defaultId
        return (
          <fieldset key={slot.id} className={styles.group}>
            <legend className={styles.groupLabel}>{slot.label}</legend>
            <div className={styles.pills}>
              {slot.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.pill} ${option.id === active ? styles.pillActive : ''}`}
                  aria-pressed={option.id === active}
                  onClick={() => onChange(slot.id, option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        )
      })}
    </section>
  )
}
