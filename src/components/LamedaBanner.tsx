import type { ReactNode } from 'react'
import { getShopProduct } from '../config/gearKits'
import { LAMEDA_PROMO, VELOBUILD_PROMO, lamedaCodePrice, shopImage, velobuildCodePrice } from '../config/shop'
import { trackOutbound } from '../lib/analytics'
import styles from './LamedaBanner.module.css'
import { CopyCode } from './CopyCode'
import { formatPrice } from '../utils/format'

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
  /** Gezeigte Produkte (IDs aus shop.ts), jedes verlinkt auf seine Produktseite */
  images: string[]
  /** Preis mit Rabattcode */
  codePrice: (price: number) => number
  source: string
  compact?: boolean
}

/**
 * Werbebanner mit Rabattcode. Als „Anzeige“ gekennzeichnet
 * (Werbung muss erkennbar sein). Der Code lässt sich mit einem Klick kopieren.
 */
function PromoBanner({ trackId, brand, kicker, headline, code, url, cta, images, codePrice, source, compact = false }: PromoBannerProps) {
  return (
    <aside className={`${styles.banner} ${compact ? styles.compact : ''}`} aria-label={`Anzeige: ${brand}`}>
      <div className={styles.text}>
        <span className={styles.ad}>Anzeige</span>
        <p className={styles.brand}>{kicker}</p>
        <h2 className={styles.headline}>{headline}</h2>
        <div className={styles.actions}>
          <CopyCode code={code} className={styles.code} />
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
      <div className={styles.collage}>
        {images.map((id) => {
          const product = getShopProduct(id)
          if (!product) return null
          return (
            <a
              key={id}
              className={styles.item}
              href={product.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => trackOutbound(product.id, product.name, source, product.url)}
            >
              <img src={shopImage(product)} alt="" loading="lazy" />
              <span className={styles.itemName}>{product.name}</span>
              {product.price !== undefined && (
                <span className={styles.itemPrice}>
                  <s>{formatPrice(product.price)}</s> {formatPrice(codePrice(product.price))}
                </span>
              )}
            </a>
          )
        })}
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
      codePrice={lamedaCodePrice}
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
      codePrice={velobuildCodePrice}
      source={source}
      compact={compact}
    />
  )
}
