import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MeasureFields } from '../../components/MeasureFields'
import { Seo } from '../../components/Seo'
import { commonSizeTable, recommendFrameSize, type RiderMeasures } from '../../config/frameSize'
import { BIKE_TYPES, getFrameById } from '../../config/parts'
import { PAGES, RAHMEN } from '../../seo/pages'
import { breadcrumbLd, organizationLd, siteUrl } from '../../seo/url'
import { ConfiguratorCta, useLiveCatalog } from '../ratgeber/RatgeberParts'
import ratgeber from '../ratgeber/Ratgeber.module.css'
import styles from './Rahmen.module.css'

function SizeTable({ kind, label }: { kind: 'cm' | 'letter'; label: string }) {
  return (
    <div className={ratgeber.tableWrap}>
      <table className={ratgeber.table} aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Körpergröße</th>
            <th scope="col">Rahmengröße</th>
          </tr>
        </thead>
        <tbody>
          {commonSizeTable(kind).map((r) => (
            <tr key={r.label}>
              <td>
                ca. {r.min}–{r.max} cm
              </td>
              <td>
                <strong>{r.label}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Rahmengröße berechnen – der Größenrechner als eigene Seite, für alle Rahmen gleichzeitig. */
export function Rahmengroesse() {
  useLiveCatalog()
  const [rider, setRider] = useState<RiderMeasures>({})
  const meta = PAGES.groesse
  const results = RAHMEN.flatMap((page) => {
    const frame = getFrameById(page.frameId)
    const advice = recommendFrameSize(frame, rider)
    return frame && advice ? [{ page, frame, advice }] : []
  })

  return (
    <div className={`container ${ratgeber.page}`}>
      <Seo
        meta={meta}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Rahmengröße berechnen',
            description: meta.description,
            url: siteUrl(meta.path),
            inLanguage: 'de-DE',
            publisher: organizationLd(),
          },
          breadcrumbLd([
            { name: 'Startseite', path: '/' },
            { name: 'Rahmengröße berechnen', path: meta.path },
          ]),
        ]}
      />
      <article className={ratgeber.article}>
        <header>
          <span className="eyebrow">Größenrechner</span>
          <h1 className={ratgeber.title}>Rahmengröße berechnen für Rennrad, Gravel und MTB</h1>
          <p className={ratgeber.lead}>
            Gib deine Körpergröße ein und sieh sofort, welche Größe bei welchem Rahmen passt. Mit der Schrittlänge wird es
            genauer.
          </p>
        </header>

        <section className={styles.calculator} aria-label="Größenrechner">
          <MeasureFields rider={rider} onRiderChange={setRider} />
          <div aria-live="polite">
            {results.length === 0 ? (
              <p>Deine passenden Größen erscheinen hier, sobald du deine Körpergröße eingibst.</p>
            ) : (
              BIKE_TYPES.map((type) => {
                const list = results.filter((r) => r.frame.bikeType === type.id)
                if (list.length === 0) return null
                return (
                  <div key={type.id} className={styles.resultGroup}>
                    <h3>{type.name}</h3>
                    <ul>
                      {list.map(({ page, frame, advice }) => (
                        <li key={frame.id}>
                          <Link to={page.path}>{frame.name}</Link>
                          <span>
                            <strong>{advice.sizeLabel}</strong>
                            {advice.alternative && ` oder ${advice.alternative.label}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })
            )}
          </div>
          <p className={ratgeber.tableNote}>
            Richtwert ohne Gewähr. Bei Unsicherheit lohnt sich eine Probefahrt oder ein Bikefitting.
          </p>
        </section>

        <h2>Rahmengröße Rennrad: Tabelle nach Körpergröße</h2>
        <p>
          Viele Rennrad- und Gravelrahmen werden in Zentimetern angegeben. Diese Werte sind ein guter Startpunkt, ersetzen
          aber nicht die Tabelle des Herstellers.
        </p>
        <SizeTable kind="cm" label="Rennrad-Rahmengröße nach Körpergröße" />

        <h2>Rahmengröße in S, M, L: Tabelle nach Körpergröße</h2>
        <p>
          Mountainbikes und viele neuere Rahmen gibt es in Buchstabengrößen. Ein M ist aber nicht bei jedem Hersteller gleich
          groß, deshalb rechnet der Größenrechner oben für jeden Rahmen einzeln.
        </p>
        <SizeTable kind="letter" label="Rahmengröße in Buchstaben nach Körpergröße" />

        <h2>Rahmengröße aus der Schrittlänge berechnen</h2>
        <p>
          Für klassische Rennräder gibt es eine bekannte Faustformel:{' '}
          <strong>Schrittlänge in cm × 0,665 = Rahmenhöhe in cm</strong>. Bei 84 cm Schrittlänge sind das rund 56 cm. Die
          Formel kennt nur deine Beine, nicht deinen Oberkörper. Bei modernen Rahmen mit abfallendem Oberrohr passt sie
          deshalb oft nicht genau.
        </p>

        <h2>Warum Stack und Reach wichtiger sind als die Zahl am Rahmen</h2>
        <p>
          <strong>Stack</strong> ist die Höhe vom Tretlager bis zur Oberkante des Steuerrohrs, <strong>Reach</strong> der
          waagerechte Abstand dazwischen. Zusammen bestimmen sie, wie hoch und wie gestreckt du sitzt. Passt dir dein
          jetziges Rad gut, vergleich dessen Stack und Reach mit dem neuen Rahmen. Die Werte stehen auf unseren{' '}
          <Link to={PAGES.rahmen.path}>Rahmenseiten</Link>.
        </p>

        <h2>Zwischen zwei Größen?</h2>
        <ul>
          <li>
            <strong>Kleiner</strong> ist handlicher und sportlicher. Mit Spacern und einem längeren Vorbau lässt sich der
            Rahmen leichter anpassen.
          </li>
          <li>
            <strong>Größer</strong> hat eine höhere Front, streckt dich aber mehr. Das passt eher zu einem langen Oberkörper.
          </li>
        </ul>

        <ConfiguratorCta text="Im Konfigurator übernimmst du deine Größe direkt für deinen Wunschrahmen." />
      </article>
    </div>
  )
}
