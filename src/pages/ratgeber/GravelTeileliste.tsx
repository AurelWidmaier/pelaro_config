import { Link } from 'react-router-dom'
import { allBuilds } from '../../config/builds'
import { getDefaultVariants, getSelectedVariantOptions, suggestFrames, suggestGroupsets, suggestWheels } from '../../config/parts'
import { getGravelTire } from '../../config/standardParts'
import { PAGES, RATGEBER } from '../../seo/pages'
import { formatPrice, formatWeight } from '../../utils/format'
import { ArticleLayout, BuildTable, ConfiguratorCta, PriceNote, Todo, spec, useLiveCatalog } from './RatgeberParts'
import styles from './Ratgeber.module.css'

/** Größte empfohlene Reifenbreite der vorausgewählten Felge. */
function maxTire(wheels: Parameters<typeof getDefaultVariants>[0]): number | undefined {
  const option = getSelectedVariantOptions(wheels, getDefaultVariants(wheels, 'gravel')).find(
    ({ group }) => group.id === 'rimDepth',
  )?.option
  return option?.maxTireWidth
}

/** Ratgeber: Gravelbike-Teileliste für Einsteiger – Teile und Preise aus dem Katalog. */
export function GravelTeileliste() {
  useLiveCatalog()
  const frames = suggestFrames('gravel', 0).options
  const groupsets = suggestGroupsets('gravel', 0).options
  const wheelsets = suggestWheels('gravel', 0).options
  const cheapest = allBuilds('gravel')[0]
  const tire = getGravelTire()
  const tireWidths = (tire.variants[0]?.options ?? []).map((o) => o.label).join(' oder ')
  const oneBy = groupsets.filter((g) => g.kind === 'mechanisch-1x')
  const twoBy = groupsets.filter((g) => g.kind === 'mechanisch-2x')

  return (
    <ArticleLayout
      id="gravelTeileliste"
      eyebrow="Teileliste"
      heading="Gravelbike selbst aufbauen: die Teileliste für Einsteiger"
      lead={
        <>
          Rahmen, Schaltung, Laufräder – und dann? Hier steht jedes Teil, das du für ein fahrfertiges Gravelbike brauchst,
          mit den passenden Produkten aus unserem Katalog und dem, worauf du beim Kauf achten musst.
        </>
      }
    >
      <h2>Die komplette Teileliste</h2>
      <p>Für ein Gravelbike brauchst du diese Teile – in dieser Reihenfolge wählst du sie auch im Konfigurator:</p>
      <ol>
        <li>
          <strong>Rahmenset</strong> – Rahmen und Gabel, oft mit Sattelstütze und Cockpit (Lenker und Vorbau).
        </li>
        <li>
          <strong>Schaltgruppe</strong> – Schalt-/Bremshebel, Schaltwerk, Kurbel, Kassette, Kette und Bremsen; je nach Set
          auch Innenlager und Bremsscheiben.
        </li>
        <li>
          <strong>Laufräder</strong> – Vorder- und Hinterrad mit Naben, passend zu Achsen und Bremsscheiben-Aufnahme.
        </li>
        <li>
          <strong>Reifen und Schläuche</strong> – bei Gravel meist zwischen 40 und 50 mm breit.
        </li>
        <li>
          <strong>Sattel und Lenkerband</strong>.
        </li>
        <li>
          <strong>Kleinteile</strong> – Bremsscheiben und Innenlager, falls nicht im Set, außerdem Pedale.
        </li>
      </ol>

      {cheapest && (
        <>
          <h2>Beispiel: das günstigste Gravelbike aus unserem Katalog</h2>
          <BuildTable build={cheapest} caption="Teileliste des günstigsten Gravelbikes" />
          <PriceNote />
        </>
      )}

      <h2>Rahmenset</h2>
      {frames.map((frame) => (
        <p key={frame.id}>
          <strong>{frame.name}</strong> ({formatPrice(frame.price)}): {frame.description}
          {spec(frame, 'Reifenfreiheit') && <> Reifenfreiheit: {spec(frame, 'Reifenfreiheit')}.</>}
          {spec(frame, 'Achsen VR/HR') && <> Achsen: {spec(frame, 'Achsen VR/HR')}.</>}
          {spec(frame, 'Tretlager') && <> Tretlager: {spec(frame, 'Tretlager')}.</>}
        </p>
      ))}
      <p>
        Achte beim Rahmen vor allem auf drei Angaben: die <strong>Reifenfreiheit</strong> (wie breit dürfen die Reifen sein),
        die <strong>Achsen</strong> (sie müssen zu den Laufrädern passen) und das <strong>Tretlager</strong> (es bestimmt das
        Innenlager).
      </p>
      <Todo>Weitere Gravel-Rahmen sind im Katalog noch Platzhalter – sobald echte Produkte da sind, erscheinen sie hier automatisch.</Todo>

      <h2>Schaltgruppe: 1-fach oder 2-fach?</h2>
      <p>
        Bei Gravelbikes sind beide Varianten verbreitet. <strong>1-fach</strong> (ein Kettenblatt vorne) ist einfacher –
        kein Umwerfer, weniger einzustellen. <strong>2-fach</strong> hat feinere Gangsprünge und eignet sich, wenn du viel auf
        Asphalt unterwegs bist.
      </p>
      <ul>
        {[...oneBy, ...twoBy].map((g) => (
          <li key={g.id}>
            <strong>{g.name}</strong> ({formatPrice(g.price)}): {spec(g, 'Typ') ?? g.description}. Im Set:{' '}
            {spec(g, 'Lieferumfang') ?? '–'}.
          </li>
        ))}
      </ul>
      <p>
        Mehr zu den Unterschieden steht im Ratgeber <Link to={RATGEBER.schaltgruppen.path}>Günstige Schaltgruppen</Link> –
        die dort vorgestellten Gruppen passen auch ans Gravelbike.
      </p>
      <Todo>Eigene Empfehlung ergänzen: Für welche Fahrer passt 1-fach, für welche 2-fach?</Todo>

      <h2>Laufräder</h2>
      <ul>
        {wheelsets.map((w) => {
          const max = maxTire(w)
          return (
            <li key={w.id}>
              <strong>{w.name}</strong> ({formatPrice(w.price)}
              {w.weight ? `, ${formatWeight(w.weight)}` : ''}): {w.description}
              {max && <> Empfohlene Reifen bis {max} mm.</>}
            </li>
          )
        })}
      </ul>
      <p>
        Wichtig: Die Felge gibt vor, wie breit deine Reifen sein dürfen. Wählst du im Konfigurator einen Reifen, der breiter
        ist als empfohlen, bekommst du einen Hinweis.
      </p>

      <h2>Reifen, Schläuche und Kleinteile</h2>
      <p>
        Im Konfigurator ist der <strong>{tire.name.startsWith(tire.brand) ? tire.name : `${tire.brand} ${tire.name}`}</strong> in {tireWidths} vorgesehen,
        dazu TPU-Schläuche. Sattel und Lenkerband sind bei jedem Bike automatisch dabei. Bremsscheiben und Innenlager kommen
        nur dazu, wenn sie nicht schon im Set der Schaltgruppe sind – die Teileliste rechnet das für dich aus.
      </p>
      <Todo>Hinweis zu Tubeless ergänzen (lohnt sich der Umbau für Einsteiger, was braucht man dafür?).</Todo>

      <h2>Checkliste vor der Bestellung</h2>
      <ul>
        <li>Rahmengröße passt zu Körpergröße und Schrittlänge (der Konfigurator schlägt eine Größe vor).</li>
        <li>Achsen von Rahmen und Laufrädern sind gleich (zum Beispiel 12 × 100 / 12 × 142 mm Steckachse).</li>
        <li>Reifenbreite passt zu Rahmen und Felge.</li>
        <li>Innenlager passt zum Tretlager des Rahmens.</li>
        <li>Bremsscheiben-Aufnahme der Naben (Center Lock oder 6-Loch) passt zu den Scheiben.</li>
        <li>Werkzeug für den Aufbau ist da – die passende Liste zeigt der Konfigurator am Ende.</li>
      </ul>
      <p>
        Wie du alles zusammenbaust, zeigen unsere <Link to={PAGES.tutorial.path}>Tutorials</Link> Schritt für Schritt.
      </p>

      <ConfiguratorCta text="Wähl Rahmen, Schaltung und Laufräder – die vollständige Teileliste mit Preisen entsteht automatisch." />
      <p className={styles.tableNote}>
        Links im Konfigurator und Shop sind teilweise Affiliate-Links: Kaufst du darüber ein, bekommen wir eine kleine
        Provision – für dich ändert sich der Preis nicht.
      </p>
    </ArticleLayout>
  )
}
