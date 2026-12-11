import { useState, type ReactNode } from 'react'
import { ASSET_BASE } from '../config/assets'
import { LAMEDA_PROMO, VELOBUILD_PROMO } from '../config/shop'
import { trackOutbound } from '../lib/analytics'
import styles from './LamedaBanner.module.css'
import { CheckIcon } from './CheckIcon'

interface PromoBannerProps {
  /** Kennung fürs Tracking, z. B. „promo-lameda“ */
  trackId: string
  brand: string
  /** Zeile über der Überschrift, z. B. „LAMEDA Radbekleidung“ */
  kicker: string
  headline: ReactNode
  code: string
  url: string
  cta: string
  images: string[]
  source: string
  compact?: boolean
}

/**
 * Werbebanner mit Rabattcode. Als „Anzeige“ gekennzeichnet
 * (Werbung muss erkennbar sein). Der Code lässt sich mit einem Klick kopieren.
 */
function PromoBanner({ trackId, brand, kicker, headline, code, url, cta, images, source, compact = false }: PromoBannerProps) {
  const [copied, setCopied] = useState(false)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Zwischenablage nicht erlaubt – der Code steht ja sichtbar da
    }
  }

  return (
    <aside className={`${styles.banner} ${compact ? styles.compact : ''}`} aria-label={`Anzeige: ${brand}`}>
      <div className={styles.text}>
        <span className={styles.ad}>Anzeige</span>
        <p className={styles.brand}>{kicker}</p>
        <h2 className={styles.headline}>{headline}</h2>
        <div className={styles.actions}>
          <button type="button" className={styles.code} onClick={copyCode} aria-live="polite">
            <span className={styles.codeValue}>{code}</span>
            <span className={styles.codeHint}>{copied ? <>Kopiert <CheckIcon /></> : 'Code kopieren'}</span>
          </button>
          <a
            className="btn btn-primary"
            href={url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => trackOutbound(trackId, brand, source, url)}
          >
            {cta}
          </a>
        </div>
      </div>
      <div className={styles.collage} aria-hidden="true">
        {images.map((id) => (
          <img key={id} src={`${ASSET_BASE}/shop/${id}.webp`} alt="" loading="lazy" />
        ))}
      </div>
    </aside>
  )
}

export function LamedaBanner({ source, compact }: { source: string; compact?: boolean }) {
  return (
    <PromoBanner
      trackId="promo-lameda"
      brand={LAMEDA_PROMO.brand}
      kicker={`${LAMEDA_PROMO.brand} Radbekleidung`}
      headline={
        <>
          <span className={styles.percent}>{LAMEDA_PROMO.percent} %</span> auf Trikots, Jacken &amp; Thermohosen
        </>
      }
      code={LAMEDA_PROMO.code}
      url={LAMEDA_PROMO.url}
      cta="Zu LAMEDA →"
      images={LAMEDA_PROMO.images}
      source={source}
      compact={compact}
    />
  )
}

export function VelobuildBanner({ source, compact }: { source: string; compact?: boolean }) {
  return (
    <PromoBanner
      trackId="promo-velobuild"
      brand={VELOBUILD_PROMO.brand}
      kicker={`${VELOBUILD_PROMO.brand} Carbon-Rahmen`}
      headline={
        <>
          <span className={styles.percent}>{VELOBUILD_PROMO.usd} USD</span> Rabatt auf deinen Rahmen
        </>
      }
      code={VELOBUILD_PROMO.code}
      url={VELOBUILD_PROMO.url}
      cta="Zu Velobuild →"
      images={VELOBUILD_PROMO.images}
      source={source}
      compact={compact}
    />
  )
}
