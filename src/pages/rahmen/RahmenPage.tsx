import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CopyCode } from '../../components/CopyCode'
import { FrameSizeAdvisor } from '../../components/FrameSizeAdvisor'
import { Seo } from '../../components/Seo'
import { useRealFrameImages } from '../../config/bikeImages'
import { allBuilds } from '../../config/builds'
import { getSizeRows, type RiderMeasures } from '../../config/frameSize'
import { getLandedLine } from '../../config/landedCost'
import {
  FRAME_SEGMENTS,
  getBikeTypeInfo,
  getConfiguredPrice,
  getConfiguredWeight,
  getDefaultVariants,
  getFrameById,
  type CatalogFrame,
} from '../../config/parts'
import { VELOBUILD_PROMO, isVelobuild } from '../../config/shop'
import { trackOutbound } from '../../lib/analytics'
import { PAGES, RAHMEN, type FramePageMeta } from '../../seo/pages'
import { breadcrumbLd, organizationLd, siteUrl } from '../../seo/url'
import { formatPrice, formatWeight } from '../../utils/format'
import { NotFound } from '../NotFound'
import { BuildTable, ConfiguratorCta, PriceNote, useLiveCatalog } from '../ratgeber/RatgeberParts'
import ratgeber from '../ratgeber/Ratgeber.module.css'
import { VideoCard } from '../tutorial/TutorialParts'
import styles from './Rahmen.module.css'

/** Eigene Videos zu einzelnen Rahmen */
const FRAME_VIDEOS: Record<string, { youtubeId: string; title: string; description: string; group: string }> = {
  'frame-velobuild-vb-r-268': {
    youtubeId: 'WEus0laBMYI',
    title: 'China-Carbon-Rennradrahmen: Schrott oder Schnäppchen?',
    description: 'Der **Velobuild VB-R-268** im Test – was der günstige Carbon-Rahmen wirklich kann.',
    group: 'home',
  },
}

/** Seite zu einem einzelnen Rahmen: /rahmen/<slug> */
export function RahmenPage() {
  const { slug } = useParams()
  useLiveCatalog()
  const meta = RAHMEN.find((r) => r.path === `/rahmen/${slug}`)
  const frame = meta && getFrameById(meta.frameId)
  if (!meta || !frame) return <NotFound />
  return <FrameArticle key={frame.id} meta={meta} frame={frame} />
}

function FrameArticle({ meta, frame }: { meta: FramePageMeta; frame: CatalogFrame }) {
  const [rider, setRider] = useState<RiderMeasures>({})
  const photos = useRealFrameImages(frame.imageKey)
  const variants = getDefaultVariants(frame)
  const price = getConfiguredPrice(frame, variants)
  const weight = getConfiguredWeight(frame, variants)
  const landed = getLandedLine({ label: 'Rahmen', name: frame.name, price, url: frame.url, delivery: frame.delivery }, frame.id)
  const { rows, source, reference } = getSizeRows(frame)
  const build = allBuilds(frame.bikeType).find((b) => b.frame.id === frame.id)
  const velobuild = isVelobuild(frame.name)
  const video = FRAME_VIDEOS[frame.id]
  const others = RAHMEN.filter((r) => r.frameId !== frame.id && getFrameById(r.frameId)?.bikeType === frame.bikeType)
  const hasInseam = rows.some((r) => r.minInseam)
  const hasGeometry = rows.some((r) => r.stack)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: frame.name,
      description: meta.description,
      url: siteUrl(meta.path),
      inLanguage: 'de-DE',
      primaryImageOfPage: frame.image,
      publisher: organizationLd(),
    },
    breadcrumbLd([
      { name: 'Startseite', path: '/' },
      { name: 'Rahmen', path: PAGES.rahmen.path },
      { name: frame.name, path: meta.path },
    ]),
  ]

  return (
    <div className={`container ${ratgeber.page}`}>
      <Seo meta={meta} jsonLd={jsonLd} />
      <nav className={ratgeber.breadcrumb} aria-label="Brotkrumen">
        <ol>
          <li>
            <Link to={PAGES.rahmen.path}>Rahmen</Link>
          </li>
          <li aria-current="page">{frame.name}</li>
        </ol>
      </nav>

      <article className={ratgeber.article}>
        <header className={styles.hero}>
          <div>
            <span className="eyebrow">
              {getBikeTypeInfo(frame.bikeType)?.name}
              {frame.segment && ` · ${FRAME_SEGMENTS[frame.segment].label}`}
            </span>
            <h1 className={ratgeber.title}>{frame.name}</h1>
            <p className={ratgeber.lead}>{frame.description}</p>
            <p className={styles.price}>
              {formatPrice(price)} <span>ohne Versand und Zoll</span>
            </p>
            <div className={styles.actions}>
              {frame.url && (
                <a
                  className={`btn btn-primary ${styles.primary}`}
                  href={frame.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() => trackOutbound(frame.id, frame.name, 'rahmen', frame.url)}
                >
                  Beim Händler ansehen
                </a>
              )}
              <Link to={PAGES.configurator.path} className={`btn btn-ghost ${styles.ghost}`}>
                Bike damit bauen
              </Link>
            </div>
            {velobuild && (
              <p className={styles.promo}>
                {VELOBUILD_PROMO.usd} USD Rabatt mit <CopyCode code={VELOBUILD_PROMO.code} className={styles.code} />
              </p>
            )}
            <p className={ratgeber.tableNote}>
              {velobuild
                ? 'Anzeige: Kaufst du mit dem Rabattcode ein, bekommen wir eine kleine Provision.'
                : 'Affiliate-Link: Kaufst du darüber ein, bekommen wir eine kleine Provision.'}{' '}
              Für dich wird es dadurch nicht teurer.
            </p>
          </div>
          <img className={styles.image} src={frame.image} alt={`Rahmen ${frame.name}`} />
        </header>

        {/* Mit Zusatzteilen (MTB) bezieht sich der Tipp auf den Konfigurator-Preis, nicht auf den Rahmen allein */}
        {frame.hint && !frame.extraParts?.length && <p className={ratgeber.callout}>{frame.hint}</p>}

        <h2>Technische Daten</h2>
        <div className={ratgeber.tableWrap}>
          <table className={ratgeber.table} aria-label={`Technische Daten ${frame.name}`}>
            <tbody>
              {weight !== undefined && (
                <tr>
                  <th scope="row">Gewicht (alles im Set)</th>
                  <td>ca. {formatWeight(weight)}</td>
                </tr>
              )}
              {frame.maxTireWidth !== undefined && !frame.specs?.some((s) => s.label === 'Reifenfreiheit') && (
                <tr>
                  <th scope="row">Reifenfreiheit</th>
                  <td>bis {frame.maxTireWidth} mm</td>
                </tr>
              )}
              {frame.specs?.map((s) => (
                <tr key={s.label}>
                  <th scope="row">{s.label}</th>
                  <td>{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {rows.length > 0 && (
          <>
            <h2>Welche Größe passt beim {frame.name}?</h2>
            <p>
              {source === 'manufacturer'
                ? 'Die Körpergrößen stammen aus der Größentabelle des Herstellers.'
                : source === 'derived'
                  ? `Der Hersteller nennt nur die Geometrie, keine Körpergrößen. Wir haben Stack und Reach mit dem ${reference} verglichen und daraus Richtwerte berechnet.`
                  : 'Der Hersteller nennt keine Körpergrößen. Die Angaben sind allgemeine Richtwerte.'}
            </p>
            <div className={ratgeber.tableWrap}>
              <table className={ratgeber.table} aria-label={`Größentabelle ${frame.name}`}>
                <thead>
                  <tr>
                    <th scope="col">Größe</th>
                    <th scope="col">Körpergröße</th>
                    {hasInseam && <th scope="col">Schrittlänge</th>}
                    {hasGeometry && <th scope="col">Stack</th>}
                    {hasGeometry && <th scope="col">Reach</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.size}>
                      <td>
                        <strong>{r.label}</strong>
                      </td>
                      <td>
                        {source !== 'manufacturer' && 'ca. '}
                        {r.minHeight}–{r.maxHeight} cm
                      </td>
                      {hasInseam && <td>{r.minInseam ? `${r.minInseam}–${r.maxInseam} cm` : '–'}</td>}
                      {hasGeometry && <td>{r.stack ? `${Math.round(r.stack)} mm` : '–'}</td>}
                      {hasGeometry && <td>{r.reach ? `${Math.round(r.reach)} mm` : '–'}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <FrameSizeAdvisor frame={frame} rider={rider} onRiderChange={setRider} />
          </>
        )}

        <h2>Was kostet der Rahmen bis zur Haustür?</h2>
        <p>
          Der Händlerpreis ist nicht der Endpreis: Bei Bestellungen aus China kommen Versand, Zoll und Einfuhrumsatzsteuer
          dazu. So sieht die Rechnung beim {frame.name} aus:
        </p>
        <div className={ratgeber.tableWrap}>
          <table className={ratgeber.table} aria-label={`Endpreis ${frame.name}`}>
            <tbody>
              <tr>
                <td>Händlerpreis</td>
                <td className={ratgeber.num}>{formatPrice(landed.price)}</td>
              </tr>
              <tr>
                <td>Versand nach Deutschland</td>
                <td className={ratgeber.num}>{landed.shipping === undefined ? 'unbekannt' : formatPrice(landed.shipping)}</td>
              </tr>
              {landed.vatRemoved > 0 && (
                <tr>
                  <td>Mehrwertsteuer, die die Kasse abzieht</td>
                  <td className={ratgeber.num}>−{formatPrice(landed.vatRemoved)}</td>
                </tr>
              )}
              <tr>
                <td>Zoll, Einfuhrumsatzsteuer und Gebühr</td>
                <td className={ratgeber.num}>ca. {formatPrice(landed.checkoutCharges + landed.doorCharges)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>Bis zur Haustür</td>
                <td className={ratgeber.num}>
                  {landed.incomplete ? 'mind. ' : 'ca. '}
                  {formatPrice(landed.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className={ratgeber.tableNote}>
          Schätzung ohne Gewähr, ohne Rabattcode. Antidumpingzölle auf Rahmen aus China sind nicht eingerechnet.
        </p>

        {build && (
          <>
            <h2>Komplettes Bike mit dem {frame.name}</h2>
            <p>
              Der günstigste vollständige Aufbau aus unserem Katalog mit diesem Rahmen kostet{' '}
              <strong>{formatPrice(build.total)}</strong>, ohne Versand, Zoll und Pedale.
            </p>
            <BuildTable build={build} caption={`Teileliste mit ${frame.name}`} />
            <PriceNote />
          </>
        )}

        {video && (
          <>
            <h2>Im Video</h2>
            <VideoCard video={video} source="rahmen" />
          </>
        )}

        {photos.length > 0 && (
          <>
            <h2>Echte Fotos</h2>
            <div className={styles.photos}>
              {photos.map((src, i) => (
                <img key={src} src={src} alt={`${frame.name}, Foto ${i + 1}`} loading="lazy" />
              ))}
            </div>
          </>
        )}

        <ConfiguratorCta text={`Wähl Schaltung und Laufräder zum ${frame.name} und sieh Preis und Gewicht sofort.`} />

        <nav className={ratgeber.related} aria-label="Weitere Rahmen">
          <h2>Weitere Rahmen und Anleitungen</h2>
          <ul>
            {others.map((r) => (
              <li key={r.path}>
                <Link to={r.path}>{r.name}</Link>
              </li>
            ))}
            <li>
              <Link to={PAGES.groesse.path}>Rahmengröße berechnen</Link>
            </li>
            <li>
              <Link to="/tutorial/fahrrad-aufbauen">Aufbau-Anleitung</Link>
            </li>
          </ul>
        </nav>
      </article>
    </div>
  )
}
