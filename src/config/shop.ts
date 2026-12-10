import { ASSET_BASE } from './assets'

/**
 * Shop-Sortiment außer Werkzeug (das steht in tools.ts, weil die Werkzeugliste
 * im Konfigurator es braucht). Übernommen von beacons.ai/pelaro, ohne die
 * Kategorie „BIKES“. Immer den Affiliate-Link eintragen (s.click.aliexpress.com,
 * collabs.shop …), nie die Ziel-URL beim Händler.
 *
 * Bilder liegen in cdn/shop/<id>.webp (WebP, max. 800 px).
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
  /** LAMEDA-Banner über der Kategorie zeigen */
  promo?: boolean
}

export const shopImage = (product: ShopProduct) => `${ASSET_BASE}/shop/${product.id}.webp`

const ALI = 'https://s.click.aliexpress.com/e/'
const COLLABS = 'https://collabs.shop/'

export const SHOP_CATEGORIES: ShopCategory[] = [
  {
    id: 'teile',
    label: 'Teile',
    intro:
      'Rahmen, Schaltung, Laufräder, Cockpit.',
    sections: [
      {
        id: 'rahmen',
        title: 'Rahmen',
        products: [
          {
            id: 'rahmen-velobuild-r268',
            name: 'Velobuild VB-R-268 Aero-Rennradrahmen',
            description:
              'Carbon-Aero-Rahmen fürs Rennrad mit innenverlegten Leitungen. Im Konfigurator als Velobuild VB-R-268 wählbar.',
            url: `${ALI}_c3c2wWl9`,
            badge: 'konfigurator',
          },
          {
            id: 'rahmen-velobuild-gravel',
            name: 'Velobuild Carbon-Aero-Gravelrahmen',
            description: 'Rahmen, Gabel und Sattelstütze im Set – Basis für ein schnelles Race-Gravelbike.',
            url: `${ALI}_c3ks2nLV`,
          },
          {
            id: 'rahmen-velobuild-tt',
            name: 'Velobuild Carbon-Zeitfahrrahmen',
            description: 'Rahmenset für Zeitfahren und Triathlon.',
            url: `${ALI}_c3P7smqP`,
          },
        ],
      },
      {
        id: 'schaltung',
        title: 'Schaltung & Antrieb',
        products: [
          {
            id: 'ltwoo-er7',
            name: 'LTWOO ER7 elektronische Gruppe 2x12',
            description:
              'Elektronisch schalten mit hydraulischen Scheibenbremsen zum kleinen Preis. Im Konfigurator für Rennrad und Gravel wählbar.',
            url: `${ALI}_c4bASwxt`,
            badge: 'konfigurator',
          },
          {
            id: 'ltwoo-erx',
            name: 'LTWOO eRX 2x12 (3. Generation)',
            description: 'Elektronische Gruppe mit hydraulischen Scheibenbremsen und Carbon-Hebeln.',
            url: `${ALI}_c3LvnRmv`,
          },
          {
            id: 'shimano-105-kurbel',
            name: 'Shimano 105 Kurbel FC-R7100 2x12',
            description: 'Zwei Kettenblätter, 12-fach, für Innenlager mit 24-mm-Achse (Hollowtech II).',
            url: `${ALI}_c2zM0V0X`,
            badge: 'konfigurator',
          },
          {
            id: 'shimano-105-kassette',
            name: 'Shimano 105 Kassette 12-fach',
            description: '12-fach-Kassette aus der 105-Gruppe.',
            url: `${ALI}_c3LRb6GT`,
            variant: 'Abstufung passend zu deiner Gruppe',
          },
          {
            id: 'shimano-kette-m7100',
            name: 'Shimano CN-M7100 Kette 12-fach',
            description: '126 Glieder – lang genug für Rennrad und Gravel, wird beim Aufbau auf Länge gekürzt.',
            url: `${ALI}_c41qLQxh`,
            badge: 'konfigurator',
          },
          {
            id: 'schaltroellchen-keramik',
            name: 'Oversized-Schaltröllchen mit Keramiklagern',
            description: 'Tuning fürs Schaltwerk: Größere Röllchen mit Keramiklagern laufen leichter.',
            url: `${ALI}_c3G8yqiL`,
            variant: 'Modell deines Schaltwerks',
          },
        ],
      },
      {
        id: 'laufraeder',
        title: 'Laufräder',
        products: [
          {
            id: 'laufraeder-superteam',
            name: 'Superteam 700C Carbon-Laufradsatz',
            description: 'Günstiger Einstieg in Carbon-Laufräder fürs Rennrad.',
            url: `${ALI}_c4nV9vI5`,
            badge: 'preis',
          },
          {
            id: 'laufraeder-elitewheels-ent50',
            name: 'Elitewheels ENT 2.0 Disc, 50 mm',
            description: 'Allround-Aero-Laufräder mit 50 mm Felgenhöhe – schnell auf der Ebene, gut im Wind.',
            url: `${ALI}_c3gD2nIz`,
            badge: 'top',
          },
          {
            id: 'laufraeder-elitewheels-pro-gravel',
            name: 'Elitewheels Gravel Pro, 35 mm',
            description: 'Carbon-Gravellaufräder mit 35 mm Felgenhöhe und breiter Felge für dicke Reifen.',
            url: `${ALI}_c3Oo6Ztv`,
          },
          {
            id: 'laufraeder-elitewheels-slr-gravel',
            name: 'Elitewheels SLR Gravel, 35 mm',
            description: 'Unser Favorit fürs Gravelbike: leichter Carbon-Laufradsatz mit Keramiklagern.',
            url: `${ALI}_c3joH2HR`,
            badge: 'top',
          },
          {
            id: 'laufraeder-elitewheels-82',
            name: 'Elitewheels Carbon-Laufradsatz, 82 mm',
            description: 'Sehr hohe Felgen für Zeitfahren und Triathlon – maximal aerodynamisch, aber windanfällig.',
            url: `${ALI}_c44eKuHd`,
          },
        ],
      },
      {
        id: 'cockpit',
        title: 'Cockpit & Sattel',
        products: [
          {
            id: 'lenker-kocevlo-r03',
            name: 'KOCEVLO R03 Carbon-Integrallenker',
            description: 'Lenker und Vorbau aus einem Stück – aufgeräumtes Aero-Cockpit fürs Rennrad.',
            url: `${ALI}_c41DRmkT`,
          },
          {
            id: 'lenker-spcycle-integriert',
            name: 'Spcycle HB-068 Carbon-Integrallenker',
            description: 'Integrallenker fürs Gravelbike, alle Leitungen laufen innen.',
            url: `${ALI}_c4VWoVzN`,
            tags: 'Gravel Lenker',
          },
          {
            id: 'lenker-spcycle-auflieger',
            name: 'Spcycle HB-068 mit Aufliegern',
            description: 'Derselbe Integrallenker mit fest montierten Aufliegern – für lange Solo-Kilometer und Ultra-Rennen.',
            url: `${ALI}_c4eutVZz`,
            tags: 'Gravel Lenker Aerobar',
          },
          {
            id: 'aufsatzlenker-clip-on',
            name: 'RIDERACE Clip-on-Aufsatzlenker',
            description: 'Auflieger zum Nachrüsten – Aero-Position ohne eigenes Zeitfahrrad.',
            url: `${ALI}_c4d1s0xH`,
            tags: 'Aerobar Triathlon Zeitfahren',
          },
          {
            id: 'lenkerband-69g',
            name: 'Lenkerband 69 g',
            description: 'Leichtes Lenkerband inklusive Endkappen – gehört zu jedem neuen Cockpit dazu.',
            url: `${ALI}_c3nUvXaF`,
          },
          {
            id: 'sattel-105g',
            name: 'Carbon-Sattel 105 g',
            description: 'Sehr leichter Rennsattel mit Carbon-Streben – für alle, die Gramm sparen wollen.',
            url: `${ALI}_c3ekuuEf`,
          },
        ],
      },
    ],
  },
  {
    id: 'werkzeug',
    label: 'Werkzeug',
    intro:
      'Alles für den Aufbau – Spezialwerkzeug zeigt dir dein Konfigurations-Ergebnis.',
    sections: [],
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
            name: 'GEOID CC700 GPS-Radcomputer',
            description: 'Zeigt Tempo, Strecke und Sensordaten – solider Einstieg mit Touch-Bedienung.',
            url: `${ALI}_c4NzmmSD`,
          },
          {
            id: 'geoid-cc700-pro',
            name: 'GEOID CC700 Pro',
            description: 'Die Pro-Version mit Kartennavigation – du siehst die Route direkt auf dem Display.',
            url: `${ALI}_c4oe9YVB`,
            badge: 'top',
          },
          {
            id: 'magene-c606',
            name: 'Magene C606 V2 mit Touchscreen',
            description: 'Großer Touchscreen, Navigation und Strava-Live-Segmente.',
            url: `${ALI}_c32Mo4s1`,
            badge: 'top',
          },
        ],
      },
      {
        id: 'sensoren',
        title: 'Puls & Leistung',
        products: [
          {
            id: 'coospo-h808s',
            name: 'COOSPO H808S Pulsgurt',
            description: 'Brustgurt für die Herzfrequenz – verbindet sich mit Radcomputer, Smart-Trainer und App.',
            url: `${ALI}_c4BdEtq5`,
            price: 28,
            tags: 'Herzfrequenz Puls',
            badge: 'preis',
          },
          {
            id: 'geoid-powermeter-kurbel',
            name: 'GEOID PM500 Powermeter-Kurbel',
            description: 'Kurbel mit eingebautem Leistungsmesser für Innenlager mit 24-mm-Achse.',
            url: `${ALI}_c4ewHIFL`,
            tags: 'Wattmessung Watt',
          },
          {
            id: 'magene-p515-powermeter',
            name: 'Magene PES P515 Powermeter-Kurbel',
            description: 'Kurbel mit integriertem Leistungsmesser von Magene.',
            url: `${ALI}_c38azofL`,
            tags: 'Wattmessung Watt',
          },
        ],
      },
      {
        id: 'indoor',
        title: 'Indoor-Training',
        products: [
          {
            id: 'thinkrider-x2max',
            name: 'ThinkRider X2Max Smart-Trainer',
            description: 'Direktantriebs-Rolle für Zwift, MyWhoosh & Co. – unser Preis-Leistungs-Tipp.',
            url: `${ALI}_c3rh0olV`,
            price: 280,
            tags: 'Rolle Rollentrainer Winter Zwift',
            badge: 'top',
          },
          {
            id: 'thinkrider-xxpro',
            name: 'ThinkRider XXPRO Smart-Trainer',
            description: 'Die stärkere Rolle für ambitioniertes Training und harte Intervalle.',
            url: `${ALI}_c34uittV`,
            price: 470,
            tags: 'Rolle Rollentrainer Winter Zwift',
          },
          {
            id: 'trainingsmatte',
            name: 'Trainingsmatte für die Rolle',
            description: 'Kommt unter die Rolle: schützt den Boden vor Schweiß und dämpft Geräusche.',
            url: `${ALI}_c4CLjNV7`,
            price: 14,
            tags: 'Rolle Winter',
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
            name: 'ROCKBROS Multitool 16 in 1',
            description: 'Inbus, Torx und mehr im Taschenformat für kleine Reparaturen unterwegs.',
            url: `${ALI}_c4WNtdnN`,
          },
          {
            id: 'tpu-schlauch',
            name: 'RideNow TPU-Schlauch (24 g)',
            description: 'Ultraleichter Ersatzschlauch, der klein gefaltet in jede Satteltasche passt.',
            url: `${ALI}_c3KM2iTD`,
            variant: 'Reifenbreite und Ventillänge passend zur Felge',
            tags: 'Panne Reifen platt',
            badge: 'top',
          },
          {
            id: 'co2-pumpe',
            name: 'ThinkRider CO2-Pumpe mit Kartuschen',
            description: 'Reifen in Sekunden voll – leicht und klein für die Trikottasche.',
            url: `${ALI}_c3erRMcx`,
            tags: 'Luftpumpe Panne',
          },
          {
            id: 'elektrische-minipumpe',
            name: 'Elektrische Mini-Pumpe',
            description: 'Akku-Pumpe im Taschenformat: kein Pumpen von Hand und keine leeren Kartuschen.',
            url: `${ALI}_c45l1yzR`,
            tags: 'Luftpumpe Panne',
          },
        ],
      },
      {
        id: 'taschen',
        title: 'Taschen',
        products: [
          {
            id: 'satteltasche-mini',
            name: 'WEST BIKING Mini-Satteltasche',
            description: 'Für Schlauch, Reifenheber und Multitool – das Pannenset unterm Sattel.',
            url: `${ALI}_c3k6mQcx`,
          },
          {
            id: 'oberrohrtasche-westbiking',
            name: 'WEST BIKING Oberrohrtasche',
            description: 'Riegel, Gels und Schlüssel griffbereit auf dem Oberrohr.',
            url: `${ALI}_c4NTP1lt`,
          },
          {
            id: 'oberrohrtasche-rhinowalk',
            name: 'Rhinowalk Oberrohrtasche 1 l, wasserdicht',
            description: 'Wasserdicht und groß genug fürs Handy – für Langstrecke und Regentage.',
            url: `${ALI}_c4mjmNYp`,
          },
          {
            id: 'rahmentasche-rhinowalk',
            name: 'Rhinowalk Rahmentasche 2,1–2,7 l',
            description: 'Sitzt im Rahmendreieck – Stauraum fürs Bikepacking, ohne dass das Rad hecklastig wird.',
            url: `${ALI}_c4Kaw3nJ`,
            variant: 'Größe passend zum Rahmendreieck',
          },
          {
            id: 'satteltasche-gross',
            name: 'Wasserdichte Satteltasche 10/13 l',
            description: 'Große Bikepacking-Tasche für Wechselkleidung und Schlafsack auf Mehrtagestouren.',
            url: `${ALI}_c3XhZWCd`,
            variant: '10 l oder 13 l',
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
          },
          {
            id: 'trinkflasche-thinkrider',
            name: 'ThinkRider Trinkflasche 620/750 ml',
            description: 'Radflasche in zwei Größen.',
            url: `${ALI}_c3QMBSHH`,
            variant: '620 ml oder 750 ml',
          },
          {
            id: 'aero-flaschenhalter',
            name: 'ThinkRider Aero-Flasche mit Halter',
            description: 'Schmale Flasche, die sich ans Unterrohr schmiegt – für Aero-Räder, Zeitfahren und Triathlon.',
            url: `${ALI}_c4pnrm3p`,
          },
        ],
      },
    ],
  },
  {
    id: 'bekleidung',
    label: 'Bekleidung',
    intro: 'Vom Sommer bis zum Winter sortiert.',
    promo: true,
    sections: [
      {
        id: 'schuhe',
        title: 'Schuhe & Pedale',
        intro: 'Schuh und Pedal müssen zusammenpassen: SPD-SL fürs Rennrad, SPD fürs Gravelbike.',
        products: [
          {
            id: 'rennradschuhe-spd-sl',
            name: 'Rennradschuhe SPD-SL',
            description: 'Steife Sohle für die Kraftübertragung. Passen zu den SPD-SL-Pedalen daneben.',
            url: `${ALI}_c33t9Ogx`,
            badge: 'top',
          },
          {
            id: 'pedale-spd-sl',
            name: 'ONIRII SPD-SL-Pedale 190 g',
            description: 'Leichte Klickpedale fürs Rennrad für SPD-SL-Cleats.',
            url: `${ALI}_c3eOEH3z`,
          },
          {
            id: 'gravelschuhe-spd',
            name: 'Gravelschuhe SPD',
            description: 'Mit Profilsohle, damit du auch mal schieben oder laufen kannst. Brauchen SPD-Pedale.',
            url: `${ALI}_c4sdG4aP`,
          },
        ],
      },
      {
        id: 'oberteile',
        title: 'Trikots & Jacken',
        products: [
          {
            id: 'lameda-trikot-ac',
            name: 'LAMEDA A×C Trikot (Unisex)',
            description: 'Leichtes Trikot für warme Tage.',
            url: `${COLLABS}pg5ykn`,
          },
          {
            id: 'lameda-windweste',
            name: 'LAMEDA Windweste',
            description: 'Hält den Oberkörper bei Abfahrten und kühlen Morgen warm, passt gefaltet in die Trikottasche.',
            url: `${COLLABS}nn8cev`,
            tags: 'Gilet Herbst Frühjahr',
          },
          {
            id: 'lameda-windjacke',
            name: 'LAMEDA Windjacke (Herren)',
            description: 'Leichte Jacke gegen Wind in der Übergangszeit.',
            url: `${COLLABS}w01ttr`,
            tags: 'Herbst Frühjahr Regen',
          },
          {
            id: 'lameda-phantom',
            name: 'LAMEDA Phantom Langarmtrikot',
            description: 'Langarmtrikot für Frühjahr und Herbst.',
            url: `${COLLABS}baxjk6`,
          },
          {
            id: 'lameda-thermotrikot',
            name: 'LAMEDA Thermo-Trikot',
            description: 'Langarm mit wärmender Innenseite für kalte Tage.',
            url: `${COLLABS}0d0vtk`,
            tags: 'Winter kalt warm',
          },
        ],
      },
      {
        id: 'hosen',
        title: 'Hosen',
        products: [
          {
            id: 'lameda-traegerhose-herren',
            name: 'LAMEDA Trägerhose kurz (Herren)',
            description: 'Kurze Trägerhose mit Sitzpolster für die warme Saison.',
            url: `${COLLABS}06lcge`,
          },
          {
            id: 'lameda-traegerhose-damen',
            name: 'LAMEDA Basic-Trägerhose kurz (Damen)',
            description: 'Kurze Trägerhose mit Sitzpolster, geschnitten für Frauen.',
            url: `${COLLABS}m3zq1n`,
          },
          {
            id: 'lameda-thermohose-herren',
            name: 'LAMEDA Thermo-Radhose lang (Herren)',
            description: 'Lange Thermo-Radhose für kühle Tage.',
            url: `${COLLABS}n8h2ay`,
            tags: 'Winter kalt warm',
          },
          {
            id: 'lameda-thermo-traegerhose',
            name: 'LAMEDA Thermo-Trägerhose lang',
            description: 'Lange Trägerhose mit Thermofutter – die Hose für den Winter.',
            url: `${COLLABS}ubjt8a`,
            tags: 'Winter kalt warm',
          },
        ],
      },
      {
        id: 'accessoires',
        title: 'Accessoires',
        products: [
          {
            id: 'aero-sonnenbrille',
            name: 'KAPVOE Rad-Sonnenbrille',
            description: 'Große Scheibe gegen Wind, Insekten und Sonne.',
            url: `${ALI}_c38yCb6n`,
            tags: 'Brille',
          },
          {
            id: 'lameda-socken',
            name: 'LAMEDA Radsocken',
            description: 'Radsocken für jede Jahreszeit.',
            url: `${COLLABS}0ca5z8`,
          },
          {
            id: 'lameda-handschuhe',
            name: 'LAMEDA Fleece-Handschuhe',
            description: 'Gefütterte Langfinger-Handschuhe für kalte Tage.',
            url: `${COLLABS}iipfi2`,
            tags: 'Winter kalt warm',
          },
          {
            id: 'lameda-ueberschuhe',
            name: 'LAMEDA Überschuhe, warm',
            description: 'Halten die Füße warm und trocken.',
            url: `${COLLABS}e6mxuu`,
            tags: 'Winter kalt',
          },
          {
            id: 'ueberschuhe-winter',
            name: 'YKYWBIKE Winter-Überschuhe',
            description: 'Dicke Überschuhe für Temperaturen um 0 °C.',
            url: `${ALI}_c2RxNDLd`,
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
  url: 'https://www.lameda.cc/PELARO15',
  /** Produktbilder aus cdn/shop/ für die Collage */
  images: ['lameda-thermotrikot', 'lameda-windweste', 'lameda-thermo-traegerhose'],
}
