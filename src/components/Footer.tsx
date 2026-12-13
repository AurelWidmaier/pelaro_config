import { Link } from 'react-router-dom'
import { openConsentSettings, trackOutbound } from '../lib/analytics'
import { LEGAL } from '../config/legal'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

const SOCIAL = [
  {
    id: 'instagram',
    label: 'Pelaro auf Instagram',
    url: 'https://www.instagram.com/pelaro.bikes/',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"
        />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    label: 'Pelaro auf TikTok',
    url: 'https://www.tiktok.com/@pelaro.bikes',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.4-2.47V9.67a5.66 5.66 0 0 0-.8-.06 5.7 5.7 0 0 0-5.7 5.7 5.7 5.7 0 0 0 5.7 5.69 5.7 5.7 0 0 0 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.25-1.48z" />
      </svg>
    ),
  },
  {
    id: 'youtube',
    label: 'Pelaro auf YouTube',
    url: 'https://www.youtube.com/@aurel.widmaier',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12z" />
      </svg>
    ),
  },
]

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
          <Link to="/rahmen">Rahmen</Link>
          <Link to="/rahmengroesse-berechnen">Rahmengröße berechnen</Link>
          <Link to="/ratgeber">Ratgeber</Link>
          <Link to="/newsletter">Newsletter</Link>
          <Link to="/impressum">Impressum</Link>
          <Link to="/datenschutz">Datenschutz</Link>
          <button type="button" className={styles.linkButton} onClick={openConsentSettings}>
            Cookie-Einstellungen
          </button>
        </nav>
        <div className={styles.bottom}>
          <p className={styles.copy}>
            © {YEAR} {LEGAL.businessName}
          </p>
          <div className={styles.social}>
            {SOCIAL.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                onClick={() => trackOutbound(s.id, s.label, 'footer', s.url)}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
