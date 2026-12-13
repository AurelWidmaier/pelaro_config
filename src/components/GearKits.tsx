import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { BikeType } from '../config/parts'
import { gearPrice, getClothingKit, getRideKits, type ClothingFit, type GearKit } from '../config/gearKits'
import { LAMEDA_PROMO, shopImage } from '../config/shop'
import { trackOutbound } from '../lib/analytics'
import { formatPrice } from '../utils/format'
import { CopyCode } from './CopyCode'
import styles from './GearKits.module.css'

const FITS: { id: ClothingFit; label: string }[] = [
  { id: 'herren', label: 'Herren' },
  { id: 'damen', label: 'Damen' },
]

function KitProducts({ kit }: { kit: GearKit }) {
  return (
    <ul className={styles.products}>
      {kit.products.map((p) => {
        const price = gearPrice(p)
        return (
          <li key={p.id}>
            <a
              className={styles.product}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              title={`${p.name} beim Händler ansehen (Affiliate-Link)`}
              onClick={() => trackOutbound(p.id, p.name, 'gear', p.url)}
            >
              <img src={shopImage(p)} alt="" loading="lazy" />
              <span className={styles.name}>{p.name}</span>
              <span className={styles.price}>
                {p.price !== undefined && price < p.price && <s>{formatPrice(p.price)}</s>} {formatPrice(price)}
              </span>
              <span className={styles.go}>Ansehen →</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

/** „Startklar machen“: passende Sets unter dem fertigen Bike. Nicht Teil von Preis und Gewicht des Bikes. */
export function GearKits({ bikeType, pedals }: { bikeType: BikeType; pedals?: string }) {
  const [fit, setFit] = useState<ClothingFit>('herren')
  const outfit = getClothingKit(fit)

  return (
    <section className={styles.section} aria-labelledby="gear-title">
      <header>
        <span className={styles.ad}>Anzeige · Affiliate-Links</span>
        <h3 id="gear-title" className={styles.title}>
          Was dir zur ersten Ausfahrt noch fehlt
        </h3>
        <p className={styles.intro}>Passend zu deinem Bike ausgesucht. Nicht im Gesamtpreis oben enthalten.</p>
      </header>

      <div className={styles.grid}>
        {getRideKits(bikeType, pedals).map((kit) => (
          <article key={kit.id} className={styles.kit}>
            <div className={styles.kitHead}>
              <h4>{kit.title}</h4>
              <span className={styles.total}>{kit.products.length > 1 ? `zusammen ${formatPrice(kit.total)}` : formatPrice(kit.total)}</span>
            </div>
            <p className={styles.reason}>{kit.reason}</p>
            <KitProducts kit={kit} />
          </article>
        ))}

        <article className={`${styles.kit} ${styles.outfit}`}>
          <div className={styles.kitHead}>
            <h4>{outfit.title}</h4>
            <span className={styles.total}>zusammen {formatPrice(outfit.total)}</span>
          </div>
          <p className={styles.reason}>
            {outfit.reason} Von {LAMEDA_PROMO.brand}, Preise schon mit {LAMEDA_PROMO.percent} % Code.
          </p>
          <div className={styles.controls}>
            <div className={styles.fits} role="group" aria-label="Schnitt">
              {FITS.map((f) => (
                <button key={f.id} type="button" aria-pressed={fit === f.id} onClick={() => setFit(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
            <CopyCode code={LAMEDA_PROMO.code} className={styles.code} />
          </div>
          <KitProducts kit={outfit} />
        </article>
      </div>

      <p className={styles.note}>
        Preise beim Händler, ohne Versand. <Link to="/shop?kategorie=unterwegs">Alles Zubehör im Shop ansehen</Link>
      </p>
    </section>
  )
}
