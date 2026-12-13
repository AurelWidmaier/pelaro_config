import { Link } from 'react-router-dom'
import { Seo } from '../../components/Seo'
import { landedPrice } from '../../config/landedCost'
import { BIKE_TYPES, FRAME_SEGMENTS, getFrameById } from '../../config/parts'
import { PAGES, RAHMEN } from '../../seo/pages'
import { breadcrumbLd } from '../../seo/url'
import { formatPrice, formatWeight } from '../../utils/format'
import { useLiveCatalog } from '../ratgeber/RatgeberParts'
import ratgeber from '../ratgeber/Ratgeber.module.css'
import styles from './Rahmen.module.css'

/** Alle Rahmen im Vergleich, nach Bike-Typ. */
export function RahmenOverview() {
  useLiveCatalog()
  const entries = RAHMEN.flatMap((meta) => {
    const frame = getFrameById(meta.frameId)
    return frame ? [{ meta, frame }] : []
  })

  return (
    <div className={`container ${ratgeber.page}`}>
      <Seo
        meta={PAGES.rahmen}
        jsonLd={breadcrumbLd([
          { name: 'Startseite', path: '/' },
          { name: 'Rahmen', path: PAGES.rahmen.path },
        ])}
      />
      <article className={ratgeber.article}>
        <header>
          <span className="eyebrow">Rahmen</span>
          <h1 className={ratgeber.title}>Carbonrahmen im Vergleich</h1>
          <p className={ratgeber.lead}>
            Alle Rahmen aus unserem Konfigurator mit Gewicht, Reifenfreiheit und dem Preis, den du mit Versand und Zoll
            ungefähr wirklich zahlst.
          </p>
        </header>
        {BIKE_TYPES.map((type) => {
          const frames = entries.filter((e) => e.frame.bikeType === type.id)
          if (frames.length === 0) return null
          return (
            <section key={type.id}>
              <h2>{type.name}</h2>
              <div className={styles.list}>
                {frames.map(({ meta, frame }) => (
                  <Link key={frame.id} to={meta.path} className={styles.row}>
                    <img src={frame.image} alt="" loading="lazy" />
                    <span className={styles.rowText}>
                      <strong>{frame.name}</strong>
                      <span>
                        {[
                          frame.segment && FRAME_SEGMENTS[frame.segment].label,
                          frame.weight && `ca. ${formatWeight(frame.weight)} im Set`,
                          frame.maxTireWidth && `Reifen bis ${frame.maxTireWidth} mm`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    <span className={styles.rowPrice}>
                      <strong>{formatPrice(frame.price)}</strong>
                      <span>bis zur Haustür ca. {formatPrice(landedPrice(frame))}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
        <p>
          Noch unsicher bei der Größe? <Link to={PAGES.groesse.path}>Rahmengröße berechnen</Link>
        </p>
      </article>
    </div>
  )
}
