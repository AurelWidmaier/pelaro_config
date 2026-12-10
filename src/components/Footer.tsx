import { Link } from 'react-router-dom'
import { openConsentSettings } from '../lib/analytics'
import { LEGAL } from '../config/legal'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

/** Footer auf jeder Seite: Pflichtlinks Impressum, Datenschutz, Cookie-Einstellungen. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.note}>
          Links zu Händlern sind teilweise Affiliate-Links: Kaufst du darüber ein, erhalten wir eine kleine Provision – für
          dich ändert sich der Preis nicht. Alle Preise ohne Gewähr.
        </p>
        <nav className={styles.links} aria-label="Rechtliches">
          <Link to="/ratgeber">Ratgeber</Link>
          <Link to="/newsletter">Newsletter</Link>
          <Link to="/impressum">Impressum</Link>
          <Link to="/datenschutz">Datenschutz</Link>
          <button type="button" className={styles.linkButton} onClick={openConsentSettings}>
            Cookie-Einstellungen
          </button>
        </nav>
        <p className={styles.copy}>
          © {YEAR} {LEGAL.businessName}
        </p>
      </div>
    </footer>
  )
}
