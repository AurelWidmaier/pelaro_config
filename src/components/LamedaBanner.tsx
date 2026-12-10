import { useState } from 'react'
import { ASSET_BASE } from '../config/assets'
import { LAMEDA_PROMO } from '../config/shop'
import { trackOutbound } from '../lib/analytics'
import styles from './LamedaBanner.module.css'
import { CheckIcon } from './CheckIcon'

/**
 * Werbebanner für LAMEDA mit Rabattcode. Als „Anzeige“ gekennzeichnet
 * (Werbung muss erkennbar sein). Der Code lässt sich mit einem Klick kopieren.
 */
export function LamedaBanner({ source, compact = false }: { source: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(LAMEDA_PROMO.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Zwischenablage nicht erlaubt – der Code steht ja sichtbar da
    }
  }

  return (
    <aside className={`${styles.banner} ${compact ? styles.compact : ''}`} aria-label={`Anzeige: ${LAMEDA_PROMO.brand}`}>
      <div className={styles.text}>
        <span className={styles.ad}>Anzeige</span>
        <p className={styles.brand}>{LAMEDA_PROMO.brand} Radbekleidung</p>
        <h2 className={styles.headline}>
          <span className={styles.percent}>{LAMEDA_PROMO.percent} %</span> auf Trikots, Jacken &amp; Thermohosen
        </h2>
        <div className={styles.actions}>
          <button type="button" className={styles.code} onClick={copyCode} aria-live="polite">
            <span className={styles.codeValue}>{LAMEDA_PROMO.code}</span>
            <span className={styles.codeHint}>{copied ? <>Kopiert <CheckIcon /></> : 'Code kopieren'}</span>
          </button>
          <a
            className="btn btn-primary"
            href={LAMEDA_PROMO.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => trackOutbound('promo-lameda', LAMEDA_PROMO.brand, source, LAMEDA_PROMO.url)}
          >
            Zu LAMEDA →
          </a>
        </div>
      </div>
      <div className={styles.collage} aria-hidden="true">
        {LAMEDA_PROMO.images.map((id) => (
          <img key={id} src={`${ASSET_BASE}/shop/${id}.webp`} alt="" loading="lazy" />
        ))}
      </div>
    </aside>
  )
}
