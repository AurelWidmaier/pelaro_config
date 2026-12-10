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
  /** LAMEDA-Banner über der Kategorie zeigen */
  promo?: boolean
}

export const shopImage = (product: ShopProduct) => `${ASSET_BASE}/shop/${product.id}.webp`

const ALI = 'https://s.click.aliexpress.com/e/'
const COLLABS = 'https://collabs.shop/'

/**
 * LAMEDA-Produkte ohne eigenen Collabs-Link: Produktseite mit der Partner-ID,
 * auf die auch lameda.cc/PELARO15 weiterleitet (dt_id).
 */
const lamedaProduct = (handle: string) => `https://www.lameda.cc/products/${handle}?dt_id=3644132`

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
            price: 805.39,
          },
          {
            id: 'rahmen-velobuild-gravel',
            name: 'Velobuild Carbon-Aero-Gravelrahmen',
            description: 'Rahmen, Gabel und Sattelstütze im Set – Basis für ein schnelles Race-Gravelbike.',
            url: `${ALI}_c3ks2nLV`,
            price: 645.99,
          },
          {
            id: 'rahmen-velobuild-tt',
            name: 'Velobuild Carbon-Zeitfahrrahmen',
            description: 'Rahmenset für Zeitfahren und Triathlon.',
            url: `${ALI}_c3P7smqP`,
            price: 1447.99,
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
            price: 529.69,
          },
          {
            id: 'ltwoo-erx',
            name: 'LTWOO eRX 2x12 (3. Generation)',
            description: 'Elektronische Gruppe mit hydraulischen Scheibenbremsen und Carbon-Hebeln.',
            url: `${ALI}_c3LvnRmv`,
            price: 725.99,
          },
          {
            id: 'shimano-105-kurbel',
            name: 'Shimano 105 Kurbel FC-R7100 2x12',
            description: 'Zwei Kettenblätter, 12-fach, für Innenlager mit 24-mm-Achse (Hollowtech II).',
            url: `${ALI}_c2zM0V0X`,
            badge: 'konfigurator',
            price: 93.69,
          },
          {
            id: 'shimano-105-kassette',
            name: 'Shimano 105 Kassette 12-fach',
            description: '12-fach-Kassette aus der 105-Gruppe.',
            url: `${ALI}_c3LRb6GT`,
            variant: '11-34T oder passend zu deiner Gruppe',
            price: 35.39,
          },
          {
            id: 'shimano-kette-m7100',
            name: 'Shimano CN-M7100 Kette 12-fach',
            description: '126 Glieder – lang genug für Rennrad und Gravel, wird beim Aufbau auf Länge gekürzt.',
            url: `${ALI}_c41qLQxh`,
            badge: 'konfigurator',
            price: 28.39,
          },
          {
            id: 'schaltroellchen-keramik',
            name: 'Oversized-Schaltröllchen mit Keramiklagern',
            description: 'Tuning fürs Schaltwerk: Größere Röllchen mit Keramiklagern laufen leichter.',
            url: `${ALI}_c3G8yqiL`,
            variant: 'Modell deines Schaltwerks',
            price: 69.69,
          },
        ],
      },
      {
        id: 'laufraeder',
        title: 'Laufräder',
        products: [
          {
            id: 'laufraeder-elitewheels-ent50',
            name: 'Elitewheels ENT 2.0 Disc, 50 mm',
            description: 'Allround-Aero-Laufräder mit 50 mm Felgenhöhe – schnell auf der Ebene, gut im Wind.',
            url: `${ALI}_c3gD2nIz`,
            badge: 'top',
            price: 364.69,
          },
          {
            id: 'laufraeder-elitewheels-82',
            name: 'Elitewheels Carbon-Laufradsatz 38–60 mm',
            description: 'Felgenhöhe wählbar: 38 mm für Berge und Wind, bis 60 mm für schnelle Flachstrecken und Triathlon.',
            url: `${ALI}_c44eKuHd`,
            badge: 'preis',
            price: 350.39,
          },
          {
            id: 'laufraeder-elitewheels-pro-gravel',
            name: 'Elitewheels Gravel Pro, 35 mm',
            description: 'Carbon-Gravellaufräder mit 35 mm Felgenhöhe und breiter Felge für dicke Reifen.',
            url: `${ALI}_c3Oo6Ztv`,
            price: 406.39,
          },
          {
            id: 'laufraeder-elitewheels-slr-gravel',
            name: 'Elitewheels SLR Gravel, 35 mm',
            description: 'Unser Favorit fürs Gravelbike: leichter Carbon-Laufradsatz mit Keramiklagern.',
            url: `${ALI}_c3joH2HR`,
            badge: 'top',
            price: 450.69,
          },
        ],
      },
      {
        id: 'cockpit',
        title: 'Cockpit & Sattel',
        products: [
          {
            id: 'lenker-spcycle-integriert',
            name: 'Spcycle HB-068 Carbon-Integrallenker',
            description: 'Integrallenker fürs Gravelbike, alle Leitungen laufen innen.',
            url: `${ALI}_c4VWoVzN`,
            tags: 'Gravel Lenker',
            price: 137.99,
          },
          {
            id: 'lenker-spcycle-auflieger',
            name: 'Spcycle HB-068 mit Aufliegern',
            description: 'Derselbe Integrallenker mit fest montierten Aufliegern – für lange Solo-Kilometer und Ultra-Rennen.',
            url: `${ALI}_c4eutVZz`,
            tags: 'Gravel Lenker Aerobar',
            price: 385.39,
          },
          {
            id: 'aufsatzlenker-clip-on',
            name: 'RIDERACE Clip-on-Aufsatzlenker',
            description: 'Auflieger zum Nachrüsten – Aero-Position ohne eigenes Zeitfahrrad.',
            url: `${ALI}_c4d1s0xH`,
            tags: 'Aerobar Triathlon Zeitfahren',
            price: 18.39,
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
            price: 60.99,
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
            name: 'Magene C606 V2 mit Touchscreen',
            description: 'Großer Touchscreen, Navigation und Strava-Live-Segmente.',
            url: `${ALI}_c32Mo4s1`,
            badge: 'top',
            price: 164.99,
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
            tags: 'Herzfrequenz Puls',
            badge: 'preis',
            price: 28.59,
          },
          {
            id: 'geoid-powermeter-kurbel',
            name: 'GEOID PM500 Powermeter-Kurbel',
            description: 'Kurbel mit eingebautem Leistungsmesser für Innenlager mit 24-mm-Achse.',
            url: `${ALI}_c4ewHIFL`,
            tags: 'Wattmessung Watt',
            price: 164.99,
          },
          {
            id: 'magene-p515-powermeter',
            name: 'Magene PES P515 Powermeter-Kurbel',
            description: 'Kurbel mit integriertem Leistungsmesser von Magene.',
            url: `${ALI}_c38azofL`,
            tags: 'Wattmessung Watt',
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
            name: 'ThinkRider X2Max Smart-Trainer',
            description: 'Direktantriebs-Rolle für Zwift, MyWhoosh & Co. – unser Preis-Leistungs-Tipp.',
            url: `${ALI}_c3rh0olV`,
            tags: 'Rolle Rollentrainer Winter Zwift',
            badge: 'top',
            price: 313.99,
          },
          {
            id: 'thinkrider-xxpro',
            name: 'ThinkRider XXPRO Smart-Trainer',
            description: 'Die stärkere Rolle für ambitioniertes Training und harte Intervalle.',
            url: `${ALI}_c34uittV`,
            tags: 'Rolle Rollentrainer Winter Zwift',
            price: 483.99,
          },
          {
            id: 'trainingsmatte',
            name: 'Trainingsmatte für die Rolle',
            description: 'Kommt unter die Rolle: schützt den Boden vor Schweiß und dämpft Geräusche.',
            url: `${ALI}_c4CLjNV7`,
            tags: 'Rolle Winter',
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
            name: 'ROCKBROS Multitool 16 in 1',
            description: 'Inbus, Torx und mehr im Taschenformat für kleine Reparaturen unterwegs.',
            url: `${ALI}_c4WNtdnN`,
            price: 5.59,
          },
          {
            id: 'tpu-schlauch',
            name: 'RideNow TPU-Schlauch (24 g)',
            description: 'Ultraleichter Ersatzschlauch, der klein gefaltet in jede Satteltasche passt.',
            url: `${ALI}_c3KM2iTD`,
            variant: 'Reifenbreite und Ventillänge passend zur Felge',
            tags: 'Panne Reifen platt',
            badge: 'top',
            price: 8.89,
          },
          {
            id: 'co2-pumpe',
            name: 'ThinkRider CO2-Pumpe mit Kartuschen',
            description: 'Reifen in Sekunden voll – leicht und klein für die Trikottasche.',
            url: `${ALI}_c3erRMcx`,
            tags: 'Luftpumpe Panne',
            price: 14.19,
          },
          {
            id: 'elektrische-minipumpe',
            name: 'Elektrische Mini-Pumpe',
            description: 'Akku-Pumpe im Taschenformat: kein Pumpen von Hand und keine leeren Kartuschen.',
            url: `${ALI}_c45l1yzR`,
            tags: 'Luftpumpe Panne',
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
            name: 'WEST BIKING Mini-Satteltasche',
            description: 'Für Schlauch, Reifenheber und Multitool – das Pannenset unterm Sattel.',
            url: `${ALI}_c3k6mQcx`,
            price: 8.39,
          },
          {
            id: 'oberrohrtasche-westbiking',
            name: 'WEST BIKING Oberrohrtasche',
            description: 'Riegel, Gels und Schlüssel griffbereit auf dem Oberrohr.',
            url: `${ALI}_c4NTP1lt`,
            price: 27.39,
          },
          {
            id: 'oberrohrtasche-rhinowalk',
            name: 'Rhinowalk Oberrohrtasche 1 l, wasserdicht',
            description: 'Wasserdicht und groß genug fürs Handy – für Langstrecke und Regentage.',
            url: `${ALI}_c4mjmNYp`,
            price: 22.39,
          },
          {
            id: 'satteltasche-gross',
            name: 'Wasserdichte Satteltasche 10/13 l',
            description: 'Große Bikepacking-Tasche für Wechselkleidung und Schlafsack auf Mehrtagestouren.',
            url: `${ALI}_c3XhZWCd`,
            variant: '10 l oder 13 l',
            price: 25.19,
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
            name: 'ThinkRider Trinkflasche 620/750 ml',
            description: 'Radflasche in zwei Größen.',
            url: `${ALI}_c3QMBSHH`,
            variant: '620 ml oder 750 ml',
            price: 5.49,
          },
          {
            id: 'aero-flaschenhalter',
            name: 'ThinkRider Aero-Flasche mit Halter',
            description: 'Schmale Flasche, die sich ans Unterrohr schmiegt – für Aero-Räder, Zeitfahren und Triathlon.',
            url: `${ALI}_c4pnrm3p`,
            price: 16.49,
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
            price: 50.99,
          },
          {
            id: 'pedale-spd-sl',
            name: 'ONIRII SPD-SL-Pedale 190 g',
            description: 'Leichte Klickpedale fürs Rennrad für SPD-SL-Cleats.',
            url: `${ALI}_c3eOEH3z`,
            price: 50.39,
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
            id: 'lameda-baselayer-damen',
            name: 'LAMEDA Lightweave Unterhemd (Damen)',
            description: 'Ultraleichtes Funktionsunterhemd mit Mesh – kommt unters Trikot und hält trocken.',
            url: lamedaProduct('lightweave-women-base-layer-long-sleeve-white'),
            price: 28.95,
            tags: 'Baselayer Unterhemd Funktionsshirt Unterwäsche Damen Frauen women langarm',
          },
          {
            id: 'lameda-kurzarmtrikot-herren',
            name: 'LAMEDA Summit Ride Kurzarmtrikot (Herren)',
            description: 'Eng geschnittenes Sommertrikot aus recyceltem Garn.',
            url: lamedaProduct('summit-ride-men-cycling-jersey-cloud'),
            price: 42.95,
            tags: 'Trikot Jersey Radtrikot Oberteil kurzarm Sommer Herren Männer men',
          },
          {
            id: 'lameda-kurzarmtrikot-damen',
            name: 'LAMEDA Basic Kurzarmtrikot (Damen)',
            description: 'Leichtes Sommertrikot für Frauen mit rutschfestem Saum und Reflektoren.',
            url: lamedaProduct('basic-level-woman-jersey-2025ssxx483-yellow'),
            price: 52.95,
            tags: 'Trikot Jersey Radtrikot Oberteil kurzarm Sommer Damen Frauen women',
          },
          {
            id: 'lameda-trikot-ac',
            name: 'LAMEDA A×C Langarmtrikot (Herren)',
            description: 'Leichtes Langarmtrikot für kühle Sommermorgen und die Übergangszeit.',
            url: `${COLLABS}pg5ykn`,
            price: 60.95,
            tags: 'Trikot Jersey Radtrikot Oberteil langarm Herbst Frühjahr Herren Männer men',
          },
          {
            id: 'lameda-langarmtrikot-damen',
            name: 'LAMEDA Wind Chaser Langarmtrikot (Damen)',
            description: 'Langarmtrikot für Frauen, schnell trocknend – für Frühjahr und Herbst.',
            url: lamedaProduct('wind-chaser-womens-jersey-long-sleeves-cream'),
            price: 58.95,
            tags: 'Trikot Jersey Radtrikot Oberteil langarm Herbst Frühjahr Damen Frauen women',
          },
          {
            id: 'lameda-windweste',
            name: 'LAMEDA Pulse Windweste (Herren)',
            description: 'Hält den Oberkörper bei Abfahrten und kühlen Morgen warm, passt gefaltet in die Trikottasche.',
            url: `${COLLABS}nn8cev`,
            price: 55.95,
            tags: 'Weste Windweste Gilet vest ärmellos Herbst Frühjahr Herren men',
          },
          {
            id: 'lameda-windjacke',
            name: 'LAMEDA Breeze Windjacke (Herren)',
            description: 'Leichte Jacke gegen Wind in der Übergangszeit.',
            url: `${COLLABS}w01ttr`,
            price: 69.95,
            tags: 'Jacke Windjacke Windbreaker jacket Herbst Frühjahr Regen Herren men',
          },
          {
            id: 'lameda-thermotrikot',
            name: 'LAMEDA Phantom Thermo-Trikot (Herren)',
            description: 'Langarmtrikot mit Fleece-Innenseite für kalte Tage.',
            url: `${COLLABS}0d0vtk`,
            price: 79.95,
            tags: 'Trikot Jersey Radtrikot Oberteil langarm Thermo Fleece Winter kalt warm Herren men',
          },
          {
            id: 'lameda-jacke-herren',
            name: 'LAMEDA Demeanour Jacke (Herren)',
            description: 'Winddichte Radjacke für kühle Tage von 0 bis 15 °C.',
            url: lamedaProduct('demeanour-mens-jacket-green'),
            price: 65.95,
            tags: 'Jacke Winterjacke Thermojacke jacket winddicht Winter kalt warm Herren men',
          },
        ],
      },
      {
        id: 'hosen',
        title: 'Hosen',
        products: [
          {
            id: 'lameda-traegerhose-herren',
            name: 'LAMEDA Trägerhose kurz (Herren, Jubiläumsedition)',
            description: 'Kurze Trägerhose mit Sitzpolster für die warme Saison.',
            url: `${COLLABS}06lcge`,
            price: 64.95,
            tags: 'Trägerhose Radhose Hose bib bibs shorts kurz Sitzpolster Polster Sommer Herren Männer men',
          },
          {
            id: 'lameda-traegerhose-damen',
            name: 'LAMEDA Basic-Trägerhose kurz (Damen)',
            description: 'Kurze Trägerhose mit Sitzpolster, geschnitten für Frauen.',
            url: `${COLLABS}m3zq1n`,
            price: 75.95,
            tags: 'Trägerhose Radhose Hose bib bibs shorts kurz Sitzpolster Polster Sommer Damen Frauen women',
          },
          {
            id: 'lameda-thermohose-herren',
            name: 'LAMEDA Thermo-Radhose lang (Herren)',
            description: 'Lange Thermo-Radhose ohne Träger für kühle Tage.',
            url: `${COLLABS}n8h2ay`,
            price: 60.95,
            tags: 'Radhose Hose tights lang Thermohose Winterhose Sitzpolster Winter kalt warm Herren men',
          },
          {
            id: 'lameda-thermo-traegerhose',
            name: 'LAMEDA Thermo-Trägerhose lang (Herren)',
            description: 'Lange Trägerhose mit Thermofutter – die Hose für den Winter.',
            url: `${COLLABS}ubjt8a`,
            price: 65.95,
            tags: 'Trägerhose Radhose Hose bib bibs tights lang Thermohose Winterhose Sitzpolster Winter kalt warm Herren Männer men',
          },
          {
            id: 'lameda-thermo-traegerhose-damen',
            name: 'LAMEDA Basic Thermo-Trägerhose lang (Damen)',
            description: 'Lange Trägerhose für Frauen für kühles Wetter um 10 bis 15 °C.',
            url: lamedaProduct('basic-thermal-womens-bib-tights-t462-black'),
            price: 64.95,
            tags: 'Trägerhose Radhose Hose bib bibs tights lang Thermohose Winterhose Sitzpolster Herbst Winter kalt Damen Frauen women',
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
            price: 37.99,
            tags: 'Brille Sonnenbrille Radbrille sunglasses',
          },
          {
            id: 'lameda-socken',
            name: 'LAMEDA Radsocken',
            description: 'Radsocken für jede Jahreszeit.',
            url: `${COLLABS}0ca5z8`,
            price: 8.95,
            tags: 'Socken socks Strümpfe',
          },
          {
            id: 'lameda-beinlinge',
            name: 'LAMEDA Beinlinge',
            description: 'Machen aus der kurzen Hose eine lange – für kühle Morgen, die warm werden.',
            url: lamedaProduct('leg-warmer'),
            price: 35.95,
            tags: 'Beinlinge leg warmer Knielinge Herbst Frühjahr',
          },
          {
            id: 'lameda-handschuhe',
            name: 'LAMEDA Fleece-Handschuhe',
            description: 'Gefütterte Langfinger-Handschuhe für kalte Tage.',
            url: `${COLLABS}iipfi2`,
            price: 15.95,
            tags: 'Handschuhe gloves Langfinger Winter kalt warm',
          },
          {
            id: 'lameda-sturmhaube',
            name: 'LAMEDA Thermo-Sturmhaube',
            description: 'Wärmt Kopf, Ohren und Hals unter dem Helm bei 0 bis 15 °C.',
            url: lamedaProduct('thermal-cycling-balaclava'),
            price: 10.95,
            tags: 'Sturmhaube Mütze Balaclava Helmmütze Kopf Winter kalt warm',
          },
          {
            id: 'lameda-ueberschuhe',
            name: 'LAMEDA Überschuhe, warm',
            description: 'Halten die Füße warm und trocken.',
            url: `${COLLABS}e6mxuu`,
            price: 28.95,
            tags: 'Überschuhe shoe cover Füße Winter kalt',
          },
          {
            id: 'ueberschuhe-winter',
            name: 'YKYWBIKE Winter-Überschuhe',
            description: 'Dicke Überschuhe für Temperaturen um 0 °C.',
            url: `${ALI}_c2RxNDLd`,
            price: 30.59,
            tags: 'Überschuhe shoe cover Füße Winter kalt',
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
