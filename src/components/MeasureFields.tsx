import { useState } from 'react'
import { RIDER_LIMITS, type RiderMeasures } from '../config/frameSize'
import { glossifyText } from '../utils/glossify'
import styles from './FrameSizeAdvisor.module.css'

function parseMeasure(value: string, limits: { min: number; max: number }): number | undefined {
  const n = Number(value.replace(',', '.'))
  return Number.isFinite(n) && n >= limits.min && n <= limits.max ? Math.round(n) : undefined
}

/** Eingabe von Körpergröße und Schrittlänge, mit Messanleitung. */
export function MeasureFields({ rider, onRiderChange }: { rider: RiderMeasures; onRiderChange: (rider: RiderMeasures) => void }) {
  const [height, setHeight] = useState(rider.height ? String(rider.height) : '')
  const [inseam, setInseam] = useState(rider.inseam ? String(rider.inseam) : '')
  const [showHowTo, setShowHowTo] = useState(false)

  const heightInvalid = height !== '' && parseMeasure(height, RIDER_LIMITS.height) === undefined
  const inseamInvalid = inseam !== '' && parseMeasure(inseam, RIDER_LIMITS.inseam) === undefined

  const update = (nextHeight: string, nextInseam: string) =>
    onRiderChange({
      height: parseMeasure(nextHeight, RIDER_LIMITS.height),
      inseam: parseMeasure(nextInseam, RIDER_LIMITS.inseam),
    })

  return (
    <>
      <div className={styles.fields}>
        <label className={styles.field}>
          Körpergröße
          <span className={styles.inputWrap}>
            <input
              inputMode="numeric"
              placeholder="z. B. 178"
              value={height}
              aria-invalid={heightInvalid}
              onChange={(e) => {
                setHeight(e.target.value)
                update(e.target.value, inseam)
              }}
            />
            <span className={styles.unit}>cm</span>
          </span>
          {heightInvalid && (
            <span className={styles.error}>
              Bitte zwischen {RIDER_LIMITS.height.min} und {RIDER_LIMITS.height.max} cm.
            </span>
          )}
        </label>
        <label className={styles.field}>
          {glossifyText('Schrittlänge')} <span className={styles.optional}>(optional)</span>
          <span className={styles.inputWrap}>
            <input
              inputMode="numeric"
              placeholder="z. B. 84"
              value={inseam}
              aria-invalid={inseamInvalid}
              onChange={(e) => {
                setInseam(e.target.value)
                update(height, e.target.value)
              }}
            />
            <span className={styles.unit}>cm</span>
          </span>
          {inseamInvalid && (
            <span className={styles.error}>
              Bitte zwischen {RIDER_LIMITS.inseam.min} und {RIDER_LIMITS.inseam.max} cm.
            </span>
          )}
        </label>
      </div>

      <button type="button" className={styles.howToToggle} onClick={() => setShowHowTo((v) => !v)}>
        {showHowTo ? 'Anleitung ausblenden' : 'So misst du deine Schrittlänge'}
      </button>
      {showHowTo && (
        <ol className={styles.howTo}>
          <li>Schuhe aus, mit dem Rücken gerade an eine Wand stellen, Füße etwa 15 cm auseinander.</li>
          <li>Ein Buch hochkant zwischen die Beine klemmen und fest nach oben ziehen – wie ein Sattel.</li>
          <li>Den Abstand von der Buch-Oberkante bis zum Boden messen. Das ist deine Schrittlänge.</li>
        </ol>
      )}
    </>
  )
}
