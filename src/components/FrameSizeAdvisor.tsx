import { useState } from 'react'
import { motion } from 'framer-motion'
import type { CatalogFrame } from '../config/parts'
import { recommendFrameSize, type RiderMeasures } from '../config/frameSize'
import styles from './FrameSizeAdvisor.module.css'
import { CheckIcon } from './CheckIcon'
import { MeasureFields } from './MeasureFields'

interface FrameSizeAdvisorProps {
  frame: CatalogFrame
  currentSize?: string
  rider: RiderMeasures
  onRiderChange: (rider: RiderMeasures) => void
  /** Größe übernehmen (Konfigurator). Ohne: nur Empfehlung, kein „Überspringen“. */
  onApply?: (sizeId: string) => void
}

/** „Welche Rahmengröße passt?“ – optional, lässt sich überspringen. */
export function FrameSizeAdvisor({ frame, currentSize, rider, onRiderChange, onApply }: FrameSizeAdvisorProps) {
  const [open, setOpen] = useState(true)
  const advice = recommendFrameSize(frame, rider)
  if (!open) {
    return (
      <button type="button" className={styles.reopen} onClick={() => setOpen(true)}>
        Rahmengröße berechnen
      </button>
    )
  }

  return (
    <motion.section
      className={styles.panel}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-labelledby="size-advisor-title"
    >
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Größenrechner</span>
          <h3 id="size-advisor-title" className={styles.title}>
            Welche Rahmengröße passt zu dir?
          </h3>
        </div>
        {onApply && (
          <button type="button" className={styles.skip} onClick={() => setOpen(false)}>
            Überspringen
          </button>
        )}
      </header>

      <MeasureFields rider={rider} onRiderChange={onRiderChange} />

      {advice && (
        <div className={styles.result} aria-live="polite">
          <div className={styles.resultMain}>
            <span className={styles.resultLabel}>Unsere Empfehlung</span>
            <span className={styles.resultSize}>{advice.sizeLabel}</span>
            {advice.alternative && (
              <span className={styles.resultAlt}>
                oder {advice.alternative.label} –{' '}
                {advice.alternative.smaller
                  ? 'kleiner fährt sich sportlicher und wendiger'
                  : 'größer sitzt du gestreckter, mit höherer Front'}
              </span>
            )}
          </div>
          <ul className={styles.reasons}>
            {advice.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          {onApply && (
            <div className={styles.actions}>
              {currentSize === advice.sizeId ? (
                <span className={styles.applied}><CheckIcon /> Größe {advice.sizeLabel} ist ausgewählt</span>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => onApply(advice.sizeId)}>
                  Größe {advice.sizeLabel} übernehmen
                </button>
              )}
            </div>
          )}
          <p className={styles.disclaimer}>
            Richtwert ohne Gewähr – bei Unsicherheit lohnt sich eine Probefahrt oder ein Bikefitting.
          </p>
        </div>
      )}
    </motion.section>
  )
}
