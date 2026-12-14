import {
  getConfiguredPrice,
  getConfiguredWeight,
  getExtraParts,
  hasBottomBracketInSet,
  getSelectedVariantOptions,
  type BikeType,
  type CatalogFrame,
  type CatalogGroupset,
  type CatalogWheelset,
  type VariantGroup,
  type VariantSelection,
} from './parts'

/**
 * Standardkomponenten, die zu jedem Bike dazukommen. Preise/Gewichte gelten
 * für das ganze Bike, also z. B. beide Reifen zusammen. Einiges davon ist
 * optional (Sattel, Lenkerband/Griffe, Reifen, Schläuche, Pedale) – siehe
 * getAccessorySlots.
 */
export interface StandardPart {
  id: string
  label: string
  name: string
  /** Menge/Größe als Zusatzinfo, z. B. "2 × 700 × 28C" oder "VR 160 mm · HR 140 mm". */
  detail?: string
  /** Was beim Händler genau auszuwählen ist (Variantennamen des Händlers). */
  shopChoice?: string
  price: number
  /** Fehlt, wenn der Händler kein Gewicht angibt. */
  weight?: number
  /**
   * Gewicht eines Teils aus dem Set, das dieses Teil ersetzt (z. B. das
   * beiliegende Innenlager, das nicht zum Rahmen passt) – wird vom Gesamtgewicht abgezogen.
   */
  weightCredit?: number
  url: string
}

/** Typisches Gewicht eines Innenlagers, das einem Gruppenset beiliegt (BSA, 24 mm). */
const SET_BOTTOM_BRACKET_WEIGHT = 85

/** Ein einzelnes Händlerprodukt mit Preis/Gewicht fürs ganze Bike. */
export interface SimplePart {
  name: string
  price: number
  weight?: number
  url: string
  detail?: string
  /** Was beim Händler genau auszuwählen ist (Variantennamen des Händlers). */
  shopChoice?: string
}

/** Reifen-Option: eine Breite (Gravel) oder ein Modell (MTB), Preis/Gewicht je Reifen. */
export interface TireOption {
  id: string
  label: string
  pricePerTire: number
  weightPerTire?: number
  shopLabel?: string
  /** Reifenbreite in mm; ohne Angabe gilt die ID als Breite (Gravel: „40“, „45“). */
  width?: number
  /** Eigenes Produkt je Option (MTB-Reifenmodelle); sonst gelten Name/Link des Reifens. */
  name?: string
  url?: string
  /** Komplette Händler-Auswahl für diese Option, ersetzt Farbe/shopLabel. */
  shopChoice?: string
}

export interface TireConfig {
  brand: string
  name: string
  url: string
  options: TireOption[]
  /** Farbe beim Händler, z. B. „Black“. */
  shopColor?: string
}

/** Pedale – je nach Bike-Typ wählbar, standardmäßig ohne. */
export interface PedalPart extends SimplePart {
  /** Kurzname für die Auswahl, z. B. „Klickpedale SPD“. */
  label: string
  bikeTypes: BikeType[]
}

/**
 * Pflegbare Daten der Standardkomponenten. Im Admin als Einstellung
 * `standard_parts` gespeichert; fehlt sie, gelten DEFAULT_STANDARD_PARTS.
 */
export interface StandardPartsConfig {
  saddle: SimplePart
  /** Sattel fürs Zeitfahrrad (kurze Nase). */
  timetrialSaddle: SimplePart
  barTape: SimplePart
  /** Griffe fürs MTB (statt Lenkerband). */
  grips: SimplePart
  /** Rennrad-Reifen, Preis/Gewicht für beide Reifen. */
  roadTire: SimplePart
  /** Gravel-Reifen mit wählbarer Breite, Preis/Gewicht je Reifen. */
  gravelTire: TireConfig
  /** MTB-Reifen mit wählbarem Modell, Preis/Gewicht je Reifen. */
  mtbTire: TireConfig
  /** Schläuche, Preis fürs Set, Gewicht je Schlauch. */
  tubes: {
    name: string
    url: string
    price: number
    weightRoad: number
    weightGravel: number
    /** Händler-Varianten (Größe inkl. Stückzahl) für Rennrad und Gravel. */
    shopRoad?: string
    shopGravel?: string
  }
  /** MTB-Schläuche, Preis/Gewicht für beide. */
  mtbTubes: SimplePart
  /** Pedale je ID (z. B. „spd“, „spd-sl“, „flat“). */
  pedals: Record<string, PedalPart>
  /** Bremsscheiben je Größe in mm, Preis/Gewicht je Scheibe. */
  rotors: { name: string; url: string; sizes: Record<string, { price: number; weight: number }> }
  /** Bremsscheiben VR/HR, wenn der Rahmen nichts anderes vorgibt. */
  defaultRotors: [number, number]
  /**
   * Zusätzliches Innenlager je `<rahmen-id>|<schaltgruppen-id>`. Wird nur
   * gebraucht, wenn die Schaltgruppe kein passendes Lager mitbringt.
   */
  bottomBrackets: Record<string, SimplePart>
}

/** KOCEVLO T47 86–92 mm, je nach Kurbelachse. */
const T47_24MM: SimplePart = {
  name: 'KOCEVLO Innenlager T47 86–92 mm',
  detail: 'T47 für 86-mm-Gehäuse, 24-mm-Achse',
  shopChoice: '„86-92 24mm Axle“',
  price: 18.99,
  // geschätzt (Alu-Schalen mit Lagern)
  weight: 95,
  url: 'https://s.click.aliexpress.com/e/_c3MkQtc5',
}
const T47_DUB: SimplePart = {
  ...T47_24MM,
  detail: 'T47 für 86-mm-Gehäuse, 29-mm-Achse (DUB)',
  shopChoice: '„86-92 29mm Axle“',
  price: 18.89,
}

/** Pressfit BB86 mit verschraubten Schalen und 24-mm-Achse (für die ER7). */
const BB86_24MM: SimplePart = {
  name: 'ZTTO Innenlager BB86/92 Thread Lock',
  detail: 'Pressfit BB86, verschraubte Schalen, 24-mm-Achse',
  shopChoice: '„BB86-24TL“',
  price: 17.99,
  // geschätzt
  weight: 100,
  url: 'https://s.click.aliexpress.com/e/_c3kjIqwv',
}

/** BSA-Gewinde 68 mm für Shimano-Kurbeln mit 24-mm-Achse. */
const BSA_24MM: SimplePart = {
  name: 'Shimano SM-BBR60 Innenlager BSA',
  detail: 'BSA-Gewinde, 68 mm, 24-mm-Achse (Hollowtech II)',
  shopChoice: 'Gehäusebreite „68 mm“',
  price: 14.99,
  weight: 77,
  url: 'https://www.awin1.com/cread.php?awinmid=117233&awinaffid=3187850&ued=https%3A%2F%2Fwww.bike-components.com%2Fde-de%2Fp%2Fultegra-fc-cx70-105-innenlager-sm-bbr60-hollowtech-ii-35878',
}

export const DEFAULT_STANDARD_PARTS: StandardPartsConfig = {
  saddle: {
    name: 'RYET Carbon-Sattel',
    price: 28.79,
    // Händler nennt kein Gewicht für die Variante; Käufer messen 108–132 g
    weight: 120,
    url: 'https://s.click.aliexpress.com/e/_c3sSX8lL',
    shopChoice: '„EVA Finish“ (135 mm breit)',
  },
  timetrialSaddle: {
    name: 'BALUGOE TT-Sattel 240 × 125 mm',
    price: 30.99,
    // geschätzt: Nylon-Schale mit Stahlstreben
    weight: 260,
    url: 'https://s.click.aliexpress.com/e/_c3jbzKw9',
    shopChoice: '„Nylon“ (runde 7-mm-Streben passen in jede Klemmung)',
  },
  barTape: {
    name: 'BUCKLOS Lenkerband',
    price: 6.59,
    weight: 75,
    url: 'https://s.click.aliexpress.com/e/_c33BMsXn',
    shopChoice: 'Farbe nach Wunsch, z. B. „Black“',
  },
  grips: {
    name: 'Lock-on-Griffe (ODI-Stil)',
    detail: '22,2 mm, 135 mm lang, mit Klemmringen',
    price: 5.29,
    // geschätzt: Paar inkl. Alu-Klemmringe
    weight: 120,
    url: 'https://s.click.aliexpress.com/e/_c4bO1QN7',
    shopChoice: '„Black OG-10“ – Klemmschrauben auf Carbon nur mit 2–3 Nm',
  },
  roadTire: {
    name: 'Continental Grand Prix',
    detail: '2 Stück, 700 × 28C',
    shopChoice: '„700x28 Tube type“ (schwarz), Menge 2',
    price: 2 * 28.39,
    weight: 2 * 360,
    url: 'https://s.click.aliexpress.com/e/_c2I9HvhX',
  },
  gravelTire: {
    brand: 'Continental',
    name: 'Continental Terra Trail',
    url: 'https://s.click.aliexpress.com/e/_c3UiXXvX',
    shopColor: 'Black',
    options: [
      { id: '40', label: '700 × 40C', pricePerTire: 40.39, weightPerTire: 460, shopLabel: '700x40c' },
      // Conti: 515 g (Brownwall) bis 535 g (Black)
      { id: '45', label: '700 × 45C', pricePerTire: 38.19, weightPerTire: 525, shopLabel: '700x45c' },
    ],
  },
  mtbTire: {
    brand: 'Maxxis',
    name: 'Maxxis MTB-Reifen 29 × 2,25"',
    url: 'https://s.click.aliexpress.com/e/_c34K2aaz',
    options: [
      {
        id: 'rekon-race',
        label: 'Rekon Race EXO (Allround)',
        name: 'Maxxis Rekon Race EXO 29 × 2,25"',
        url: 'https://s.click.aliexpress.com/e/_c34K2aaz',
        // Doppelpack 72,69 €
        pricePerTire: 72.69 / 2,
        // geschätzt für die Drahtreifen-Version
        weightPerTire: 800,
        width: 57,
        shopChoice: '„2PCS 29X2.25“, Menge 1 (oder „2PCS 29X2.25 b“ mit brauner Flanke)',
      },
      {
        id: 'aspen-st',
        label: 'Aspen ST (leicht, schnell rollend)',
        name: 'Maxxis Aspen ST 29 × 2,25"',
        url: 'https://s.click.aliexpress.com/e/_c3P35YVT',
        pricePerTire: 48.39,
        // geschätzt für die Faltreifen-Version mit 120 TPI
        weightPerTire: 640,
        width: 57,
        shopChoice: '„29x2.25 nomal 120TPI“, Menge 2 – nicht 2.40, die passen nicht in den Rahmen',
      },
    ],
  },
  tubes: {
    name: 'Ridenow 700C TPU-Schläuche',
    url: 'https://s.click.aliexpress.com/e/_c3BJpVR3',
    price: 20.39,
    weightRoad: 24,
    weightGravel: 45,
    shopRoad: '24g 700x18-28C 2pc',
    shopGravel: '45g 700x32-47C 2pc',
  },
  mtbTubes: {
    name: 'CYCLAMI 29" TPU-Schläuche',
    detail: '2 Stück, 29", Presta 45 mm',
    // 2 × Einzelschlauch ist günstiger als der Doppelpack (17,79 €)
    price: 2 * 7.99,
    // geschätzt, ca. 95 g je Schlauch
    weight: 2 * 95,
    url: 'https://s.click.aliexpress.com/e/_c3cLUptf',
    shopChoice: '„Presta Valve“ · „29 45mm 1pc“, Menge 2',
  },
  pedals: {
    flat: {
      label: 'Flatpedale',
      name: 'BUCKLOS Nylon-Flatpedale',
      detail: 'Plattformpedale, DU-Lager, für normale Schuhe',
      price: 10.19,
      // geschätzt (Händler nennt kein Gewicht)
      weight: 320,
      url: 'https://s.click.aliexpress.com/e/_c4LsAv9J',
      shopChoice: 'Farbe nach Wunsch, z. B. „Black“',
      bikeTypes: ['hardtail-mtb'],
    },
    spd: {
      label: 'Klickpedale SPD',
      name: 'RACEWORK X-M8100 SPD-Pedale',
      detail: 'Shimano-SPD-kompatibel, Cleats dabei – für Schuhe mit Profilsohle',
      price: 18.89,
      // geschätzt (Händler nennt kein Gewicht, Shimano M8100 wiegt 310 g)
      weight: 340,
      url: 'https://s.click.aliexpress.com/e/_c2wV7jOZ',
      shopChoice: '„Silver“ oder „Gold“',
      bikeTypes: ['rennrad', 'gravel', 'timetrial', 'hardtail-mtb'],
    },
    'spd-sl': {
      label: 'Rennrad-Klickpedale SPD-SL',
      name: 'ROCKBROS Carbon-Rennradpedale',
      detail: 'SPD-SL-kompatibel, Titanachse, Cleats dabei',
      price: 60.69,
      // Käufer wiegen 177–178 g fürs Paar
      weight: 180,
      url: 'https://s.click.aliexpress.com/e/_c4Dm2kHx',
      shopChoice: 'einzige Variante',
      bikeTypes: ['rennrad', 'timetrial'],
    },
  },
  rotors: {
    name: 'ZRACE Bremsscheiben Center Lock',
    url: 'https://s.click.aliexpress.com/e/_c3afRncd',
    sizes: {
      '140': { price: 11, weight: 121 },
      '160': { price: 7.89, weight: 143 },
      '180': { price: 14, weight: 160 },
      '203': { price: 15, weight: 190 },
    },
  },
  defaultRotors: [160, 160],
  // Die ER7 hat ein BSA-24-Lager im Set, GRT12 und R9 wahlweise BSA, BB86/92,
  // PF30 oder BB30. Der BXT Pro-145 hat T47 mit 86 mm breitem Gehäuse – dafür
  // kommt ein T47-Lager für 86–92 mm dazu (24-mm-Achse für die ER7, DUB für GRT12/R9).
  // T47-Lager für 68/73 mm (z. B. ZRACE ZR-T47) passen dort nicht.
  bottomBrackets: {
    'frame-bxt-pro-145|groupset-ltwoo-er7': T47_24MM,
    'frame-bxt-pro-145|groupset-ltwoo-grt12': T47_DUB,
    'frame-bxt-pro-145|groupset-ltwoo-r9': T47_DUB,
    // Velobuild VB-R-268: Pressfit BB86. Die R9 bringt ein BB86-Lager im Set mit,
    // die ER7 nur ein BSA-Lager – dafür ein BB86-Lager mit 24-mm-Achse.
    'frame-velobuild-vb-r-268|groupset-ltwoo-er7': BB86_24MM,
    // Velobuild VB-R-177: ebenfalls BB86
    'frame-velobuild-vb-r-177|groupset-ltwoo-er7': BB86_24MM,
    // Velobuild VB-R-368, VB-R-066, GF-003, Impulse, VB-TT-023: T47 86 mm
    'frame-velobuild-gf-003|groupset-ltwoo-er7': T47_24MM,
    'frame-velobuild-gf-003|groupset-ltwoo-r9': T47_DUB,
    'frame-velobuild-gf-003|groupset-ltwoo-grt12': T47_DUB,
    'frame-velobuild-vb-r-368|groupset-ltwoo-er7': T47_24MM,
    'frame-velobuild-vb-r-368|groupset-ltwoo-r9': T47_DUB,
    'frame-velobuild-vb-r-368|groupset-ltwoo-grt12': T47_DUB,
    'frame-velobuild-vb-r-066|groupset-ltwoo-er7': T47_24MM,
    'frame-velobuild-vb-r-066|groupset-ltwoo-r9': T47_DUB,
    'frame-velobuild-vb-r-066|groupset-ltwoo-grt12': T47_DUB,
    'frame-velobuild-impulse|groupset-ltwoo-grt12': T47_DUB,
    'frame-velobuild-vb-tt-023|groupset-ltwoo-er9-tt': T47_24MM,
    // BXT Triathlon-219: T47 86 mm, Shimano-105-Kurbel mit 24-mm-Achse
    'frame-bxt-tt-219|groupset-ltwoo-er9-tt': T47_24MM,
    // Velobuild VB-M-097: nur T47 – AX12 (BSA/BB92 im Set) und GOLDIX-Kurbel haben 24-mm-Achsen
    'frame-velobuild-vb-m-097|groupset-ltwoo-ax12': T47_24MM,
    'frame-velobuild-vb-m-097|groupset-shimano-deore-m5100': T47_24MM,
    // Shimano 105 R7100: 24-mm-Achse, kein Innenlager im Set – jeder Rennradrahmen braucht eins
    'frame-bxt-pro-145|groupset-shimano-105-r7100': T47_24MM,
    'frame-spcycle-r088|groupset-shimano-105-r7100': BSA_24MM,
    'frame-velobuild-vb-r-268|groupset-shimano-105-r7100': BB86_24MM,
    'frame-velobuild-vb-r-368|groupset-shimano-105-r7100': T47_24MM,
    'frame-velobuild-vb-r-177|groupset-shimano-105-r7100': BB86_24MM,
    'frame-velobuild-vb-r-066|groupset-shimano-105-r7100': T47_24MM,
  },
}

let config: StandardPartsConfig = DEFAULT_STANDARD_PARTS

/** Ersetzt die Standardkomponenten, z. B. durch die Einstellung aus der Datenbank. */
export function applyStandardParts(value: StandardPartsConfig) {
  config = value
}

/** Bike-Typen mit Standardausstattung. */
const SUPPORTED_BIKE_TYPES: BikeType[] = ['rennrad', 'gravel', 'timetrial', 'hardtail-mtb']

/**
 * Kleinteile, die in keiner Herstellerangabe stecken – kommen aufs Gesamtgewicht
 * drauf. Händler wiegen Rahmen nackt (nur Klarlack, ohne Metallteile, Größe M),
 * Sattelstützen ohne Klemmkopf und Laufräder ohne Felgenband. Werte je Bike
 * (Stand 12/2026, nachgerechnet):
 * - Steuersatz 1-1/2" oben und unten: 2 Lager ca. 70 g, Kompressionsring und
 *   Abdeckung ca. 25 g, Expander für den Carbon-Gabelschaft ca. 40 g, Spacer ca. 15 g
 * - Steckachsen 12 × 100 / 12 × 142 mm: ca. 45 + 55 g
 * - Klemmkopf der Sattelstütze (Velobuild: „W/O metal parts“): ca. 45 g
 * - Rahmenschrauben, Kabeleinlässe, Di2-Tüllen, Endkappen, Flat-Mount-Schrauben: ca. 50 g
 * - Lack (Farbe statt Klarlack), größere Rahmengröße, Fertigungstoleranz: 150–200 g –
 *   Herstellerangaben chinesischer Rahmen sind erfahrungsgemäß eher optimistisch
 * Nicht enthalten: Pedale (eigene Auswahl), Flaschenhalter, Computerhalter, Licht.
 * Hydraulikleitungen sind bei allen Gruppen im Set enthalten und dort schon mitgewogen.
 */
export const SMALL_PARTS: Record<BikeType, { label: string; weight: number }[]> = {
  rennrad: [
    { label: 'Steuersatz, Expander, Spacer, Abdeckung', weight: 150 },
    { label: 'Steckachsen vorn und hinten', weight: 100 },
    { label: 'Sattelklemme, Schaltauge', weight: 35 },
    { label: 'Klemmkopf der Sattelstütze', weight: 45 },
    { label: 'Schaltzüge, -hüllen bzw. Kabel', weight: 80 },
    { label: 'Felgenband, Ventile', weight: 40 },
    { label: 'Schrauben, Kabeleinlässe, Endkappen', weight: 50 },
    { label: 'Lack, Rahmengröße und Fertigungstoleranz', weight: 150 },
  ],
  gravel: [
    { label: 'Steuersatz, Expander, Spacer, Abdeckung', weight: 150 },
    { label: 'Steckachsen vorn und hinten', weight: 100 },
    { label: 'Sattelklemme, Schaltauge', weight: 35 },
    { label: 'Klemmkopf der Sattelstütze', weight: 45 },
    { label: 'Schaltzüge, -hüllen bzw. Kabel', weight: 100 },
    { label: 'Felgenband, Ventile', weight: 45 },
    { label: 'Schrauben, Kabeleinlässe, Endkappen', weight: 50 },
    { label: 'Lack, Rahmengröße und Fertigungstoleranz', weight: 150 },
  ],
  // Sattelstützen der TT-Rahmen sind mit Metallteilen angegeben
  timetrial: [
    { label: 'Steuersatz, Expander, Spacer, Abdeckung', weight: 150 },
    { label: 'Steckachsen vorn und hinten', weight: 100 },
    { label: 'Sattelklemme, Schaltauge', weight: 35 },
    { label: 'Kabel und lange Leitungen (innen verlegt)', weight: 120 },
    { label: 'Felgenband, Ventile', weight: 40 },
    { label: 'Schrauben, Aufsatz-Kleinteile, Endkappen', weight: 60 },
    { label: 'Lack, Rahmengröße und Fertigungstoleranz', weight: 200 },
  ],
  // Steuersatz, Steckachse hinten, Schaltauge und Klemme stecken im Rahmengewicht,
  // die Steckachse der Federgabel in deren Gewicht (RockShox wiegt mit Achse)
  'hardtail-mtb': [
    { label: 'Spacer, Kralle, Topcap', weight: 40 },
    { label: 'Klemmkopf der Sattelstütze', weight: 45 },
    { label: 'Schaltzug und -hülle', weight: 60 },
    { label: 'Felgenband, Ventile', weight: 50 },
    { label: 'Schrauben, Endkappen', weight: 30 },
    { label: 'Lack, Rahmengröße und Fertigungstoleranz', weight: 150 },
  ],
}

/** Summe der Kleinteile je Bike-Typ in Gramm. */
export const SMALL_PARTS_WEIGHT = Object.fromEntries(
  Object.entries(SMALL_PARTS).map(([type, items]) => [type, items.reduce((sum, i) => sum + i.weight, 0)]),
) as Record<BikeType, number>

/* ------------------------------- Reifen -------------------------------- */

/** Reifen mit Auswahl (Breite oder Modell) für Gravel und MTB; sonst undefined. */
function tireConfig(bikeType: BikeType | null): { tire: TireConfig; groupId: string; groupLabel: string } | undefined {
  if (bikeType === 'gravel') return { tire: config.gravelTire, groupId: 'tireWidth', groupLabel: 'Reifenbreite' }
  if (bikeType === 'hardtail-mtb') return { tire: config.mtbTire, groupId: 'tireModel', groupLabel: 'Reifen' }
  return undefined
}

/** Reifen als wählbares Teil (Preis/Gewicht für beide Reifen); undefined, wenn es nichts zu wählen gibt. */
export function getTirePart(bikeType: BikeType | null) {
  const choice = tireConfig(bikeType)
  if (!choice) return undefined
  const { tire, groupId, groupLabel } = choice
  return {
    brand: tire.brand,
    name: bikeType === 'hardtail-mtb' ? 'MTB-Reifen' : tire.name,
    url: tire.url,
    price: 2 * (tire.options[0]?.pricePerTire ?? 0),
    variants: [
      {
        id: groupId,
        label: groupLabel,
        options: tire.options.map((o) => ({
          id: o.id,
          label: o.label,
          weight: o.weightPerTire !== undefined ? 2 * o.weightPerTire : undefined,
        })),
      },
    ] as VariantGroup[],
    priceTable: tire.options.map((o) => ({ when: { [groupId]: o.id }, price: 2 * o.pricePerTire })),
  }
}

/** Gravel-Reifen als wählbares Teil – Kurzform für getTirePart('gravel'). */
export function getGravelTire() {
  return getTirePart('gravel')!
}

function selectedTireOption(bikeType: BikeType | null, tireVariants: VariantSelection): TireOption | undefined {
  const choice = tireConfig(bikeType)
  if (!choice) return undefined
  return choice.tire.options.find((o) => o.id === tireVariants[choice.groupId]) ?? choice.tire.options[0]
}

function tireShopChoice(tire: TireConfig, option: TireOption | undefined): string {
  if (option?.shopChoice) return option.shopChoice
  return [tire.shopColor && `„${tire.shopColor}“`, `„${option?.shopLabel ?? option?.label}“`, 'Menge 2']
    .filter(Boolean)
    .join(' · ')
}

/** Ventillänge der Schläuche passend zur Felgenhöhe. */
function valveLength(rimDepth: number | undefined): string {
  if (rimDepth === undefined) return 'Ventil passend zur Felgenhöhe'
  if (rimDepth <= 45) return '65-mm-Ventil'
  if (rimDepth <= 60) return '85-mm-Ventil'
  return '85-mm-Ventil + Ventilverlängerung'
}

/** Ventillänge als Händler-Variante (45, 65 oder 85 mm). */
function shopValve(rimDepth: number | undefined): string {
  if (rimDepth !== undefined && rimDepth > 45) return '„85mm“'
  return '„65mm“'
}

function selectedRim(wheels: CatalogWheelset | undefined, wheelsVariants: VariantSelection) {
  return getSelectedVariantOptions(wheels, wheelsVariants).find(({ group }) => group.id === 'rimDepth')?.option
}

/** Breiteste erlaubte Reifenbreite in mm: Minimum aus Felgen- und Rahmenvorgabe. */
export function getMaxTireWidth(
  frame: CatalogFrame | undefined,
  wheels: CatalogWheelset | undefined,
  wheelsVariants: VariantSelection,
): { max: number; reason: string } | undefined {
  const limits = [
    { max: selectedRim(wheels, wheelsVariants)?.maxTireWidth, reason: wheels?.name },
    { max: frame?.maxTireWidth, reason: frame?.name },
  ].filter((l): l is { max: number; reason: string } => l.max !== undefined && Boolean(l.reason))
  return limits.reduce<{ max: number; reason: string } | undefined>(
    (best, l) => (!best || l.max < best.max ? l : best),
    undefined,
  )
}

const tireWidth = (option: TireOption) => option.width ?? Number(option.id)

/**
 * Reifen, die nicht zu Felge oder Rahmen passen, mit Begründung – sie sind
 * im Konfigurator nicht wählbar: { tireWidth: { '45': 'Grund' } }.
 */
export function getTireDisabled(
  bikeType: BikeType | null,
  frame: CatalogFrame | undefined,
  wheels: CatalogWheelset | undefined,
  wheelsVariants: VariantSelection,
): Record<string, Record<string, string>> {
  const choice = tireConfig(bikeType)
  const limit = getMaxTireWidth(frame, wheels, wheelsVariants)
  if (!choice || !limit) return {}
  const disabled: Record<string, string> = {}
  for (const option of choice.tire.options) {
    if (tireWidth(option) > limit.max) disabled[option.id] = `${limit.reason}: max. ${limit.max} mm`
  }
  return Object.keys(disabled).length > 0 ? { [choice.groupId]: disabled } : {}
}

/**
 * Passt die Reifenauswahl an: Ist der gewählte (oder voreingestellte) Reifen
 * gesperrt, gilt der breiteste noch erlaubte.
 */
export function fitTireVariants(
  bikeType: BikeType | null,
  tireVariants: VariantSelection,
  disabled: Record<string, Record<string, string>>,
): VariantSelection {
  const choice = tireConfig(bikeType)
  const blocked = choice && disabled[choice.groupId]
  if (!choice || !blocked) return tireVariants
  const options = choice.tire.options
  const current = tireVariants[choice.groupId] ?? options[0]?.id
  if (current && !blocked[current]) return tireVariants
  const allowed = options.filter((o) => !blocked[o.id]).sort((a, b) => tireWidth(b) - tireWidth(a))[0]
  return allowed ? { ...tireVariants, [choice.groupId]: allowed.id } : tireVariants
}

/* ------------------------- Optionale Ausstattung ------------------------- */

/** Auswahl der optionalen Teile: { saddle: 'on' | 'off', pedals: 'none' | 'spd' | … }. */
export type AccessorySelection = Record<string, string>

export interface AccessorySlot {
  id: string
  label: string
  options: { id: string; label: string }[]
  defaultId: string
}

const ON_OFF = (offLabel: string) => [
  { id: 'on', label: 'Mit' },
  { id: 'off', label: offLabel },
]

/** Optionale Teile des Bike-Typs – alles, was man weglassen kann, weil man es schon hat. */
export function getAccessorySlots(bikeType: BikeType | null): AccessorySlot[] {
  if (!bikeType || !SUPPORTED_BIKE_TYPES.includes(bikeType)) return []
  const mtb = bikeType === 'hardtail-mtb'
  const pedals = Object.entries(config.pedals ?? {}).filter(([, p]) => p.bikeTypes.includes(bikeType))
  return [
    { id: 'saddle', label: 'Sattel', options: ON_OFF('Ohne – hab ich schon'), defaultId: 'on' },
    mtb
      ? { id: 'grips', label: 'Griffe', options: ON_OFF('Ohne'), defaultId: 'on' }
      : { id: 'bartape', label: 'Lenkerband', options: ON_OFF('Ohne'), defaultId: 'on' },
    { id: 'tires', label: 'Reifen', options: ON_OFF('Ohne – hab ich schon'), defaultId: 'on' },
    { id: 'tubes', label: 'Schläuche', options: ON_OFF('Ohne – fahre tubeless'), defaultId: 'on' },
    ...(pedals.length > 0
      ? [
          {
            id: 'pedals',
            label: 'Pedale',
            options: [{ id: 'none', label: 'Ohne' }, ...pedals.map(([id, p]) => ({ id, label: p.label }))],
            defaultId: 'none',
          },
        ]
      : []),
  ]
}

/** Gewählte Option eines optionalen Teils (ungültige Auswahl fällt auf den Default zurück). */
function accessory(bikeType: BikeType, accessories: AccessorySelection, slotId: string): string | undefined {
  const slot = getAccessorySlots(bikeType).find((s) => s.id === slotId)
  if (!slot) return undefined
  const chosen = accessories[slotId]
  return slot.options.some((o) => o.id === chosen) ? chosen : slot.defaultId
}

/* ------------------------------ Teileliste ------------------------------ */

export interface StandardPartsContext {
  frame?: CatalogFrame
  frameVariants?: VariantSelection
  groupset?: CatalogGroupset
  groupsetVariants?: VariantSelection
  wheels?: CatalogWheelset
  wheelsVariants?: VariantSelection
  tireVariants?: VariantSelection
  accessories?: AccessorySelection
  /** Fürs Gewicht: Sattel, Lenkerband/Griffe, Reifen, Schläuche immer mitnehmen, auch wenn nicht bestellt. */
  allEssentials?: boolean
}

function rotor(size: number) {
  return config.rotors.sizes[String(size)] ?? { price: 0, weight: 0 }
}

export function getStandardParts(
  bikeType: BikeType | null,
  {
    frame,
    frameVariants = {},
    groupset,
    groupsetVariants = {},
    wheels,
    wheelsVariants = {},
    tireVariants = {},
    accessories = {},
    allEssentials = false,
  }: StandardPartsContext = {},
): StandardPart[] {
  if (!bikeType || !SUPPORTED_BIKE_TYPES.includes(bikeType)) return []

  const mtb = bikeType === 'hardtail-mtb'
  const gravel = bikeType === 'gravel'
  const wants = (slotId: string) => allEssentials || accessory(bikeType, accessories, slotId) === 'on'
  const saddle = bikeType === 'timetrial' ? config.timetrialSaddle : config.saddle
  const rim = selectedRim(wheels, wheelsVariants)
  const [front, rear] = frame?.brakeRotors ?? config.defaultRotors
  // Bringt die Schaltgruppe ein zum Rahmen passendes Lager mit, braucht es kein zusätzliches.
  const bottomBracketInSet = hasBottomBracketInSet(groupset, frame)
  const bottomBracket = bottomBracketInSet ? undefined : config.bottomBrackets[`${frame?.id}|${groupset?.id}`]
  const tirePart = getTirePart(bikeType)
  const tireOption = selectedTireOption(bikeType, tireVariants)
  const pedalId = accessory(bikeType, accessories, 'pedals')
  const pedals = pedalId && pedalId !== 'none' ? config.pedals?.[pedalId] : undefined

  const tires: StandardPart | undefined = !wants('tires')
    ? undefined
    : tirePart && tireOption
      ? {
          id: 'tires',
          label: 'Reifen',
          name: tireOption.name ?? tirePart.name,
          detail: mtb ? '2 Stück' : `2 Stück, ${tireOption.label}`,
          shopChoice: tireShopChoice(tireConfig(bikeType)!.tire, tireOption),
          price: getConfiguredPrice(tirePart, tireVariants),
          weight: getConfiguredWeight(tirePart, tireVariants),
          url: tireOption.url ?? tirePart.url,
        }
      : { id: 'tires', label: 'Reifen', ...config.roadTire }

  const tubes: StandardPart | undefined = !wants('tubes')
    ? undefined
    : mtb
      ? { id: 'tubes', label: 'Schläuche', ...config.mtbTubes }
      : {
          id: 'tubes',
          label: 'Schläuche',
          name: config.tubes.name,
          detail: `2 Stück, ${gravel ? 'Gravel 32–47C' : 'Rennrad 18–28C'}, ${valveLength(rim ? Number(rim.id) : undefined)}`,
          price: config.tubes.price,
          weight: 2 * (gravel ? config.tubes.weightGravel : config.tubes.weightRoad),
          url: config.tubes.url,
          shopChoice: [
            '„Presta Valve“',
            `„${gravel ? (config.tubes.shopGravel ?? '') : (config.tubes.shopRoad ?? '')}“`,
            shopValve(rim ? Number(rim.id) : undefined),
          ].join(' · '),
        }

  const parts: (StandardPart | undefined)[] = [
    // Teile, die zum Rahmen gehören, aber nicht dabei sind (z. B. Federgabel, Cockpit)
    ...getExtraParts(frame, frameVariants),
    wants('saddle') ? { id: 'saddle', label: 'Sattel', ...saddle } : undefined,
    mtb
      ? wants('grips') && config.grips
        ? { id: 'grips', label: 'Griffe', ...config.grips }
        : undefined
      : wants('bartape')
        ? { id: 'bartape', label: 'Lenkerband', ...config.barTape }
        : undefined,
    tires,
    tubes,
    // Bringt die Schaltgruppe Bremsscheiben mit, braucht es keine zusätzlichen.
    ...(groupset?.includesRotors
      ? []
      : [
          {
            id: 'rotors',
            label: 'Bremsscheiben',
            name: config.rotors.name,
            detail: `VR ${front} mm · HR ${rear} mm`,
            price: rotor(front).price + rotor(rear).price,
            weight: rotor(front).weight + rotor(rear).weight,
            url: config.rotors.url,
            shopChoice: front === rear ? `„${front}“, Menge 2` : `1 × „${front}“ (VR) und 1 × „${rear}“ (HR)`,
          },
        ]),
    bottomBracket
      ? {
          id: 'bottomBracket',
          label: 'Innenlager',
          ...bottomBracket,
          // Liegt dem Set ein (unpassendes) Innenlager bei, ist es schon im Set-Gewicht enthalten
          weightCredit: /innenlager/i.test(groupset?.specs?.find((s) => s.label === 'Lieferumfang')?.value ?? '')
            ? SET_BOTTOM_BRACKET_WEIGHT
            : undefined,
        }
      : undefined,
    // Nicht im Set enthaltene Teile der Schaltgruppe (z. B. Kurbel, Kassette, Kette)
    ...getExtraParts(groupset, groupsetVariants),
    pedals
      ? {
          id: 'pedals',
          label: 'Pedale',
          name: pedals.name,
          detail: pedals.detail,
          shopChoice: pedals.shopChoice,
          price: pedals.price,
          weight: pedals.weight,
          url: pedals.url,
        }
      : undefined,
  ]
  return parts.filter((p): p is StandardPart => Boolean(p))
}

/* ---------------------------- Gewicht ---------------------------- */

export interface WeightLine {
  label: string
  name?: string
  /** undefined = unbekannt */
  weight?: number
  /** z. B. „nicht bestellt, aber mitgezählt“ */
  note?: string
}

export interface WeightBreakdown {
  lines: WeightLine[]
  total: number
  incomplete: boolean
}

/**
 * Fahrfertiges Gewicht: Rahmen, Schaltgruppe, Laufräder, alle nötigen Anbauteile (Sattel, Reifen …
 * zählen auch, wenn man sie nicht mitbestellt) und Kleinteile. Pedale nur, wenn welche gewählt sind.
 */
export function getWeightBreakdown(
  bikeType: BikeType | null,
  ctx: StandardPartsContext,
): WeightBreakdown {
  const { frame, frameVariants = {}, groupset, groupsetVariants = {}, wheels, wheelsVariants = {} } = ctx
  const lines: WeightLine[] = []
  if (frame) lines.push({ label: 'Rahmenset', name: frame.name, weight: getConfiguredWeight(frame, frameVariants) })
  if (groupset)
    lines.push({ label: 'Schaltgruppe', name: groupset.name, weight: getConfiguredWeight(groupset, groupsetVariants) })
  if (wheels) lines.push({ label: 'Laufräder', name: wheels.name, weight: getConfiguredWeight(wheels, wheelsVariants) })

  const ordered = new Set(getStandardParts(bikeType, ctx).map((p) => p.id))
  const all = getStandardParts(bikeType, { ...ctx, allEssentials: true })
  let credits = 0
  for (const p of all) {
    credits += p.weightCredit ?? 0
    lines.push({
      label: p.label,
      name: p.name,
      weight: p.weight,
      note: ordered.has(p.id) ? undefined : 'nicht bestellt, aber mitgezählt',
    })
  }
  if (credits > 0) lines.push({ label: 'Abzug', name: 'Innenlager liegt dem Set schon bei', weight: -credits })
  if (frame && bikeType && SMALL_PARTS[bikeType]) {
    for (const i of SMALL_PARTS[bikeType]) lines.push({ label: 'Kleinteile (geschätzt)', name: i.label, weight: i.weight })
  }
  return {
    lines,
    total: lines.reduce((sum, l) => sum + (l.weight ?? 0), 0),
    incomplete: lines.some((l) => l.weight === undefined),
  }
}
