import { Link } from 'react-router-dom'
import { LAMEDA_PROMO, VELOBUILD_PROMO } from '../config/shop'
import { BetaNotice } from './BetaNotice'
import styles from './DealsNotice.module.css'

/**
 * Kleiner, wegklickbarer Hinweis auf die Partner-Rabatte. Je Seite ein eigener
 * Schlüssel, damit Wegklicken im Shop ihn nicht auch im Konfigurator ausblendet.
 */
export function DealsNotice({ place }: { place: 'shop' | 'konfigurator' | 'anleitung' }) {
  return (
    <BetaNotice storageKey={`pelaro-deals-${place}-dismissed`} badge="Partner-Rabatte" label="Hinweis auf Partner-Rabatte">
      <strong>Exklusiv für die Pelaro-Community:</strong>{' '}
      <Link to="/shop?kategorie=bekleidung" className={styles.deal}>
        {LAMEDA_PROMO.percent} % bei {LAMEDA_PROMO.brand}
      </Link>{' '}
      mit <code className={styles.code}>{LAMEDA_PROMO.code}</code> und{' '}
      <Link to="/shop?kategorie=teile#rahmen" className={styles.deal}>
        {VELOBUILD_PROMO.usd} USD auf {VELOBUILD_PROMO.brand}-Rahmen
      </Link>{' '}
      mit <code className={styles.code}>{VELOBUILD_PROMO.code}</code>. Entdecke unsere Partner-Rabatte im Shop.
    </BetaNotice>
  )
}
