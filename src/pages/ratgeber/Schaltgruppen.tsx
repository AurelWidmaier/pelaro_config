import { Link } from 'react-router-dom'
import { suggestGroupsets, type CatalogGroupset } from '../../config/parts'
import { PAGES, RATGEBER } from '../../seo/pages'
import { formatPrice, formatWeight } from '../../utils/format'
import { ArticleLayout, ConfiguratorCta, Todo, spec, useLiveCatalog } from './RatgeberParts'
import styles from './Ratgeber.module.css'

const KIND_LABEL: Record<CatalogGroupset['kind'], string> = {
  'mechanisch-2x': 'Mechanisch, 2-fach',
  'mechanisch-1x': 'Mechanisch, 1-fach',
  elektronisch: 'Elektronisch',
}

/** Ratgeber: günstige Schaltgruppen fürs Rennrad – Vergleich aus den Katalogdaten. */
export function Schaltgruppen() {
  useLiveCatalog()
  const groupsets = suggestGroupsets('rennrad', 0).options
  const mechanical = groupsets.filter((g) => g.kind !== 'elektronisch')
  const electronic = groupsets.filter((g) => g.kind === 'elektronisch')
  const cheapestMech = mechanical[0]
  const cheapestElec = electronic[0]

  return (
    <ArticleLayout
      id="schaltgruppen"
      eyebrow="Schaltgruppen"
      heading="Günstige Schaltgruppen fürs Rennrad im Überblick"
      lead={
        <>
          Die Schaltgruppe ist nach dem Rahmen meist das teuerste Teil am Rennrad. Hier vergleichen wir die günstigen
          Gruppen aus unserem Katalog: was im Set steckt, was sie wiegen und was sie kosten.
        </>
      }
    >
      <h2>Die Gruppen im Vergleich</h2>
      <div className={styles.tableWrap}>
        <table className={styles.table} aria-label="Vergleich günstiger Rennrad-Schaltgruppen">
          <thead>
            <tr>
              <th scope="col">Gruppe</th>
              <th scope="col">Art</th>
              <th scope="col">Im Set</th>
              <th scope="col" className={styles.num}>
                Gewicht
              </th>
              <th scope="col" className={styles.num}>
                Preis
              </th>
            </tr>
          </thead>
          <tbody>
            {groupsets.map((g) => (
              <tr key={g.id}>
                <td>
                  <strong>{g.name}</strong>
                </td>
                <td>{spec(g, 'Typ') ?? KIND_LABEL[g.kind]}</td>
                <td>{spec(g, 'Lieferumfang') ?? '–'}</td>
                <td className={styles.num}>{g.weight ? `ca. ${formatWeight(g.weight)}` : 'k. A.'}</td>
                <td className={styles.num}>ab {formatPrice(g.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.tableNote}>
        Preise und Gewichte laut Händler, ohne Gewähr. Der Preis hängt von der gewählten Variante ab (Kurbellänge, Kassette,
        Innenlager) – im <Link to={PAGES.configurator.path}>Konfigurator</Link> siehst du den genauen Preis.
      </p>

      <h2>Mechanisch oder elektronisch?</h2>
      <p>
        <strong>Mechanisch</strong> heißt: Die Hebel ziehen über Schaltzüge am Schaltwerk und Umwerfer. Das ist günstiger und
        lässt sich mit einfachem Werkzeug einstellen. <strong>Elektronisch</strong> schaltet per Knopfdruck über einen Motor
        im Schaltwerk; es gibt keine Schaltzüge, dafür einen Akku, der geladen werden muss.
      </p>
      {cheapestMech && cheapestElec && (
        <p>
          In unserem Katalog kostet die günstigste elektronische Gruppe ({cheapestElec.name}, ab{' '}
          {formatPrice(cheapestElec.price)}) {formatPrice(cheapestElec.price - cheapestMech.price)} mehr als die günstigste
          mechanische ({cheapestMech.name}, ab {formatPrice(cheapestMech.price)}).
        </p>
      )}
      <Todo>Eigene Fahreindrücke ergänzen: Wie unterscheiden sich die Gruppen beim Schalten und Bremsen?</Todo>

      <h2>2 × 11 oder 2 × 12?</h2>
      <p>
        Die Zahl hinter dem „×“ ist die Zahl der Ritzel hinten. Mit 12 Ritzeln sind die Gangsprünge bei gleicher Bandbreite
        etwas feiner. Wichtig für die Laufräder: Kassette und Freilauf müssen zusammenpassen – der Konfigurator wählt den
        passenden Freilauf automatisch.
      </p>

      <h2>Die Gruppen im Einzelnen</h2>
      {groupsets.map((g) => (
        <section key={g.id}>
          <h3>{g.name}</h3>
          <p>{g.description}</p>
          <ul>
            {(g.specs ?? [])
              .filter((s) => s.label !== 'Typ' && s.label !== 'Lieferumfang')
              .map((s) => (
                <li key={s.label}>
                  <strong>{s.label}:</strong> {s.value}
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className={styles.tableNote}>Technische Angaben laut Händler.</p>
      <Todo>Vergleich mit Shimano 105 / SRAM Rival ergänzen (Preise und Gewichte nur mit Quelle).</Todo>

      <h2>Worauf du beim Kauf achten musst</h2>
      <ul>
        <li>
          <strong>Innenlager:</strong> Manche Sets enthalten ein Innenlager passend zum Rahmen (BSA, BB86/92, PF30, BB30), andere
          nur eine Bauart. Fehlt das passende, nimmt der Konfigurator ein separates Lager in die Teileliste auf.
        </li>
        <li>
          <strong>Bremsen:</strong> Die Bremssättel müssen zur Aufnahme an Rahmen und Gabel passen – bei aktuellen
          Rennradrahmen mit Scheibenbremse ist das meist Flat Mount. Die Angabe findest du beim Rahmen unter „Bremsen“.
        </li>
        <li>
          <strong>Kurbellänge und Übersetzung:</strong> wählst du beim Händler als Variante; die Teileliste zeigt dir, welche.
        </li>
      </ul>
      <p>
        Was ein komplettes Rennrad mit diesen Gruppen kostet, rechnen wir im Ratgeber{' '}
        <Link to={RATGEBER.rennrad1000.path}>Rennrad selber bauen bis 1.000 Euro</Link> durch.
      </p>

      <ConfiguratorCta text="Vergleich die Gruppen direkt an deinem Bike – mit Gesamtpreis und Gewicht." />
      <p className={styles.tableNote}>
        Links im Konfigurator und Shop sind teilweise Affiliate-Links: Kaufst du darüber ein, bekommen wir eine kleine
        Provision – für dich ändert sich der Preis nicht.
      </p>
    </ArticleLayout>
  )
}
