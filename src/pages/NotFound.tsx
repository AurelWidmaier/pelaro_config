import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { PAGES } from '../seo/pages'
import styles from './legal/Legal.module.css'

/** Echte 404-Seite: Netlify liefert dist/404.html mit Status 404 aus. */
export function NotFound() {
  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.notFound} noindex />
      <span className="eyebrow">Fehler 404</span>
      <h1 className={styles.title}>Diese Seite gibt es nicht</h1>
      <p>Vielleicht hat sich die Adresse geändert oder der Link war fehlerhaft. Hier geht es weiter:</p>
      <ul>
        <li>
          <Link to="/">Startseite</Link>
        </li>
        <li>
          <Link to={PAGES.configurator.path}>Bike-Konfigurator</Link>
        </li>
        <li>
          <Link to={PAGES.tutorial.path}>Tutorials zum Aufbau</Link>
        </li>
        <li>
          <Link to={PAGES.ratgeber.path}>Ratgeber</Link>
        </li>
        <li>
          <Link to={PAGES.shop.path}>Shop</Link>
        </li>
      </ul>
    </div>
  )
}
