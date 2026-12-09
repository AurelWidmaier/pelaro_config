import { Link } from 'react-router-dom'
import { Seo } from '../../components/Seo'
import { LEGAL } from '../../config/legal'
import { PAGES } from '../../seo/pages'
import styles from './Legal.module.css'

export function Impressum() {
  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.impressum} />
      <span className="eyebrow">Rechtliches</span>
      <h1 className={styles.title}>Impressum</h1>

      <h2>Angaben gemäß § 5 DDG</h2>
      <address className={styles.address}>
        {LEGAL.name}
        <br />
        {LEGAL.businessName}
        <br />
        {LEGAL.street}
        <br />
        {LEGAL.city}
        <br />
        {LEGAL.country}
      </address>

      <h2>Kontakt</h2>
      <p>
        E-Mail: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
        {LEGAL.phone && (
          <>
            <br />
            Telefon: {LEGAL.phone}
          </>
        )}
      </p>

      <h2>Umsatzsteuer</h2>
      <p>
        Kleinunternehmer im Sinne von § 19 UStG. Es wird keine Umsatzsteuer berechnet und ausgewiesen, daher ist keine
        Umsatzsteuer-Identifikationsnummer angegeben.
      </p>

      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>
        {LEGAL.name}, Anschrift wie oben.
      </p>

      <h2>Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>

      <h2>Affiliate-Links</h2>
      <p>
        Pelaro verkauft keine Waren. Links zu Händlern (z. B. AliExpress) sind teilweise Affiliate-Links: Kaufst du über
        einen solchen Link ein, erhalten wir vom Händler eine Provision. Für dich ändert sich der Preis dadurch nicht.
        Kaufverträge kommen ausschließlich mit dem jeweiligen Händler zustande. Preise, Verfügbarkeit und technische
        Angaben übernehmen wir sorgfältig von den Händlern, können aber nicht garantieren, dass sie aktuell und
        vollständig sind.
      </p>

      <h2>Haftung für Inhalte und Anleitungen</h2>
      <p>
        Die Inhalte dieser Seite werden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und
        Aktualität können wir jedoch keine Gewähr übernehmen. Die Anleitungen zum Aufbau und zur Wartung von Fahrrädern
        ersetzen keine Fachwerkstatt: Arbeiten an sicherheitsrelevanten Teilen wie Bremsen, Lenker, Vorbau,
        Sattelstütze und Laufrädern erfolgen auf eigene Verantwortung. Beachte immer die Anleitungen und
        Drehmomentangaben der Hersteller und lass dein Rad im Zweifel von einer Fachwerkstatt prüfen.
      </p>
      <p>
        Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.
        Wir sind jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen. Sobald
        uns eine Rechtsverletzung bekannt wird, entfernen wir den betreffenden Inhalt umgehend.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Diese Seite enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Für diese
        Inhalte ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Zum Zeitpunkt der Verlinkung waren
        keine Rechtsverstöße erkennbar. Werden uns Rechtsverletzungen bekannt, entfernen wir den Link umgehend.
      </p>

      <h2>Urheberrecht</h2>
      <p>
        Texte, Grafiken und Bike-Darstellungen auf dieser Seite unterliegen dem deutschen Urheberrecht. Produktnamen und
        Marken gehören den jeweiligen Herstellern. Solltest du auf eine Urheberrechtsverletzung aufmerksam werden, bitten
        wir um einen Hinweis – wir entfernen den Inhalt dann umgehend.
      </p>

      <p className={styles.updated}>
        Informationen zum Umgang mit deinen Daten findest du in der <Link to="/datenschutz">Datenschutzerklärung</Link>.
      </p>
    </div>
  )
}
