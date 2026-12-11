import { ASSET_BASE } from './assets'

/**
 * Shop-Sortiment außer Werkzeug (das steht in tools.ts, weil die Werkzeugliste
 * im Konfigurator es braucht). Übernommen von beacons.ai/pelaro, ohne die
 * Kategorie „BIKES“. Immer den Affiliate-Link eintragen (s.click.aliexpress.com,
 * collabs.shop …), nie die Ziel-URL beim Händler.
 *
 * Bilder liegen in cdn/shop/<id>.webp (WebP, max. 800 px).
 *
 * Preise: Stand 10.12.2026, beim Händler abgelesen (Standard-Version bzw.
 * die unter `variant` genannte), ohne Versand. Regelmäßig prüfen.
 *
 * Sortierlogik:
 * - Kategorien folgen dem Weg zum eigenen Bike: Teile aussuchen → aufbauen
 *   (Werkzeug) → messen und trainieren → ausfahren → was man selbst trägt.
 * - Teile in Aufbau-Reihenfolge wie im Konfigurator: Rahmen → Schaltung →
 *   Laufräder → Cockpit und Sattel.
 * - Innerhalb eines Abschnitts nach Bike-Typ (Rennrad → Gravel → Zeitfahren),
 *   dann vom Einstieg zum Upgrade bzw. vom Kleinen zum Großen.
 * - Bekleidung nach Temperatur: vom Sommertrikot bis zur Winterjacke.
 */

export type ShopCategoryId = 'teile' | 'werkzeug' | 'elektronik' | 'unterwegs' | 'bekleidung'

export interface ShopProduct {
  id: string
  name: string
  /** Wofür man es braucht – kurz und einsteigerfreundlich. */
  description: string
  url: string
  /** Welche Version beim Händler auswählen */
  variant?: string
  /** Preis beim Händler, ohne Versand */
  price?: number
  /** Zusätzliche Suchbegriffe, die nicht im Text stehen */
  tags?: string
  /**
   * Hervorhebung auf der Karte. Nur ehrliche Aussagen: „top“ = steht bei
   * Beacons unter TOP RECOMMENDATIONS bzw. als „best …“, „preis“ = günstigste
   * sinnvolle Wahl im Abschnitt, „konfigurator“ = im Konfigurator wählbar.
   */
  badge?: ProductBadge
}

export type ProductBadge = 'top' | 'preis' | 'konfigurator'

export const BADGE_LABEL: Record<ProductBadge, string> = {
  top: 'Top-Empfehlung',
  preis: 'Preis-Tipp',
  konfigurator: 'Im Konfigurator',
}

export interface ShopSection {
  id: string
  title: string
  intro?: string
  products: ShopProduct[]
}

export interface ShopCategory {
  id: ShopCategoryId
  label: string
  intro: string
  /** Leer bei „Werkzeug“ – die Abschnitte kommen dort aus tools.ts. */
  sections: ShopSection[]
  /** Rabatt-Banner über der Kategorie zeigen (Tab bekommt dann ein %-Zeichen) */
  promo?: 'lameda' | 'velobuild'
}

/** Rabattcode von Velobuild – Banner auf der Startseite, Hinweis bei Velobuild-Rahmen (Konfigurator und Shop). */
export const VELOBUILD_PROMO = {
  brand: 'Velobuild',
  code: 'Aurel30',
  /** Rabatt des Codes in US-Dollar (Festbetrag) */
  usd: 30,
  /** Derselbe Rabatt in Euro (Kurs 0,86 wie bei den Rahmenpreisen) */
  eur: 25.8,
  url: 'https://www.velobuild.com',
  /** Produktbilder aus cdn/shop/ für die Collage */
  images: ['rahmen-velobuild-gravel', 'rahmen-velobuild-r268', 'rahmen-velobuild-tt'],
}

/** Kurzer Hinweis an Velobuild-Rahmen */
export const VELOBUILD_PROMO_TEXT = `${VELOBUILD_PROMO.usd} USD Rabatt mit Code ${VELOBUILD_PROMO.code}`

/** Ist das ein Velobuild-Produkt? */
export const isVelobuild = (text: string) => /velobuild/i.test(text)

/** Preis mit Velobuild-Code (Festbetrag), auf Cent gerundet */
export const velobuildCodePrice = (price: number) => Math.round((price - VELOBUILD_PROMO.eur) * 100) / 100

export const shopImage = (product: ShopProduct) => `${ASSET_BASE}/shop/${product.id}.webp`

const ALI = 'https://s.click.aliexpress.com/e/'
const COLLABS = 'https://collabs.shop/'
/** Velobuild direkt – kein Affiliate-Link, zugeordnet wird über den Code (VELOBUILD_PROMO) */
const VELOBUILD = 'https://www.velobuild.com/products/'

/**
 * LAMEDA-Produkte ohne eigenen Collabs-Link: Produktseite mit der Partner-ID,
 * auf die auch lameda.cc/PELARO15 weiterleitet (dt_id).
 */
const lamedaProduct = (handle: string) => `https://www.lameda.cc/products/${handle}?dt_id=3644132`

export const SHOP_CATEGORIES: ShopCategory[] = [
  {
    id: 'werkzeug',
    label: 'Werkzeug',
    intro:
      'Alles für den Aufbau – Spezialwerkzeug zeigt dir dein Konfigurations-Ergebnis.',
    sections: [],
  },
  {
    id: 'teile',
    label: 'Teile',
    intro:
      'Rahmen, Schaltung, Laufräder, Cockpit.',
    promo: 'velobuild',
    sections: [
      {
        id: 'rahmen',
        title: 'Rahmen',
        products: [
          {
            id: 'rahmen-velobuild-r268',
            name: 'VB-R-268 Aero-Rahmen',
            description:
              'Carbon-Aero-Rahmen fürs Rennrad mit innenverlegten Leitungen. Im Konfigurator als Velobuild VB-R-268 wählbar.',
            url: `${VELOBUILD}velobuild-2024-vb-r-268-carbon-fiber-aero-road-frame-disc-integrated-cables`,
            badge: 'konfigurator',
            // 499 USD (Stand 11.12.2026, Kurs 0,86)
            price: 429.14,
            tags: 'Velobuild VB-R-268 Aero-Rennradrahmen',
          },
          {
            id: 'rahmen-velobuild-gravel',
            name: 'Aero-Gravelrahmen',
            description: 'Rahmen, Gabel, Lenker und Aero-Sattelstütze im Set – Basis für ein schnelles Race-Gravelbike.',
            url: `${VELOBUILD}2025-velobuild-carbon-fiber-racing-gravel-bike-frame`,
            // 479 USD (Stand 11.12.2026, Kurs 0,86)
            price: 411.94,
            tags: 'Velobuild Carbon-Aero-Gravelrahmen',
          },
          {
            id: 'rahmen-velobuild-tt',
            name: 'Zeitfahrrahmen',
            description: 'Rahmenset für Zeitfahren und Triathlon.',
            url: `${VELOBUILD}vb-tt-023-new-t47-carbon-fiber-time-trial-frame-set-disc-integrated-cables`,
            // 1.099 USD (Stand 11.12.2026, Kurs 0,86)
            price: 945.14,
            tags: 'Velobuild VB-TT-023 Carbon-Zeitfahrrahmen Triathlon',
          },
        ],
      },
      {
        id: 'schaltung',
        title: 'Schaltung & Antrieb',
        products: [
          {
            id: 'ltwoo-er7',
            name: 'LTWOO ER7 elektronisch',
            description:
              'Elektronisch schalten mit hydraulischen Scheibenbremsen zum kleinen Preis. Im Konfigurator für Rennrad und Gravel wählbar.',
            url: `${ALI}_c4bASwxt`,
            badge: 'konfigurator',
            price: 529.69,
            tags: 'LTWOO ER7 elektronische Gruppe 2x12',
          },
          {
            id: 'ltwoo-erx',
            name: 'LTWOO eRX Gen. 3',
            description: 'Elektronische Gruppe mit hydraulischen Scheibenbremsen und Carbon-Hebeln.',
            url: `${ALI}_c3LvnRmv`,
            price: 725.99,
            tags: 'LTWOO eRX 2x12 (3. Generation)',
          },
          {
            id: 'shimano-105-kurbel',
            name: 'Shimano 105 Kurbel',
            description: 'Zwei Kettenblätter, 12-fach, für Innenlager mit 24-mm-Achse (Hollowtech II).',
            url: `${ALI}_c2zM0V0X`,
            badge: 'konfigurator',
            price: 93.69,
            tags: 'Shimano 105 Kurbel FC-R7100 2x12',
          },
          {
            id: 'shimano-105-kassette',
            name: 'Shimano 105 Kassette',
            description: '12-fach-Kassette aus der 105-Gruppe.',
            url: `${ALI}_c3LRb6GT`,
            variant: '11-34T oder passend zu deiner Gruppe',
            price: 35.39,
            tags: 'Shimano 105 Kassette 12-fach',
          },
          {
            id: 'shimano-kette-m7100',
            name: 'Shimano Kette 12-fach',
            description: '126 Glieder – lang genug für Rennrad und Gravel, wird beim Aufbau auf Länge gekürzt.',
            url: `${ALI}_c41qLQxh`,
            badge: 'konfigurator',
            price: 28.39,
            tags: 'Shimano CN-M7100 Kette 12-fach',
          },
          {
            id: 'schaltroellchen-keramik',
            name: 'Oversized-Schaltröllchen',
            description: 'Tuning fürs Schaltwerk: Größere Röllchen mit Keramiklagern laufen leichter.',
            url: `${ALI}_c3G8yqiL`,
            variant: 'Modell deines Schaltwerks',
            price: 69.69,
            tags: 'Oversized-Schaltröllchen mit Keramiklagern',
          },
          {
            id: 'ltwoo-ax12-mtb',
            name: 'LTWOO AX12 MTB-Komplettset',
            description:
              '1x12 fürs Mountainbike mit Kurbel, Kassette, Kette und hydraulischen Bremsen samt Scheiben. Im Konfigurator fürs Hardtail wählbar.',
            url: `${ALI}_c39WJFDR`,
            badge: 'konfigurator',
            variant: 'Kassette, Kettenblatt, Tretlager und Kurbellänge passend zum Rahmen',
            price: 147.69,
            tags: 'LTWOO AX12 1x12 MTB Gruppe ZRACE Kurbel Bremsen Hardtail',
          },
          {
            id: 'shimano-deore-m5100',
            name: 'Shimano Deore M5100 1x11',
            description: 'Schalthebel, Schaltwerk, Kassette und Kette fürs MTB. Kurbel und Bremsen kommen separat dazu.',
            url: `${ALI}_c4sWH3eZ`,
            badge: 'konfigurator',
            variant: '„11-46T Black W“ (W = mit Kette)',
            price: 128.99,
            tags: 'Shimano Deore M5100 1x11 MTB Schaltung Hardtail',
          },
          {
            id: 'goldix-mtb-kurbel',
            name: 'GOLDIX MTB-Kurbel',
            description: 'Alu-Kurbel mit 24-mm-Achse und Direct-Mount-Kettenblatt – passt zur Deore-Schaltung.',
            url: `${ALI}_c33i08Az`,
            badge: 'konfigurator',
            variant: '„Crank 32T“, Innenlager passend zum Rahmen separat',
            price: 52.39,
            tags: 'GOLDIX Kurbel 24 mm MTB Boost Kettenblatt',
          },
          {
            id: 'zrace-m1-bremsen',
            name: 'ZRACE M1 Scheibenbremsen',
            description: 'Leichte hydraulische MTB-Bremsen, X2 für XC und Trail, X4 mit mehr Bremskraft. Bremsscheiben separat.',
            url: `${ALI}_c30fV2Iz`,
            badge: 'konfigurator',
            variant: '„X2 black full set“',
            price: 90.39,
            tags: 'ZRACE M1 hydraulische Scheibenbremse MTB X2 X4',
          },
          {
            id: 'ztto-bremsadapter-flatmount',
            name: 'Bremsadapter Flat Mount → Post Mount',
            description: 'Damit passen MTB-Bremssättel (Post Mount) an Rahmen mit Flat-Mount-Aufnahme.',
            url: `${ALI}_c3lYbFKp`,
            badge: 'konfigurator',
            variant: '„Rear 160mm adapter“ für hinten',
            price: 6.69,
            tags: 'ZTTO Adapter Flat Mount Post Mount 160 mm',
          },
        ],
      },
      {
        id: 'laufraeder',
        title: 'Laufräder',
        products: [
          {
            id: 'laufraeder-elitewheels-ent50',
            name: 'Elitewheels ENT 50',
            description: 'Allround-Aero-Laufräder mit 50 mm Felgenhöhe – schnell auf der Ebene, gut im Wind.',
            url: `${ALI}_c3gD2nIz`,
            badge: 'top',
            price: 364.69,
            tags: 'Elitewheels ENT 2.0 Disc, 50 mm',
          },
          {
            id: 'laufraeder-elitewheels-82',
            name: 'Elitewheels 38–60 mm',
            description: 'Felgenhöhe wählbar: 38 mm für Berge und Wind, bis 60 mm für schnelle Flachstrecken und Triathlon.',
            url: `${ALI}_c44eKuHd`,
            badge: 'preis',
            price: 350.39,
            tags: 'Elitewheels Carbon-Laufradsatz 38–60 mm',
          },
          {
            id: 'laufraeder-elitewheels-pro-gravel',
            name: 'Elitewheels Gravel Pro',
            description: 'Carbon-Gravellaufräder mit 35 mm Felgenhöhe und breiter Felge für dicke Reifen.',
            url: `${ALI}_c3Oo6Ztv`,
            price: 406.39,
            tags: 'Elitewheels Gravel Pro, 35 mm',
          },
          {
            id: 'laufraeder-elitewheels-slr-gravel',
            name: 'Elitewheels SLR Gravel',
            description: 'Unser Favorit fürs Gravelbike: leichter Carbon-Laufradsatz mit Keramiklagern.',
            url: `${ALI}_c3joH2HR`,
            badge: 'top',
            price: 450.69,
            tags: 'Elitewheels SLR Gravel, 35 mm',
          },
          {
            id: 'laufraeder-elitewheels-mtb-29',
            name: 'Elitewheels 29er Carbon MTB',
            description: 'Leichte Carbon-Laufräder fürs Mountainbike, Boost, tubeless-ready. Im Konfigurator fürs Hardtail wählbar.',
            url: `${ALI}_c3U4D3Yl`,
            badge: 'konfigurator',
            variant: 'Boost „F15x110mm R12x148mm“, Nabe und Freilauf passend zu Bremsscheiben und Kassette',
            price: 499.39,
            tags: 'Elitewheels 29er Carbon MTB Laufradsatz Boost',
          },
          {
            id: 'laufraeder-duroc-boost',
            name: 'Duroc Alu-Laufräder Boost',
            description: 'Robuste Alu-Laufräder mit Novatec-Naben fürs Hardtail – der günstige Einstieg.',
            url: `${ALI}_c3DN4lIZ`,
            badge: 'konfigurator',
            variant: '„30 set 29BOOST“',
            price: 218.39,
            tags: 'Sun Ringle Duroc Novatec Alu MTB Laufradsatz 29 Boost',
          },
        ],
      },
      {
        id: 'reifen',
        title: 'Reifen & Schläuche',
        products: [
          {
            id: 'maxxis-rekon-race',
            name: 'Maxxis Rekon Race 29"',
            description: 'Schnell rollender MTB-Allrounder für trockene Trails und Waldwege.',
            url: `${ALI}_c34K2aaz`,
            badge: 'konfigurator',
            variant: '„2PCS 29X2.25“ (zwei Reifen)',
            price: 72.69,
            tags: 'Maxxis Rekon Race EXO 29x2.25 MTB Reifen',
          },
          {
            id: 'maxxis-aspen-st',
            name: 'Maxxis Aspen ST 29"',
            description: 'Leichter, sehr schnell rollender XC-Reifen fürs Rennen.',
            url: `${ALI}_c3P35YVT`,
            badge: 'konfigurator',
            variant: '„29x2.25 nomal 120TPI“',
            price: 48.39,
            tags: 'Maxxis Aspen ST 29x2.25 XC Reifen',
          },
          {
            id: 'tpu-schlauch-29',
            name: 'TPU-Schlauch 29"',
            description: 'Ultraleichter MTB-Schlauch – auch als Ersatz im Rucksack, wenn du tubeless fährst.',
            url: `${ALI}_c3cLUptf`,
            badge: 'konfigurator',
            variant: '„29 45mm 1pc“, Presta',
            price: 7.99,
            tags: 'CYCLAMI TPU Schlauch 29 MTB Presta',
          },
        ],
      },
      {
        id: 'cockpit',
        title: 'Cockpit & Sattel',
        products: [
          {
            id: 'lenker-spcycle-integriert',
            name: 'Integrallenker Carbon',
            description: 'Integrallenker fürs Gravelbike, alle Leitungen laufen innen.',
            url: `${ALI}_c4VWoVzN`,
            tags: 'Spcycle HB-068 Carbon-Integrallenker Gravel Lenker',
            price: 137.99,
          },
          {
            id: 'lenker-spcycle-auflieger',
            name: 'Integrallenker + Aufleger',
            description: 'Derselbe Integrallenker mit fest montierten Aufliegern – für lange Solo-Kilometer und Ultra-Rennen.',
            url: `${ALI}_c4eutVZz`,
            tags: 'Spcycle HB-068 mit Aufliegern Gravel Lenker Aerobar',
            price: 385.39,
          },
          {
            id: 'aufsatzlenker-clip-on',
            name: 'Clip-on-Aufsatzlenker',
            description: 'Auflieger zum Nachrüsten – Aero-Position ohne eigenes Zeitfahrrad.',
            url: `${ALI}_c4d1s0xH`,
            tags: 'RIDERACE Clip-on-Aufsatzlenker Aerobar Triathlon Zeitfahren',
            price: 18.39,
          },
          {
            id: 'mtb-lenker-carbon',
            name: 'Carbon-MTB-Lenker integriert',
            description: 'Lenker und Vorbau aus einem Stück, 260 g – passt auf 28,6-mm-Gabelschäfte.',
            url: `${ALI}_c4V7Qvmt`,
            badge: 'konfigurator',
            variant: 'Breite × Vorbaulänge, z. B. „760x80mm“',
            price: 27.59,
            tags: 'Carbon MTB Lenker Vorbau integriert XC',
          },
          {
            id: 'mtb-griffe-lock-on',
            name: 'Lock-on-Griffe',
            description: 'Griffe mit Klemmringen im ODI-Stil – verrutschen nicht, auch bei Nässe.',
            url: `${ALI}_c4bO1QN7`,
            badge: 'konfigurator',
            variant: '„Black OG-10“',
            price: 5.29,
            tags: 'ODI Lock-on Griffe MTB',
          },
          {
            id: 'lenkerband-69g',
            name: 'Lenkerband 69 g',
            description: 'Leichtes Lenkerband inklusive Endkappen – gehört zu jedem neuen Cockpit dazu.',
            url: `${ALI}_c3nUvXaF`,
            price: 8.29,
          },
          {
            id: 'sattel-105g',
            name: 'Carbon-Sattel 105 g',
            description: 'Sehr leichter Rennsattel mit Carbon-Streben – für alle, die Gramm sparen wollen.',
            url: `${ALI}_c3ekuuEf`,
            price: 29.99,
          },
        ],
      },
    ],
  },
  {
    id: 'elektronik',
    label: 'Elektronik & Training',
    intro: 'Radcomputer, Sensoren, Rolle.',
    sections: [
      {
        id: 'radcomputer',
        title: 'Radcomputer',
        products: [
          {
            id: 'geoid-cc700',
            name: 'GEOID CC700',
            description: 'Zeigt Tempo, Strecke und Sensordaten – solider Einstieg mit Touch-Bedienung.',
            url: `${ALI}_c4NzmmSD`,
            price: 60.99,
            tags: 'GEOID CC700 GPS-Radcomputer',
          },
          {
            id: 'geoid-cc700-pro',
            name: 'GEOID CC700 Pro',
            description: 'Die Pro-Version mit Kartennavigation – du siehst die Route direkt auf dem Display.',
            url: `${ALI}_c4oe9YVB`,
            badge: 'top',
            price: 99.69,
          },
          {
            id: 'magene-c606',
            name: 'Magene C606',
            description: 'Großer Touchscreen, Navigation und Strava-Live-Segmente.',
            url: `${ALI}_c32Mo4s1`,
            badge: 'top',
            price: 164.99,
            tags: 'Magene C606 V2 mit Touchscreen',
          },
        ],
      },
      {
        id: 'sensoren',
        title: 'Puls & Leistung',
        products: [
          {
            id: 'coospo-h808s',
            name: 'COOSPO Pulsgurt',
            description: 'Brustgurt für die Herzfrequenz – verbindet sich mit Radcomputer, Smart-Trainer und App.',
            url: `${ALI}_c4BdEtq5`,
            tags: 'COOSPO H808S Pulsgurt Herzfrequenz Puls',
            badge: 'preis',
            price: 28.59,
          },
          {
            id: 'geoid-powermeter-kurbel',
            name: 'GEOID PM500 Powermeter',
            description: 'Kurbel mit eingebautem Leistungsmesser für Innenlager mit 24-mm-Achse.',
            url: `${ALI}_c4ewHIFL`,
            tags: 'GEOID PM500 Powermeter-Kurbel Wattmessung Watt',
            price: 164.99,
          },
          {
            id: 'magene-p515-powermeter',
            name: 'Magene P515 Powermeter',
            description: 'Kurbel mit integriertem Leistungsmesser von Magene.',
            url: `${ALI}_c38azofL`,
            tags: 'Magene PES P515 Powermeter-Kurbel Wattmessung Watt',
            price: 283.99,
          },
        ],
      },
      {
        id: 'indoor',
        title: 'Indoor-Training',
        products: [
          {
            id: 'thinkrider-x2max',
            name: 'ThinkRider X2Max',
            description: 'Direktantriebs-Rolle für Zwift, MyWhoosh & Co. – unser Preis-Leistungs-Tipp.',
            url: `${ALI}_c3rh0olV`,
            tags: 'ThinkRider X2Max Smart-Trainer Rolle Rollentrainer Winter Zwift',
            badge: 'top',
            price: 313.99,
          },
          {
            id: 'thinkrider-xxpro',
            name: 'ThinkRider XXPRO',
            description: 'Die stärkere Rolle für ambitioniertes Training und harte Intervalle.',
            url: `${ALI}_c34uittV`,
            tags: 'ThinkRider XXPRO Smart-Trainer Rolle Rollentrainer Winter Zwift',
            price: 483.99,
          },
          {
            id: 'trainingsmatte',
            name: 'Trainingsmatte',
            description: 'Kommt unter die Rolle: schützt den Boden vor Schweiß und dämpft Geräusche.',
            url: `${ALI}_c4CLjNV7`,
            tags: 'Trainingsmatte für die Rolle Rolle Winter',
            price: 17.19,
          },
        ],
      },
    ],
  },
  {
    id: 'unterwegs',
    label: 'Unterwegs',
    intro: 'Pannenset, Taschen, Trinken.',
    sections: [
      {
        id: 'pannenhilfe',
        title: 'Pannenhilfe',
        products: [
          {
            id: 'multitool-rockbros',
            name: 'Multitool 16 in 1',
            description: 'Inbus, Torx und mehr im Taschenformat für kleine Reparaturen unterwegs.',
            url: `${ALI}_c4WNtdnN`,
            price: 5.59,
            tags: 'ROCKBROS Multitool 16 in 1',
          },
          {
            id: 'tpu-schlauch',
            name: 'TPU-Schlauch 24 g',
            description: 'Ultraleichter Ersatzschlauch, der klein gefaltet in jede Satteltasche passt.',
            url: `${ALI}_c3KM2iTD`,
            variant: 'Reifenbreite und Ventillänge passend zur Felge',
            tags: 'RideNow TPU-Schlauch (24 g) Panne Reifen platt',
            badge: 'top',
            price: 8.89,
          },
          {
            id: 'co2-pumpe',
            name: 'CO2-Pumpe',
            description: 'Reifen in Sekunden voll – leicht und klein für die Trikottasche.',
            url: `${ALI}_c3erRMcx`,
            tags: 'ThinkRider CO2-Pumpe mit Kartuschen Luftpumpe Panne',
            price: 14.19,
          },
          {
            id: 'elektrische-minipumpe',
            name: 'Elektro-Minipumpe',
            description: 'Akku-Pumpe im Taschenformat: kein Pumpen von Hand und keine leeren Kartuschen.',
            url: `${ALI}_c45l1yzR`,
            tags: 'Elektrische Mini-Pumpe Luftpumpe Panne',
            price: 33.19,
          },
        ],
      },
      {
        id: 'taschen',
        title: 'Taschen',
        products: [
          {
            id: 'satteltasche-mini',
            name: 'Mini-Satteltasche',
            description: 'Für Schlauch, Reifenheber und Multitool – das Pannenset unterm Sattel.',
            url: `${ALI}_c3k6mQcx`,
            price: 8.39,
            tags: 'WEST BIKING Mini-Satteltasche',
          },
          {
            id: 'oberrohrtasche-westbiking',
            name: 'Oberrohrtasche',
            description: 'Riegel, Gels und Schlüssel griffbereit auf dem Oberrohr.',
            url: `${ALI}_c4NTP1lt`,
            price: 27.39,
            tags: 'WEST BIKING Oberrohrtasche',
          },
          {
            id: 'oberrohrtasche-rhinowalk',
            name: 'Oberrohrtasche wasserdicht',
            description: 'Wasserdicht und groß genug fürs Handy – für Langstrecke und Regentage.',
            url: `${ALI}_c4mjmNYp`,
            price: 22.39,
            tags: 'Rhinowalk Oberrohrtasche 1 l, wasserdicht',
          },
          {
            id: 'satteltasche-gross',
            name: 'Bikepacking-Satteltasche',
            description: 'Große Bikepacking-Tasche für Wechselkleidung und Schlafsack auf Mehrtagestouren.',
            url: `${ALI}_c3XhZWCd`,
            variant: '10 l oder 13 l',
            price: 25.19,
            tags: 'Wasserdichte Satteltasche 10/13 l',
          },
        ],
      },
      {
        id: 'trinken',
        title: 'Trinken',
        products: [
          {
            id: 'flaschenhalter-16g',
            name: 'Carbon-Flaschenhalter 16 g',
            description: 'Superleicht – plane zwei Stück pro Rad ein.',
            url: `${ALI}_c2I6lC9z`,
            price: 12.19,
          },
          {
            id: 'trinkflasche-thinkrider',
            name: 'Trinkflasche',
            description: 'Radflasche in zwei Größen.',
            url: `${ALI}_c3QMBSHH`,
            variant: '620 ml oder 750 ml',
            price: 5.49,
            tags: 'ThinkRider Trinkflasche 620/750 ml',
          },
          {
            id: 'aero-flaschenhalter',
            name: 'Aero-Flasche + Halter',
            description: 'Schmale Flasche, die sich ans Unterrohr schmiegt – für Aero-Räder, Zeitfahren und Triathlon.',
            url: `${ALI}_c4pnrm3p`,
            price: 16.49,
            tags: 'ThinkRider Aero-Flasche mit Halter',
          },
        ],
      },
    ],
  },
  {
    id: 'bekleidung',
    label: 'Bekleidung',
    intro: 'Vom Sommer bis zum Winter sortiert.',
    promo: 'lameda',
    sections: [
      {
        id: 'schuhe',
        title: 'Schuhe & Pedale',
        intro: 'Schuh und Pedal müssen zusammenpassen: SPD-SL fürs Rennrad, SPD fürs Gravelbike und MTB – oder Flatpedale mit normalen Schuhen.',
        products: [
          {
            id: 'rennradschuhe-spd-sl',
            name: 'Rennradschuhe SPD-SL',
            description: 'Steife Sohle für die Kraftübertragung. Passen zu den SPD-SL-Pedalen daneben.',
            url: `${ALI}_c33t9Ogx`,
            badge: 'top',
            price: 50.99,
          },
          {
            id: 'pedale-spd-sl',
            name: 'SPD-SL-Pedale',
            description: 'Leichte Klickpedale fürs Rennrad für SPD-SL-Cleats.',
            url: `${ALI}_c3eOEH3z`,
            price: 50.39,
            tags: 'ONIRII SPD-SL-Pedale 190 g',
          },
          {
            id: 'pedale-rockbros-carbon',
            name: 'Carbon-Rennradpedale',
            description: 'Sehr leichte SPD-SL-Pedale mit Titanachse, Cleats dabei. Im Konfigurator fürs Rennrad wählbar.',
            url: `${ALI}_c4Dm2kHx`,
            badge: 'konfigurator',
            price: 60.69,
            tags: 'ROCKBROS Carbon SPD-SL Pedale Titan Rennrad',
          },
          {
            id: 'pedale-spd-racework',
            name: 'SPD-Klickpedale',
            description: 'Günstige SPD-Pedale mit Cleats – für Gravel, MTB und Rennrad mit Laufschuhen.',
            url: `${ALI}_c2wV7jOZ`,
            badge: 'konfigurator',
            variant: '„Silver“ oder „Gold“',
            price: 18.89,
            tags: 'RACEWORK X-M8100 SPD Pedale MTB Gravel',
          },
          {
            id: 'pedale-flat-bucklos',
            name: 'Flatpedale Nylon',
            description: 'Leichte Plattformpedale für normale Schuhe – ideal zum Einstieg ins Mountainbiken.',
            url: `${ALI}_c4LsAv9J`,
            badge: 'konfigurator',
            variant: 'Farbe nach Wunsch',
            price: 10.19,
            tags: 'BUCKLOS Flatpedale Plattform MTB',
          },
          {
            id: 'gravelschuhe-spd',
            name: 'Gravelschuhe SPD',
            description: 'Mit Profilsohle, damit du auch mal schieben oder laufen kannst. Brauchen SPD-Pedale.',
            url: `${ALI}_c4sdG4aP`,
            price: 27.39,
          },
        ],
      },
      {
        id: 'oberteile',
        title: 'Trikots & Jacken',
        products: [
          {
            id: 'lameda-caffeine-kurzarm',
            name: 'Caffeine Kurzarmtrikot',
            description: 'Auffälliger Verlaufsprint in Blau – das Sommertrikot, das man in der Gruppe sieht.',
            url: `${COLLABS}wqggke`,
            badge: 'top',
            price: 54.95,
            tags: 'LAMEDA Trikot Jersey Radtrikot Oberteil Caffeine Horizon kurzarm Sommer unisex Herren Damen men women',
          },
          {
            id: 'lameda-slumber-damen',
            name: 'Slumber Trikot Damen',
            description: 'Kurzarmtrikot für Frauen mit Zickzack-Muster in Pink.',
            url: `${COLLABS}w0knqq`,
            price: 49.95,
            tags: 'LAMEDA Trikot Jersey Radtrikot Oberteil kurzarm Sommer Damen Frauen women',
          },
          {
            id: 'lameda-trikot-ac',
            name: 'A×C Langarmtrikot',
            description: 'Leichtes Langarmtrikot mit großem A×C-Print für Frühjahr und Herbst.',
            url: `${COLLABS}pg5ykn`,
            price: 60.95,
            tags: 'LAMEDA Trikot Jersey Radtrikot Oberteil A×C AxC langarm Herbst Frühjahr unisex Herren men',
          },
          {
            id: 'lameda-slumber-langarm-damen',
            name: 'Slumber Langarm Damen',
            description: 'Langarmtrikot für Frauen mit Zickzack-Muster – für kühle Morgen.',
            url: `${COLLABS}iwchqh`,
            price: 46.95,
            tags: 'LAMEDA Trikot Jersey Radtrikot Oberteil langarm Herbst Frühjahr Damen Frauen women',
          },
          {
            id: 'lameda-windweste',
            name: 'Windweste',
            description: 'Hält bei Abfahrten warm und passt gefaltet in die Trikottasche.',
            url: `${COLLABS}nn8cev`,
            price: 55.95,
            tags: 'LAMEDA Pulse Weste Windweste Gilet vest ärmellos Herbst Frühjahr Herren men',
          },
          {
            id: 'lameda-windjacke',
            name: 'Breeze Windjacke',
            description: 'Leichte Windjacke mit großem Print für die Übergangszeit.',
            url: `${COLLABS}w01ttr`,
            price: 69.95,
            tags: 'LAMEDA Jacke Windjacke Windbreaker jacket Herbst Frühjahr Regen Herren men',
          },
          {
            id: 'lameda-thermotrikot',
            name: 'Phantom Thermotrikot',
            description: 'Fleece innen, wilder Print außen – für kalte Tage.',
            url: `${COLLABS}0d0vtk`,
            price: 79.95,
            tags: 'LAMEDA Trikot Jersey Radtrikot Oberteil Phantom Thermo-Trikot langarm Thermo Fleece Jacke Winter kalt warm Herren men',
          },
        ],
      },
      {
        id: 'hosen',
        title: 'Hosen',
        products: [
          {
            id: 'lameda-traegerhose-herren',
            name: 'Trägerhose kurz Herren',
            description: 'Kurze Trägerhose mit Sitzpolster für die warme Saison.',
            url: `${COLLABS}06lcge`,
            price: 64.95,
            tags: 'LAMEDA Trägerhose Radhose Hose bib bibs shorts kurz Sitzpolster Polster Jubiläumsedition Sommer Herren Männer men',
          },
          {
            id: 'lameda-traegerhose-damen',
            name: 'Trägerhose kurz Damen',
            description: 'Kurze Trägerhose mit Sitzpolster, geschnitten für Frauen.',
            url: `${COLLABS}m3zq1n`,
            price: 75.95,
            tags: 'LAMEDA Trägerhose Radhose Hose bib bibs shorts kurz Sitzpolster Polster Basic Sommer Damen Frauen women',
          },
          {
            id: 'lameda-thermo-traegerhose',
            name: 'Thermo-Trägerhose Herren',
            description: 'Lange Trägerhose mit Thermofutter – die Hose für den Winter.',
            url: `${COLLABS}ubjt8a`,
            price: 65.95,
            tags: 'LAMEDA Trägerhose Radhose Hose bib bibs tights lang Thermohose Winterhose Sitzpolster Winter kalt warm Herren Männer men',
          },
          {
            id: 'lameda-thermo-traegerhose-damen',
            name: 'Thermo-Trägerhose Damen',
            description: 'Lange Trägerhose für Frauen für kühles Wetter um 10 bis 15 °C.',
            url: `${COLLABS}zetg8t`,
            price: 64.95,
            tags: 'LAMEDA Trägerhose Radhose Hose bib bibs tights lang Thermohose Winterhose Sitzpolster Basic Herbst Winter kalt Damen Frauen women',
          },
        ],
      },
      {
        id: 'basics',
        title: 'Basics & Accessoires',
        products: [
          {
            id: 'lameda-baselayer-damen',
            name: 'Unterhemd Damen',
            description: 'Ultraleichtes Unterhemd mit Mesh – hält unterm Trikot trocken.',
            url: `${COLLABS}72ner2`,
            price: 28.95,
            tags: 'LAMEDA Lightweave Baselayer Unterhemd Funktionsshirt Unterwäsche Damen Frauen women langarm',
          },
          {
            id: 'lameda-socken',
            name: 'Radsocken',
            description: 'Radsocken für jede Jahreszeit.',
            url: `${COLLABS}0ca5z8`,
            price: 8.95,
            tags: 'LAMEDA Socken socks Strümpfe',
          },
          {
            id: 'lameda-beinlinge',
            name: 'Beinlinge',
            description: 'Machen aus der kurzen Hose eine lange.',
            url: `${COLLABS}s8tq4t`,
            price: 35.95,
            tags: 'LAMEDA Beinlinge leg warmer Knielinge Herbst Frühjahr',
          },
          {
            id: 'lameda-handschuhe',
            name: 'Winterhandschuhe',
            description: 'Gefütterte Langfinger-Handschuhe für kalte Tage.',
            url: `${COLLABS}iipfi2`,
            price: 15.95,
            tags: 'LAMEDA Fleece-Handschuhe Handschuhe gloves Langfinger Winter kalt warm',
          },
          {
            id: 'lameda-sturmhaube',
            name: 'Sturmhaube',
            description: 'Wärmt Kopf, Ohren und Hals unter dem Helm.',
            url: lamedaProduct('thermal-cycling-balaclava'),
            price: 10.95,
            tags: 'LAMEDA Thermo-Sturmhaube Mütze Balaclava Helmmütze Kopf Winter kalt warm',
          },
          {
            id: 'lameda-ueberschuhe',
            name: 'Überschuhe',
            description: 'Halten die Füße warm und trocken.',
            url: `${COLLABS}e6mxuu`,
            price: 28.95,
            tags: 'LAMEDA Überschuhe warm shoe cover Füße Winter kalt',
          },
          {
            id: 'ueberschuhe-winter',
            name: 'Winter-Überschuhe dick',
            description: 'Dicke Überschuhe für Temperaturen um 0 °C.',
            url: `${ALI}_c2RxNDLd`,
            price: 30.59,
            tags: 'YKYWBIKE Winter-Überschuhe Überschuhe shoe cover Füße Winter kalt',
          },
          {
            id: 'aero-sonnenbrille',
            name: 'Rad-Sonnenbrille',
            description: 'Große Scheibe gegen Wind, Insekten und Sonne.',
            url: `${ALI}_c38yCb6n`,
            price: 37.99,
            tags: 'KAPVOE Rad-Sonnenbrille Brille Sonnenbrille Radbrille sunglasses',
          },
        ],
      },
    ],
  },
]

/** Rabattcode von LAMEDA – Banner auf Startseite und im Shop (Bekleidung). */
export const LAMEDA_PROMO = {
  brand: 'LAMEDA',
  code: 'PELARO15',
  /** Rabatt des Codes in Prozent */
  percent: 15,
  url: 'https://www.lameda.cc/PELARO15',
  /** Produktbilder aus cdn/shop/ für die Collage */
  images: ['lameda-thermotrikot', 'lameda-windweste', 'lameda-thermo-traegerhose'],
}

/** Gilt der LAMEDA-Code für dieses Produkt? */
export const isLameda = (url: string | undefined) => Boolean(url && /collabs\.shop|lameda\.cc/.test(url))

/** Preis mit LAMEDA-Code, auf Cent gerundet */
export const lamedaCodePrice = (price: number) => Math.round(price * (100 - LAMEDA_PROMO.percent)) / 100
