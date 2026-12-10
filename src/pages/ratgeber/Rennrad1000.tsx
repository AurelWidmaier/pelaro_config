import { Link } from 'react-router-dom'
import { allBuilds } from '../../config/builds'
import { hasBottomBracketInSet } from '../../config/parts'
import { PAGES, RATGEBER } from '../../seo/pages'
import { formatPrice, formatWeight } from '../../utils/format'
import { ArticleLayout, BuildTable, ConfiguratorCta, PriceNote, Todo, spec, useLiveCatalog } from './RatgeberParts'
import styles from './Ratgeber.module.css'

const LIMIT = 1000

/** Artikel für „Hast du … schon“ je Standardteil. */
const ARTICLE: Record<string, string> = { Sattel: 'einen passenden', Lenkerband: 'ein passendes', Innenlager: 'ein passendes' }

/** Ratgeber: Rennrad selber bauen bis 1.000 Euro – alle Zahlen aus dem Katalog. */
export function Rennrad1000() {
  useLiveCatalog()
  const builds = allBuilds('rennrad')
  const cheapest = builds[0]
  const underLimit = builds.filter((b) => b.total <= LIMIT)

  if (!cheapest) {
    return (
      <ArticleLayout id="rennrad1000" eyebrow="Budget" heading="Rennrad selber bauen bis 1.000 Euro" lead="Die Teiledaten werden geladen …">
        <ConfiguratorCta text="Im Konfigurator siehst du sofort, was dein Bike kostet." />
      </ArticleLayout>
    )
  }

  const diff = cheapest.total - LIMIT
  const nextBuilds = builds.slice(1, 4)
  const electronic = builds.find((b) => b.groupset.kind === 'elektronisch' && b.frame.id === cheapest.frame.id && b.wheels.id === cheapest.wheels.id)
  const carbonWheels = builds.find((b) => b.wheels.material === 'carbon' && b.frame.id === cheapest.frame.id && b.groupset.id === cheapest.groupset.id)
  const bbInSet = hasBottomBracketInSet(cheapest.groupset, cheapest.frame)
  // Ein Standardteil, das viele schon haben und das allein die Differenz ausgleicht
  const spareable = [...cheapest.standardParts].sort((a, b) => a.price - b.price).find((p) => p.price >= diff)

  return (
    <ArticleLayout
      id="rennrad1000"
      eyebrow="Budget"
      heading="Rennrad selber bauen bis 1.000 Euro: Was geht wirklich?"
      lead={
        <>
          Ein Rennrad mit Carbonrahmen für rund 1.000 Euro – geht das, wenn du es selbst aufbaust? Wir rechnen es mit den Teilen aus unserem Konfigurator durch, inklusive Sattel, Reifen und Schläuchen.
        </>
      }
    >
      <h2>Die kurze Antwort</h2>
      <p>
        Das günstigste komplette Rennrad, das sich aus unserem aktuellen Teilekatalog zusammenstellen lässt, kostet{' '}
        <strong>{formatPrice(cheapest.total)}</strong>
        {diff <= 0 ? (
          <> – und liegt damit {formatPrice(-diff)} unter der 1.000-Euro-Grenze.</>
        ) : (
          <>
            {' '}
            – also {formatPrice(diff)} über 1.000 Euro.
            {spareable && (
              <>
                {' '}
                Hast du {ARTICLE[spareable.label] ?? 'passende'} {spareable.label} schon, kommst du darunter.
              </>
            )}
          </>
        )}{' '}
        Von {builds.length} möglichen Kombinationen aus echten Händlerprodukten{' '}
        {underLimit.length === 0
          ? 'liegt derzeit keine unter 1.000 Euro.'
          : underLimit.length === 1
            ? 'liegt derzeit eine unter 1.000 Euro.'
            : `liegen derzeit ${underLimit.length} unter 1.000 Euro.`}
      </p>

      <h2>Die günstigste Kombination im Detail</h2>
      <p>
        Rahmenset <strong>{cheapest.frame.name}</strong>, Schaltgruppe <strong>{cheapest.groupset.name}</strong> und
        Laufräder <strong>{cheapest.wheels.name}</strong> – dazu die Teile, die bei jedem Bike dabei sind:
      </p>
      <BuildTable build={cheapest} caption="Teileliste des günstigsten Rennrads" />
      <PriceNote />

      <h2>Was im Preis schon drin ist</h2>
      <ul>
        <li>
          <strong>Rahmenset:</strong> {spec(cheapest.frame, 'Lieferumfang') ?? cheapest.frame.description}. Material:{' '}
          {spec(cheapest.frame, 'Material') ?? 'Carbon'}.
        </li>
        <li>
          <strong>Schaltgruppe:</strong> {spec(cheapest.groupset, 'Lieferumfang') ?? cheapest.groupset.description}.
          {spec(cheapest.groupset, 'Bremsen') && <> Bremsen: {spec(cheapest.groupset, 'Bremsen')}.</>}
        </li>
        <li>
          <strong>Innenlager:</strong>{' '}
          {bbInSet
            ? `Das passende Lager für das Tretlager des Rahmens (${spec(cheapest.frame, 'Tretlager') ?? 'siehe Rahmen'}) liegt der Schaltgruppe bei.`
            : 'Ein passendes Innenlager ist in der Teileliste extra aufgeführt.'}
        </li>
        <li>
          <strong>Laufräder:</strong> {cheapest.wheels.description}
        </li>
      </ul>

      <h2>Was noch dazukommt</h2>
      <ul>
        <li>
          <strong>Pedale</strong> – sind in keiner Teileliste enthalten, weil viele schon welche haben oder ein bestimmtes
          System fahren.
        </li>
        <li>
          <strong>Werkzeug</strong> – für den Aufbau brauchst du unter anderem einen Drehmomentschlüssel und Werkzeug fürs
          Innenlager. Welche Werkzeuge zu deinem Bike passen, zeigt der Konfigurator am Ende als Liste; eine Übersicht findest
          du auch im <Link to="/shop?kategorie=werkzeug">Shop</Link>.
        </li>
        <li>
          <strong>Versand und Einfuhr</strong> – je nach Händler und Lager können Versandkosten anfallen.
        </li>
      </ul>
      <Todo>Versandkosten und mögliche Einfuhrabgaben (Zoll/EUSt.) bei Bestellungen aus Nicht-EU-Lagern konkret ergänzen.</Todo>

      <h2>Wo das Geld den Unterschied macht</h2>
      {electronic && (
        <p>
          <strong>Schaltung:</strong> Mit der elektronischen {electronic.groupset.name} statt der {cheapest.groupset.name}{' '}
          kostet dasselbe Bike {formatPrice(electronic.total)} – {formatPrice(electronic.total - cheapest.total)} mehr. Was die
          Gruppen unterscheidet, steht im Ratgeber{' '}
          <Link to={RATGEBER.schaltgruppen.path}>Günstige Schaltgruppen fürs Rennrad</Link>.
        </p>
      )}
      {carbonWheels && (
        <p>
          <strong>Laufräder:</strong> Carbon-Laufräder ({carbonWheels.wheels.name}) statt Alu bringen das Bike auf{' '}
          {formatPrice(carbonWheels.total)} ({formatPrice(carbonWheels.total - cheapest.total)} mehr). Das Gesamtgewicht ändert
          sich laut Händlerangaben von ca. {formatWeight(cheapest.weight)} auf ca. {formatWeight(carbonWheels.weight)}.
        </p>
      )}
      {nextBuilds.length > 0 && (
        <>
          <h3>Die nächstgünstigen Kombinationen</h3>
          <ul>
            {nextBuilds.map((b) => (
              <li key={`${b.frame.id}-${b.groupset.id}-${b.wheels.id}`}>
                {b.frame.name} + {b.groupset.name} + {b.wheels.name}: <strong>{formatPrice(b.total)}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
      <Todo>Eigene Einschätzung ergänzen: Für wen lohnt sich der Aufpreis, wo würdest du sparen und wo nicht?</Todo>

      <h2>So gehst du vor</h2>
      <ol>
        <li>
          <strong>Rahmengröße bestimmen:</strong> Der Konfigurator schlägt dir anhand von Körpergröße und Schrittlänge eine
          Größe vor.
        </li>
        <li>
          <strong>Teile zusammenstellen:</strong> Im <Link to={PAGES.configurator.path}>Konfigurator</Link> Budget setzen,
          Rahmen, Schaltung und Laufräder wählen – Teile, die nicht zusammenpassen, werden passend vorbelegt (zum Beispiel das
          Innenlager zum Rahmen).
        </li>
        <li>
          <strong>Bestellen:</strong> Die Teileliste zeigt bei jedem Teil, welche Variante du beim Händler auswählen musst.
        </li>
        <li>
          <strong>Aufbauen:</strong> Schritt für Schritt mit unseren <Link to={PAGES.tutorial.path}>Tutorials</Link> – vom
          Innenlager bis zur eingestellten Schaltung.
        </li>
      </ol>
      <Todo>Erfahrungswert ergänzen: Wie lange dauert der Aufbau beim ersten Mal ungefähr?</Todo>

      <ConfiguratorCta text="Setz dein Budget und sieh sofort, welche Kombination hineinpasst – mit Teileliste als PDF." />
      <p className={styles.tableNote}>
        Links im Konfigurator und Shop sind teilweise Affiliate-Links: Kaufst du darüber ein, bekommen wir eine kleine
        Provision – für dich ändert sich der Preis nicht.
      </p>
    </ArticleLayout>
  )
}
