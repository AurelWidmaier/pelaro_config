import { ASSET_BASE, LEGACY_ASSET_BASE, partImage } from './assets'
import type { DeliveryInfo } from './landedCost'
import frameRennradAlu from '../assets/parts/frame/frame-rennrad-alu.svg'
import frameGravelAlu from '../assets/parts/frame/frame-gravel-alu.svg'
import frameGravelCarbon from '../assets/parts/frame/frame-gravel-carbon.svg'
import frameRaceGravelAlu from '../assets/parts/frame/frame-race-gravel-alu.svg'
import frameRaceGravelCarbon from '../assets/parts/frame/frame-race-gravel-carbon.svg'
import frameHardtailAlu from '../assets/parts/frame/frame-hardtail-mtb-alu.svg'
import frameHardtailCarbon from '../assets/parts/frame/frame-hardtail-mtb-carbon.svg'
import wheelsAlltag from '../assets/parts/wheels/wheels-alltag.svg'
import wheelsSport from '../assets/parts/wheels/wheels-sport.svg'
import wheelsAero from '../assets/parts/wheels/wheels-aero.svg'
import groupsetEinsteiger from '../assets/parts/groupset/groupset-einsteiger.svg'
import groupsetMittelklasse from '../assets/parts/groupset/groupset-mittelklasse.svg'
import groupsetPerformance from '../assets/parts/groupset/groupset-performance.svg'
import { withShopChoices } from './shopChoices'
import type { SizeChartRow } from './sizeCharts'

// Produktfotos kommen aus Cloudflare R2 (siehe ./assets.ts)
const frameSpcycleR088 = partImage('frame/spcycle-r088.png')
const frameBxtPro145 = partImage('frame/bxt-pro-145.png')
const frameBxtGravel135 = partImage('frame/bxt-gravel-135.png')
const frameBxtTt219 = partImage('frame/bxt-tt-219.png')
const frameVbM097 = partImage('frame/velobuild-vb-m-097.png')
const wheelsEliteSlrMtb = partImage('wheels/elitewheels-slr-mtb.png')
const wheelsDurocBoost = partImage('wheels/duroc-boost.png')
const groupsetLtwooAx12 = partImage('groupset/ltwoo-ax12.png')
const groupsetShimanoDeore = partImage('groupset/shimano-deore-m5100.png')
const frameVelobuildR268 = partImage('frame/velobuild-vb-r-268.png')
const frameVelobuildR368 = partImage('frame/velobuild-vb-r-368-pro-aerotrace.png')
const frameVelobuildR177 = partImage('frame/velobuild-vb-r-177.png')
const frameVelobuildR066 = partImage('frame/velobuild-vb-r-066.png')
const frameVelobuildTt023 = partImage('frame/velobuild-vb-tt-023.png')
const frameVelobuildImpulse = partImage('frame/velobuild-impulse-gf006.png')
const frameVelobuildGf003 = partImage('frame/velobuild-gf-003.png')
const wheelsEliteEnt20 = partImage('wheels/elitewheels-ent-2-0.png')
const wheelsEliteSlrGravel = partImage('wheels/elitewheels-slr-gravel.png')
const wheelsEliteAeroTt = partImage('wheels/elitewheels-aero-tt.png')
const groupsetLtwooEr7 = partImage('groupset/ltwoo-er7.png')
const groupsetLtwooGrt12 = partImage('groupset/ltwoo-grt12.png')
const groupsetLtwooEr9Tt = partImage('groupset/ltwoo-er9-tt.png')
const groupsetShimano105 = partImage('groupset/shimano-105-r7100.png')
const crankShimano105 = partImage('groupset/shimano-105-fc-r7100.png')
const cassetteShimano105 = partImage('groupset/shimano-105-cs-r7101.png')

// Komplettbike-Bilder als Vorschau für die Bike-Typ-Auswahl
const previewRennrad = `${ASSET_BASE}/bikes/bxtPro145_ent2_er7.png`
const previewGravel = `${ASSET_BASE}/bikes/bxtgravel135_slr_grt12.png`
// Dateiname exakt wie in cdn/bikes/ (R2 unterscheidet Groß-/Kleinschreibung)
const previewTimetrial = `${ASSET_BASE}/bikes/BXTTT219_aerott_er9tt.png`
const previewHardtail = `${ASSET_BASE}/bikes/vbM097_slrmtb_ax12.png`

/**
 * Lokale Platzhalter-Grafiken. In der Datenbank werden sie als
 * `local:<key>` gespeichert, weil sich die gebündelte URL bei jedem Build ändert.
 */
export const LOCAL_IMAGES: Record<string, string> = {
  'frame-rennrad-alu': frameRennradAlu,
  'frame-gravel-alu': frameGravelAlu,
  'frame-gravel-carbon': frameGravelCarbon,
  'frame-race-gravel-alu': frameRaceGravelAlu,
  'frame-race-gravel-carbon': frameRaceGravelCarbon,
  'frame-hardtail-mtb-alu': frameHardtailAlu,
  'frame-hardtail-mtb-carbon': frameHardtailCarbon,
  'wheels-alltag': wheelsAlltag,
  'wheels-sport': wheelsSport,
  'wheels-aero': wheelsAero,
  'groupset-einsteiger': groupsetEinsteiger,
  'groupset-mittelklasse': groupsetMittelklasse,
  'groupset-performance': groupsetPerformance,
}

/** `local:<key>` -> gebündelte Asset-URL, alles andere bleibt (http-URL). */
export function resolveImage(value: string): string {
  if (value.startsWith('local:')) return LOCAL_IMAGES[value.slice(6)] ?? ''
  // `cdn:<pfad>` = Datei aus cdn/, die Basis-URL steht nur in ASSET_BASE
  if (value.startsWith('cdn:')) return `${ASSET_BASE}/${value.slice(4)}`
  if (value.startsWith(`${LEGACY_ASSET_BASE}/`)) return `${ASSET_BASE}/${value.slice(LEGACY_ASSET_BASE.length + 1)}`
  return value
}

/** Umkehrung von resolveImage: gebündelte Asset-URL -> `local:<key>`, Bild-CDN -> `cdn:<pfad>`. */
export function toStoredImage(url: string): string {
  const key = Object.keys(LOCAL_IMAGES).find((k) => LOCAL_IMAGES[k] === url)
  if (key) return `local:${key}`
  if (url.startsWith(`${ASSET_BASE}/`)) return `cdn:${url.slice(ASSET_BASE.length + 1)}`
  if (url.startsWith(`${LEGACY_ASSET_BASE}/`)) return `cdn:${url.slice(LEGACY_ASSET_BASE.length + 1)}`
  return url
}

/**
 * Datenmodell für den Konfigurator.
 *
 * Die DEFAULT_*-Listen sind der mitgelieferte Katalog. Sobald die Datenbank
 * (Supabase, Tabelle `products`) geladen ist, ersetzt applyCatalog() sie –
 * gepflegt wird das Sortiment dann im Admin unter /admin.
 */

export type BikeType = 'rennrad' | 'gravel' | 'timetrial' | 'hardtail-mtb'

export interface BikeTypeInfo {
  id: BikeType
  name: string
  description: string
  image: string
  /** Einsteiger-Tipp: „Nimm das, wenn …“ */
  hint: string
}

export const BIKE_TYPES: BikeTypeInfo[] = [
  {
    id: 'rennrad',
    name: 'Rennrad',
    description: 'Schnell auf Asphalt, sportliche Sitzposition – ideal für Straße und Tempo.',
    image: previewRennrad,
    hint: 'Nimm das, wenn du fast nur auf Asphalt fährst und es dir um Tempo und lange Ausfahrten geht.',
  },
  {
    id: 'gravel',
    name: 'Gravel / Race-Gravel',
    description: 'Vom vielseitigen Allrounder bis zum schnellen Race-Gravel – für Asphalt, Schotter und Waldwege.',
    image: previewGravel,
    hint: 'Nimm das, wenn du auch Schotter- und Waldwege fahren willst oder noch unsicher bist – der vielseitigste Einstieg.',
  },
  {
    id: 'timetrial',
    name: 'Zeitfahren / Triathlon',
    description: 'Aero-Rahmen mit Triathlon-Lenker und tiefen Felgen – für Zeitfahren, Triathlon und schnelle Solo-Kilometer.',
    image: previewTimetrial,
    hint: 'Nimm das, wenn du Triathlon oder Zeitfahren fährst und jede Sekunde im Wind zählt – nicht für Gruppenfahrten gedacht.',
  },
  {
    id: 'hardtail-mtb',
    name: 'Hardtail-MTB',
    description: 'Robustes Mountainbike mit Federgabel – für Trails und unebenes Gelände.',
    image: previewHardtail,
    hint: 'Nimm das, wenn du vor allem im Gelände, auf Trails und Wurzelwegen unterwegs bist.',
  },
]

export function getBikeTypeInfo(id: BikeType | null): BikeTypeInfo | undefined {
  return BIKE_TYPES.find((b) => b.id === id)
}

/* ------------------------ Specs & Unterauswahlen ------------------------ */

/** Eine technische Angabe, z. B. { label: 'Rahmengewicht', value: '780 g ± 50 g' }. */
export interface PartSpec {
  label: string
  value: string
}

export interface VariantOption {
  id: string
  label: string
  /** Aufpreis gegenüber dem Grundpreis (0, wenn nicht angegeben). */
  priceDelta?: number
  /** Ersetzt das Gesamtgewicht des Teils, wenn diese Option gewählt ist (z. B. je Felgenhöhe). */
  weight?: number
  /** Specs, die nur für diese Option gelten (z. B. Felgenbreite je Felgenhöhe). */
  specs?: PartSpec[]
  /** Maximal empfohlene Reifenbreite in mm (Laufräder, je Felgenhöhe). */
  maxTireWidth?: number
  /** Name der Variante beim Händler, z. B. „Steel Bearing“ – für {gruppe} in `shopChoice`. */
  shopLabel?: string
}

/** Eine Unterauswahl eines Teils, z. B. "Rahmengröße" oder "Felgenhöhe". */
export interface VariantGroup {
  id: string
  label: string
  options: VariantOption[]
  /** Vorauswahl; ohne Angabe die erste Option. */
  defaultOptionId?: string
  /** Abweichende Vorauswahl je Bike-Typ, z. B. tiefere Felgen fürs Zeitfahren. */
  defaultByBikeType?: Partial<Record<BikeType, string>>
}

/** Gewählte Option je Unterauswahl: { [groupId]: optionId }. */
export type VariantSelection = Record<string, string>

interface ConfigurablePart {
  price: number
  /** Einsteiger-Tipp auf der Auswahlkarte: „Nimm das, wenn …“ */
  hint?: string
  /**
   * Gesamtgewicht in Gramm – immer als Summe aller mitgelieferten Teile
   * (z. B. Rahmen + Gabel + Stütze + Cockpit), keine Einzelgewichte.
   * Fehlt bei Platzhalter-Teilen ohne Herstellerangabe.
   */
  weight?: number
  /**
   * Kurzname für fertige Komplettbike-Bilder (cdn/bikes/):
   * `<rahmen>_<laufräder>_<schaltgruppe>`, z. B. spcycleR088_ent2_er7.
   */
  imageKey?: string
  /** Produktseite beim Händler (Affiliate-Link), auf die die Teileliste im Ergebnis verlinkt. */
  url?: string
  /**
   * Was beim Händler genau auszuwählen ist, mit den Variantennamen des Händlers.
   * `{gruppen-id}` wird durch `shopLabel` (sonst die ID) der gewählten Option ersetzt,
   * z. B. „{size}cm {finish}“ · „{rimDepth}“.
   */
  shopChoice?: string
  specs?: PartSpec[]
  variants?: VariantGroup[]
  /**
   * Preise, die von einer Kombination mehrerer Unterauswahlen abhängen
   * (z. B. Felgenhöhe × Lager). Die erste Zeile, deren `when` komplett zur
   * Auswahl passt, ersetzt den Grundpreis; Aufpreise kommen weiterhin dazu.
   */
  priceTable?: { when: VariantSelection; price: number }[]
  /** Versand und Einfuhrabgaben bis zur Haustür – siehe landedCost.ts (sonst DELIVERY_DEFAULTS). */
  delivery?: DeliveryInfo
}

export function getDefaultVariants(part: ConfigurablePart | undefined, bikeType?: BikeType | null): VariantSelection {
  const selection: VariantSelection = {}
  for (const group of part?.variants ?? []) {
    selection[group.id] = (bikeType && group.defaultByBikeType?.[bikeType]) ?? group.defaultOptionId ?? group.options[0].id
  }
  return selection
}

/** Löst die gewählten Optionen auf – ungültige/fehlende Einträge fallen auf den Default zurück. */
export function getSelectedVariantOptions(
  part: ConfigurablePart | undefined,
  selection: VariantSelection,
): { group: VariantGroup; option: VariantOption }[] {
  return (part?.variants ?? [])
    .filter((group) => selection[group.id] !== NOT_APPLICABLE)
    .map((group) => {
      const chosenId = selection[group.id] ?? group.defaultOptionId
      const option = group.options.find((o) => o.id === chosenId) ?? group.options[0]
      return { group, option }
    })
}

/**
 * Händler-Auswahl als Text, z. B. „54cm Matte“ · Farbe nach Wunsch. Entfällt eine
 * Unterauswahl (z. B. Innenlager aus dem Set), wird die erste Option eingesetzt
 * und darauf hingewiesen, dass das Teil nicht gebraucht wird.
 */
export function getShopChoice(part: ConfigurablePart | undefined, selection: VariantSelection): string | undefined {
  if (!part?.shopChoice) return undefined
  const unused: string[] = []
  const text = part.shopChoice.replace(/\{([\w.-]+)\}/g, (match, groupId: string) => {
    const group = part.variants?.find((g) => g.id === groupId)
    if (!group) return match
    const chosenId = selection[groupId] === NOT_APPLICABLE ? undefined : (selection[groupId] ?? group.defaultOptionId)
    if (selection[groupId] === NOT_APPLICABLE) unused.push(group.label)
    const option = group.options.find((o) => o.id === chosenId) ?? group.options[0]
    return option?.shopLabel ?? option?.id ?? ''
  })
  return unused.length > 0 ? `${text} (${unused.join(', ')} aus dem Set wird nicht gebraucht – egal welche Variante)` : text
}

/** Grundpreis plus Aufpreise der gewählten Unterauswahlen. */
export function getConfiguredPrice(part: ConfigurablePart | undefined, selection: VariantSelection): number {
  if (!part) return 0
  const selected = getSelectedVariantOptions(part, selection)
  const chosen: VariantSelection = Object.fromEntries(selected.map(({ group, option }) => [group.id, option.id]))
  const basePrice =
    part.priceTable?.find(({ when }) => Object.entries(when).every(([groupId, optionId]) => chosen[groupId] === optionId))
      ?.price ?? part.price
  return selected.reduce((sum, { option }) => sum + (option.priceDelta ?? 0), basePrice)
}

/** Gesamtgewicht in Gramm inkl. gewählter Unterauswahl; undefined, wenn unbekannt. */
export function getConfiguredWeight(
  part: ConfigurablePart | undefined,
  selection: VariantSelection,
): number | undefined {
  if (!part) return undefined
  return getSelectedVariantOptions(part, selection).reduce<number | undefined>(
    (weight, { option }) => option.weight ?? weight,
    part.weight,
  )
}

/** Markiert eine Unterauswahl, die für die aktuelle Kombination entfällt (wird ausgeblendet). */
export const NOT_APPLICABLE = '__none__'

/**
 * Setzt eine Unterauswahl fest, wenn das Teil diese Option überhaupt anbietet –
 * z. B. das Tretlager der Kurbel passend zum Rahmen.
 */
function lockIfOffered(
  locks: VariantSelection,
  part: ConfigurablePart | undefined,
  groupId: string,
  optionId: string | undefined,
) {
  const group = part?.variants?.find((g) => g.id === groupId)
  if (optionId && group?.options.some((o) => o.id === optionId)) locks[groupId] = optionId
}

/**
 * Unterauswahlen der Schaltgruppe, die der Rahmen vorgibt (Tretlager).
 * Passt keine Innenlager-Variante des Sets zum Rahmen (z. B. T47) oder ist das
 * Tretlager des Rahmens unbekannt, entfällt die Auswahl ganz – dann kommt ggf.
 * ein Zusatz-Innenlager aus den Standardteilen dazu.
 */
export function getGroupsetLocks(
  groupset: CatalogGroupset | undefined,
  frame: CatalogFrame | undefined,
): VariantSelection {
  const locks: VariantSelection = {}
  lockIfOffered(locks, groupset, 'bottomBracket', frame?.bottomBracket)
  if (!locks.bottomBracket && groupset?.variants?.some((g) => g.id === 'bottomBracket')) {
    locks.bottomBracket = NOT_APPLICABLE
  }
  return locks
}

/** Hat die Schaltgruppe ein Innenlager, das zum Rahmen passt? */
export function hasBottomBracketInSet(groupset: CatalogGroupset | undefined, frame: CatalogFrame | undefined): boolean {
  const locked = getGroupsetLocks(groupset, frame).bottomBracket
  return Boolean(locked) && locked !== NOT_APPLICABLE
}

/** Bremsscheiben-Aufnahme, die die Laufräder zur Schaltgruppe brauchen (Scheiben aus dem Set oder Standard-Scheiben). */
export function requiredRotorMount(groupset: CatalogGroupset | undefined): RotorMount {
  return groupset?.rotorMount ?? 'centerlock'
}

/**
 * Unterauswahlen der Laufräder, die die Schaltgruppe vorgibt: Freilauf passend
 * zur Kassette, Nabe passend zu den Bremsscheiben.
 */
export function getWheelsLocks(
  wheels: CatalogWheelset | undefined,
  groupset: CatalogGroupset | undefined,
): VariantSelection {
  const locks: VariantSelection = {}
  lockIfOffered(locks, wheels, 'freehub', groupset?.freehub)
  if (groupset) lockIfOffered(locks, wheels, 'rotorMount', requiredRotorMount(groupset))
  return locks
}

/**
 * Schaltgruppen, die nach und nach freigeschaltet werden: wählbar nur mit den
 * Kombinationen, für die es schon ein Komplettbike-Bild gibt
 * (imageKey Schaltgruppe -> imageKey Rahmen -> imageKeys Laufräder).
 * Neues Bild in cdn/bikes/ = hier ergänzen; sind alle da, Eintrag löschen.
 */
const COMBOS_WITH_IMAGE: Record<string, Record<string, string[]>> = {
  r7100: {
    bxtPro145: ['ent2', 'rujix'],
    spcycleR088: ['ent2', 'rujix'],
    vbR066: ['ent2', 'rujix'],
    vbR177: ['ent2', 'rujix'],
    vbR268: ['ent2', 'rujix'],
    vbR368ProAerotrace: ['ent2', 'rujix'],
  },
}

/**
 * Grund, warum Laufräder nicht zur Schaltgruppe passen (Freilauf oder
 * Bremsscheiben-Aufnahme nicht lieferbar) – sonst undefined.
 */
export function getWheelsIncompatibility(
  wheels: CatalogWheelset | undefined,
  groupset: CatalogGroupset | undefined,
  frame?: CatalogFrame,
): string | undefined {
  if (wheels && frame?.onlyWheels && !frame.onlyWheels.includes(wheels.id))
    return `Mit dem ${frame.name} vorerst nicht wählbar`
  if (!wheels || !groupset) return undefined
  const combos = COMBOS_WITH_IMAGE[groupset.imageKey ?? '']
  if (combos && frame && !combos[frame.imageKey ?? '']?.includes(wheels.imageKey ?? ''))
    return `Mit ${frame.name} und ${groupset.name} vorerst nicht wählbar`
  const offers = (groupId: string, optionId: string | undefined) => {
    const group = wheels.variants?.find((g) => g.id === groupId)
    return !group || !optionId || group.options.some((o) => o.id === optionId)
  }
  if (!offers('freehub', groupset.freehub)) return `Freilauf passt nicht zur Kassette der ${groupset.name}`
  const mount = requiredRotorMount(groupset)
  if (!offers('rotorMount', mount)) {
    return mount === '6-bolt'
      ? `Nabe nur für Center Lock – die Bremsscheiben der ${groupset.name} sind 6-Loch`
      : `Nabe nur für 6-Loch-Bremsscheiben – passende Scheiben fehlen für die ${groupset.name}`
  }
  return undefined
}

/** Passt die Schaltgruppe zum Rahmen? Gibt sonst den Grund zurück. */
export function getGroupsetIncompatibility(
  groupset: CatalogGroupset | undefined,
  frame: CatalogFrame | undefined,
): string | undefined {
  if (groupset && frame?.onlyGroupsets && !frame.onlyGroupsets.includes(groupset.id))
    return `Mit dem ${frame.name} vorerst nicht wählbar`
  const combos = COMBOS_WITH_IMAGE[groupset?.imageKey ?? '']
  if (combos && frame && !combos[frame.imageKey ?? '']) return `Mit dem ${frame.name} vorerst nicht wählbar`
  if (!groupset || !frame?.groupsetKinds || frame.groupsetKinds.includes(groupset.kind)) return undefined
  if (frame.groupsetKinds.every((k) => k === 'elektronisch')) return `${frame.name} ist nur für elektronische Schaltungen`
  if (frame.groupsetKinds.every((k) => k !== 'mechanisch-2x')) return `${frame.name} hat keine Umwerfer-Aufnahme – nur 1-fach-Antrieb`
  return `passt nicht zum ${frame.name}`
}

function sizeOptions(sizesCm: number[]): VariantOption[] {
  return sizesCm.map((cm) => ({ id: `${cm}`, label: `${cm} cm` }))
}

const FINISH_GROUP: VariantGroup = {
  id: 'finish',
  label: 'Oberfläche',
  options: [
    { id: 'matt', label: 'Matt' },
    { id: 'glossy', label: 'Glänzend' },
  ],
}

/* ------------------------------- Rahmen ------------------------------- */

export type FrameMaterial = 'alu' | 'carbon'

export type BottomBracket = 'bsa' | 'bb86' | 'pf30' | 'bb30' | 't47'

/**
 * Einsatzbereich eines Rahmens innerhalb des Bike-Typs – gruppiert die
 * Rahmenauswahl in Unterkategorien.
 */
export type FrameSegment = 'aero' | 'leicht' | 'endurance' | 'race-gravel' | 'allround-gravel' | 'adventure-gravel'

export const FRAME_SEGMENTS: Record<FrameSegment, { label: string; text: string }> = {
  aero: { label: 'Aero', text: 'Kantige, windschnittige Rohre – am schnellsten in der Ebene und im Wind, etwas schwerer.' },
  leicht: { label: 'Leicht', text: 'Möglichst wenig Gewicht, runde Rohre – fürs Klettern und für agiles Fahren.' },
  endurance: { label: 'Endurance', text: 'Aufrechtere Sitzposition, ruhigeres Fahrverhalten – für lange Touren ohne Rückenschmerzen.' },
  'race-gravel': { label: 'Race-Gravel', text: 'Sportlich und schnell auf Schotter, Reifen bis etwa 45–47 mm.' },
  'allround-gravel': { label: 'Allround-Gravel', text: 'Für Alltag, Touren und Schotter – mit Ösen für Schutzbleche und Gepäck.' },
  'adventure-gravel': { label: 'Adventure / Bikepacking', text: 'Sehr breite Reifen bis 57 mm oder MTB-Reifen – für grobes Gelände und Mehrtagestouren.' },
}

export interface CatalogFrame extends ConfigurablePart {
  id: string
  bikeType: BikeType
  /** Unterkategorie in der Rahmenauswahl (z. B. Aero, Leicht, Endurance). */
  segment?: FrameSegment
  /**
   * Erlaubte Schaltgruppen-Arten, wenn der Rahmen nicht alle aufnimmt
   * (z. B. nur 1x ohne Umwerfer-Aufnahme, oder nur elektronisch).
   */
  groupsetKinds?: GroupsetKind[]
  /** Vorerst nur mit diesen Schaltgruppen/Laufrädern (Produkt-IDs) – z. B. solange Komplettbilder fehlen. */
  onlyGroupsets?: string[]
  onlyWheels?: string[]
  material: FrameMaterial
  /** Hersteller, nur bei echten Katalogprodukten gesetzt. */
  brand?: string
  name: string
  description: string
  price: number
  /** Freigestelltes PNG/SVG mit transparentem Hintergrund, Basis-Layer. */
  image: string
  /**
   * Echtes, freigestelltes Produktfoto: Geometrie/Nabenpositionen weichen von
   * den Platzhalter-SVGs ab, daher legt die Bike-Canvas keine Laufrad-/
   * Schaltungs-Layer darüber (layerPositions.ts ist darauf nicht kalibriert).
   */
  photo?: boolean
  /** Bremsscheiben-Größen VR/HR in mm für die Standardkomponenten (sonst 160/160). */
  brakeRotors?: [number, number]
  /** Tretlager-Standard; legt bei Kurbeln mit Tretlager-Auswahl die passende Variante fest. */
  bottomBracket?: BottomBracket
  /** Maximale Reifenbreite des Rahmens in mm – breitere Reifen sind im Konfigurator gesperrt. */
  maxTireWidth?: number
  /**
   * Teile, die nicht beim Rahmen dabei sind, aber dazugehören (z. B. Federgabel,
   * Cockpit, Bremsadapter). Sie erscheinen unter „kommt separat dazu“ und in
   * der Teileliste und hängen von den Unterauswahlen des Rahmens ab.
   */
  extraParts?: ExtraPart[]
  /**
   * Größentabelle des Herstellers je Rahmengröße (Options-ID der Variante
   * „size“). Fehlt sie, nutzt der Größenrechner sizeCharts.ts bzw. Richtwerte.
   */
  sizeChart?: SizeChartRow[]
}

/** Velobuild-Größen XS–XL (Händler-Label = Options-Label). */
function vbSizes(sizes: string[], defaultSize = 'm'): VariantGroup {
  return {
    id: 'size',
    label: 'Rahmengröße',
    defaultOptionId: defaultSize,
    options: sizes.map((size) => ({ id: size.toLowerCase(), label: size, shopLabel: size })),
  }
}

/** Cockpit-Wahl bei Velobuild-Rennrad- und Gravelrahmen. */
const VB_COCKPIT_GROUP: VariantGroup = {
  id: 'cockpit',
  label: 'Cockpit',
  defaultOptionId: 'integrated',
  options: [
    {
      id: 'integrated',
      label: 'Integriert',
      shopLabel: 'Integrated bar size passend zur Schulterbreite (z. B. „400/100“), Bar Size und Stem Length „Integrated Bar“',
    },
    {
      id: 'separate',
      label: 'Klassisch (Vorbau + Lenker)',
      shopLabel: '„Separate Bar Stem“, Bar Size und Stem Length passend zur Schulterbreite',
    },
  ],
}

/** Lackierungen bei Velobuild – Aufpreise laut velobuild.com (USD × 0,86). */
const VB_COLOR_GROUP: VariantGroup = {
  id: 'color',
  label: 'Lackierung',
  options: [
    { id: 'ud-carbon', label: 'UD Carbon', shopLabel: 'UD Carbon' },
    { id: 'black', label: 'Schwarz', shopLabel: 'Black' },
    { id: 'one-color', label: 'Einfarbig', priceDelta: 43, shopLabel: 'one color' },
    { id: 'two-colors', label: 'Zweifarbig', priceDelta: 51.6, shopLabel: 'two colors' },
    { id: 'three-colors', label: 'Dreifarbig', priceDelta: 60.2, shopLabel: 'three colors' },
    { id: 'chameleon', label: 'Chameleon', priceDelta: 60.2, shopLabel: 'chameleon …' },
    { id: 'ice-break', label: 'Ice-break', priceDelta: 86, shopLabel: 'Ice-break …' },
  ],
}

const VB_FINISH_GROUP: VariantGroup = {
  id: 'finish',
  label: 'Oberfläche',
  options: [
    { id: 'matt', label: 'Matt', shopLabel: 'Matte' },
    { id: 'glossy', label: 'Glänzend', shopLabel: 'Glossy' },
  ],
}

export const DEFAULT_FRAME_CATALOG: CatalogFrame[] = [
  // Rennrad
  { id: 'frame-rennrad-alu-basic', bikeType: 'rennrad', material: 'alu', name: 'Alu Race Einstieg', description: 'Leichter Alu-Rennradrahmen für den unkomplizierten Einstieg.', price: 199, image: frameRennradAlu },
  { id: 'frame-rennrad-alu-sport', bikeType: 'rennrad', material: 'alu', name: 'Alu Race Sport', description: 'Steiferes Rohrset für bessere Kraftübertragung bei flotter Fahrweise.', price: 349, image: frameRennradAlu },
  {
    id: 'frame-bxt-pro-145',
    imageKey: 'bxtPro145',
    bikeType: 'rennrad',
    segment: 'aero',
    hint: 'Nimm den, wenn du ein Aero-Rennrad willst und das passende T47-Innenlager gleich dabei sein soll. Schnell in der Ebene, klassische Rennrad-Geometrie mit Größen in cm.',
    material: 'carbon',
    brand: 'BXT',
    name: 'BXT Pro-145 Aero',
    description: 'Aero-Rennradrahmen aus Carbon inkl. Gabel, Sattelstütze und integriertem Cockpit.',
    price: 557.39,
    url: 'https://s.click.aliexpress.com/e/_c36p0Pxx',
    bottomBracket: 't47',
    // Rahmen 1050 + Lenker 390 + Gabel 430 + Sattelstütze 195
    weight: 2065,
    image: frameBxtPro145,
    photo: true,
    specs: [
      { label: 'Einsatz', value: 'Aero-Rennrad' },
      { label: 'Material', value: 'Carbon' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Lenker, Innenlager' },
      { label: 'Tretlager', value: 'T47-Gewinde, 86 mm breit – Innenlager liegt bei' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 32C' },
    ],
    variants: [
      { id: 'size', label: 'Rahmengröße', options: sizeOptions([47, 50, 52, 54, 56, 58]), defaultOptionId: '54' },
      FINISH_GROUP,
    ],
  },
  {
    id: 'frame-spcycle-r088',
    imageKey: 'spcycleR088',
    bikeType: 'rennrad',
    segment: 'leicht',
    hint: 'Nimm den, wenn jedes Gramm zählt: das leichteste Set im Konfigurator (Rahmen ca. 780 g). Dazu ein BSA-Gewindetretlager – knarzt nicht und ist leicht zu warten. Steuersatz, Achsen und Klemme sind dabei.',
    material: 'carbon',
    brand: 'Spcycle',
    name: 'Spcycle R088',
    description: 'Leichtes Carbon-Set aus Rahmen, Gabel, Sattelstütze und integriertem Cockpit für agiles, direktes Fahrverhalten.',
    price: 629.39,
    url: 'https://s.click.aliexpress.com/e/_c4oN7F05',
    bottomBracket: 'bsa',
    // Rahmen 780 (± 50) + Gabel 395 + Sattelstütze 175 + Lenker HB-05 360 (± 20)
    weight: 1710,
    image: frameSpcycleR088,
    photo: true,
    specs: [
      { label: 'Einsatz', value: 'Rennrad' },
      { label: 'Material', value: 'Carbon' },
      {
        label: 'Lieferumfang',
        value: 'Rahmen, Gabel, Sattelstütze, Lenker/Vorbau (HB-05), Steuersatz, Sattelklemme, Steckachsen, UDH-Schaltauge, Di2-Akkuhalter',
      },
      { label: 'Lenker/Vorbau', value: 'HB-05, integriert, 130 mm Drop, 75 mm Reach' },
      { label: 'Tretlager', value: 'BSA-Gewinde, 68 mm' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount, 140 oder 160 mm' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 32C' },
    ],
    variants: [
      { id: 'size', label: 'Rahmengröße', options: sizeOptions([44, 49, 52, 54, 56, 58]), defaultOptionId: '54' },
      FINISH_GROUP,
      {
        id: 'color',
        label: 'Farbe',
        options: [
          { id: 'black', label: 'Schwarz' },
          { id: 'ud-carbon', label: 'UD Carbon' },
          { id: 'solid', label: 'Uni-Lackierung', priceDelta: 22.6 },
          { id: 'metallic', label: 'Metallic', priceDelta: 32.3 },
          { id: 'chameleon-blue', label: 'Chameleon Blau', priceDelta: 54.6 },
          { id: 'chameleon-green', label: 'Chameleon Grün', priceDelta: 54.6 },
          { id: 'chameleon-purple', label: 'Chameleon Lila', priceDelta: 54.6 },
        ],
      },
    ],
  },
  {
    id: 'frame-velobuild-vb-r-268',
    imageKey: 'vbR268',
    bikeType: 'rennrad',
    segment: 'aero',
    hint: 'Nimm den, wenn du ein Aero-Rennrad zum fairen Preis willst: schnell in der Ebene und im Wind, alle Leitungen innen. Leichter und günstiger als der VB-R-368 Pro AeroTrace, dafür etwas weniger steif.',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild VB-R-268',
    description: 'Aero-Rennradrahmen aus T800/T1000-Carbon inkl. Gabel, Sattelstütze und Cockpit (integriert oder klassisch) – Züge komplett innen verlegt.',
    // 499 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 429.14,
    url: 'https://www.velobuild.com/products/velobuild-2024-vb-r-268-carbon-fiber-aero-road-frame-disc-integrated-cables',
    bottomBracket: 'bb86',
    // Summe der Herstellerangaben (Rahmen M 1000 g, Gabel 410 g, Stütze 230 g, Lenker 380 g), ohne Kleinteile
    weight: 2020,
    image: frameVelobuildR268,
    photo: true,
    specs: [
      { label: 'Einsatz', value: 'Aero-Rennrad' },
      { label: 'Material', value: 'Carbon T800/T1000, EPS-Fertigung' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Cockpit (integriert oder Vorbau + Lenker)' },
      { label: 'Gewichtsangabe', value: 'Rahmen 1000 g (M), Gabel 410 g, Sattelstütze 230 g, Lenker 380 g' },
      { label: 'Tretlager', value: 'Pressfit BB86, 86,5 mm breit' },
      { label: 'Achsen', value: 'Steckachsen (Mavic Speed Release)' },
      { label: 'Bremsen', value: 'Flat Mount, Scheiben bis 160 mm' },
      { label: 'Schaltung', value: 'mechanisch und elektronisch (Di2, eTap)' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 32C' },
      { label: 'Steuersatz', value: 'oben und unten 1-1/2"' },
      { label: 'Sattelstütze', value: 'Carbon, 350 mm, ohne Versatz, Klemmung integriert' },
      { label: 'Cockpit', value: 'integriert (Lenker und Vorbau aus einem Stück) oder klassisch mit separatem Vorbau und Lenker' },
    ],
    variants: [
      {
        id: 'size',
        label: 'Rahmengröße',
        defaultOptionId: 'm',
        options: [
          { id: 'xs', label: 'XS', shopLabel: 'XS' },
          { id: 's', label: 'S', shopLabel: 'S' },
          { id: 'm', label: 'M', shopLabel: 'M' },
          { id: 'l', label: 'L', shopLabel: 'L' },
          { id: 'xl', label: 'XL', shopLabel: 'XL' },
        ],
      },
      {
        id: 'cockpit',
        label: 'Cockpit',
        defaultOptionId: 'integrated',
        options: [
          {
            id: 'integrated',
            label: 'Integriert',
            shopLabel: 'Integrated bar size passend zur Schulterbreite (z. B. „400/100“), Bar Size und Stem Length „Integrated Bar“',
          },
          {
            id: 'separate',
            label: 'Klassisch (Vorbau + Lenker)',
            shopLabel: '„Separate Bar Stem“, Bar Size und Stem Length passend zur Schulterbreite',
          },
        ],
      },
      FINISH_GROUP,
      {
        id: 'color',
        label: 'Lackierung',
        // Aufpreise vom VB-R-368 übernommen – auf der 268-Seite nicht einzeln ausgewiesen
        options: [
          { id: 'ud-carbon', label: 'UD Carbon', shopLabel: 'UD Carbon' },
          { id: 'black', label: 'Schwarz', shopLabel: 'Black' },
          { id: 'one-color', label: 'Einfarbig', priceDelta: 43, shopLabel: 'one color' },
          { id: 'two-colors', label: 'Zweifarbig', priceDelta: 51.6, shopLabel: 'two colors' },
          { id: 'three-colors', label: 'Dreifarbig', priceDelta: 60.2, shopLabel: 'three colors' },
          { id: 'chameleon', label: 'Chameleon', priceDelta: 60.2, shopLabel: 'chameleon …' },
          { id: 'ice-break', label: 'Ice-break', priceDelta: 86, shopLabel: 'Ice-break …' },
        ],
      },
    ],
  },

  {
    id: 'frame-velobuild-vb-r-368',
    imageKey: 'vbR368ProAerotrace',
    bikeType: 'rennrad',
    segment: 'aero',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild VB-R-368 Pro AeroTrace',
    description: 'Neuester Velobuild-Aero-Rahmen (2026) aus T1000-Carbon mit UDH-Schaltauge und Aero-Stütze – Leitungen komplett innen.',
    hint: 'Nimm den, wenn maximale Geschwindigkeit in der Ebene zählt: das aerodynamischste und steifste Rennrad hier, mit UDH-Schaltauge (passt zu neuen Schaltwerken). Dafür ca. 300 g schwerer als der VB-R-268.',
    // 579 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 497.94,
    url: 'https://www.velobuild.com/products/2026-vb-r-368-pro-aerotrace-carbon-fiber-aero-road-bike-frame-disc-brake-toray-1000-carbon-fiber',
    bottomBracket: 't47',
    maxTireWidth: 32,
    // Herstellerangaben: Rahmen M 1230 g (± 20) + Gabel 490 + Sattelstütze 230 + Lenker HB-050 380, ohne Kleinteile
    weight: 2330,
    image: frameVelobuildR368,
    photo: true,
    shopChoice: '„{size}“ · {cockpit} · „{finish}“ · „{color}“ (bei Chameleon/Ice-break Farbton nach Wunsch)',
    specs: [
      { label: 'Einsatz', value: 'Aero-Rennrad' },
      { label: 'Material', value: 'Carbon T1000 (Lenker T800), EPS-Fertigung' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Aero-Sattelstütze, Cockpit, Steuersatz, Steckachsen, Sattelklemme, Akkuhalter, Sattelrohr-Abdeckung' },
      { label: 'Gewichtsangabe', value: 'Rahmen 1230 g (M, unlackiert, ohne Metallteile), Gabel 490 g, Stütze 230 g, Lenker 380 g' },
      { label: 'Tretlager', value: 'T47-Gewinde, 86,5 mm breit' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse, UDH-Schaltauge' },
      { label: 'Bremsen', value: 'Flat Mount, Scheiben bis 160 mm' },
      { label: 'Schaltung', value: 'mechanisch und elektronisch (Di2, eTap)' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 32C' },
      { label: 'Steuersatz', value: 'oben 1-1/2" × 8 mm, unten 1-1/2" × 7 mm' },
    ],
    variants: [vbSizes(['XS', 'S', 'M', 'L', 'XL']), VB_COCKPIT_GROUP, VB_FINISH_GROUP, VB_COLOR_GROUP],
  },
  {
    id: 'frame-velobuild-vb-r-177',
    imageKey: 'vbR177',
    bikeType: 'rennrad',
    segment: 'leicht',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild VB-R-177',
    description: 'Superleichter Rennradrahmen aus T1000-Carbon (920 g) mit runden Rohren – Leitungen komplett innen.',
    hint: 'Nimm den, wenn du viele Höhenmeter fährst und ein günstiges Leichtgewicht willst: klassische Rennrad-Optik ohne Aero-Profile, agil und leicht. Pressfit-Tretlager (BB86) – sauber einpressen lassen.',
    // 399 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 343.14,
    url: 'https://www.velobuild.com/products/2023-vb-r-177-super-light-carbon-fiber-road-frame-disc-version-hidden-cables',
    bottomBracket: 'bb86',
    maxTireWidth: 32,
    // Herstellerangaben: Rahmen M 920 g + Gabel 380 + Sattelstütze 230 + Lenker 380, ohne Kleinteile
    weight: 1910,
    image: frameVelobuildR177,
    photo: true,
    shopChoice: '„{size}“ · {cockpit} · „{finish}“ · „{color}“ (bei Chameleon/Ice-break Farbton nach Wunsch)',
    specs: [
      { label: 'Einsatz', value: 'Leichtes Rennrad (Berge, Allround)' },
      { label: 'Material', value: 'Carbon T1000 (Lenker T800), EPS-Fertigung' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Cockpit, Steuersatz, Steckachsen, Sattelklemme' },
      { label: 'Gewichtsangabe', value: 'Rahmen 920 g (M, unlackiert, ohne Metallteile), Gabel 380 g, Stütze 230 g, Lenker 380 g' },
      { label: 'Tretlager', value: 'Pressfit BB86, 86,5 mm breit' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount, Scheiben bis 160 mm' },
      { label: 'Schaltung', value: 'mechanisch und elektronisch (Di2, eTap)' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 32C' },
      { label: 'Sattelstütze', value: 'Carbon, 27,2 mm rund, 400 mm' },
    ],
    variants: [vbSizes(['XS', 'S', 'M', 'L', 'XL']), VB_COCKPIT_GROUP, VB_FINISH_GROUP, VB_COLOR_GROUP],
  },
  {
    id: 'frame-velobuild-vb-r-066',
    imageKey: 'vbR066',
    bikeType: 'rennrad',
    segment: 'endurance',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild VB-R-066',
    description: 'Endurance-Rennradrahmen aus T800-Carbon mit höherem Lenker und T47-Gewindetretlager – Leitungen innen.',
    hint: 'Nimm den, wenn du lange Touren fährst oder Rücken und Nacken schonen willst: höhere Front und aufrechtere Sitzposition als die Aero- und Leicht-Rahmen. Robustes T47-Gewindetretlager.',
    // 479 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 411.94,
    url: 'https://www.velobuild.com/products/2023-vb-r-066-carbon-fiber-endurance-road-racing-bike-frame-disc-version',
    bottomBracket: 't47',
    maxTireWidth: 30,
    // Herstellerangaben: Rahmen M 1000 g + Gabel 410 + Sattelstütze 230 + Lenker 380, ohne Kleinteile
    weight: 2020,
    image: frameVelobuildR066,
    photo: true,
    shopChoice: '„{size}“ · {cockpit} · „{finish}“ · „{color}“ (bei Chameleon/Ice-break Farbton nach Wunsch)',
    specs: [
      { label: 'Einsatz', value: 'Endurance-Rennrad (Touren, Komfort)' },
      { label: 'Material', value: 'Carbon T800, EPS-Fertigung' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Cockpit, Sattelrohr-Abdeckung, Steuersatz, Steckachsen, Sattelklemme' },
      { label: 'Gewichtsangabe', value: 'Rahmen 1000 g (M, unlackiert, ohne Metallteile), Gabel 410 g, Stütze 230 g, Lenker 380 g' },
      { label: 'Tretlager', value: 'T47-Gewinde, 86,5 mm breit' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount, Scheiben bis 160 mm' },
      { label: 'Schaltung', value: 'mechanisch und elektronisch (Di2, eTap)' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 30C' },
      { label: 'Sattelstütze', value: 'Carbon, 27,2 mm rund, 400 mm' },
    ],
    variants: [vbSizes(['XS', 'S', 'M', 'L']), VB_COCKPIT_GROUP, VB_FINISH_GROUP, VB_COLOR_GROUP],
  },

  // Gravel
  { id: 'frame-gravel-alu-basic', bikeType: 'gravel', material: 'alu', name: 'Alu Gravel Einstieg', description: 'Robuster Alu-Gravelrahmen mit entspannter Sitzposition für lange Touren.', price: 229, image: frameGravelAlu },
  { id: 'frame-gravel-alu-sport', bikeType: 'gravel', material: 'alu', name: 'Alu Gravel Allround', description: 'Vielseitiger Alu-Rahmen mit viel Reifenfreiheit für Schotter und Asphalt.', price: 399, image: frameGravelAlu },
  {
    id: 'frame-bxt-gravel-135',
    imageKey: 'bxtGravel135',
    bikeType: 'gravel',
    segment: 'race-gravel',
    hint: 'Nimm den, wenn du sportlich und schnell auf Schotter unterwegs sein willst: T1000-Carbon, Reifen bis 47 mm, Cockpit dabei. 1x oder 2x möglich.',
    material: 'carbon',
    brand: 'BXT',
    name: 'BXT Gravel-135',
    description: 'T1000-Carbon-Gravelrahmen mit Platz für 47-mm-Reifen, Steckachsen und Cockpit inklusive.',
    price: 548.39,
    url: 'https://s.click.aliexpress.com/e/_c3AqSCXf',
    brakeRotors: [160, 140],
    bottomBracket: 'bsa',
    // Rahmen 1140 (52 cm) + Lenker/Vorbau 380 + Gabel 490 + Sattelstütze 140
    weight: 2150,
    image: frameBxtGravel135,
    photo: true,
    specs: [
      { label: 'Einsatz', value: 'Gravel' },
      { label: 'Material', value: 'Carbon T1000' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Lenker/Vorbau' },
      { label: 'Gewichtsangabe', value: 'bezogen auf Rahmengröße 52 cm' },
      { label: 'Gabelschaft', value: '28,6 mm' },
      { label: 'Sattelstütze', value: '400 mm lang' },
      { label: 'Lenker/Vorbau', value: '12° Flare, 420 × 90 mm, schwarz matt' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Steuersatz', value: 'oben 1-1/2" (52 mm), unten 1-1/2" (52 mm)' },
      { label: 'Bremsen', value: 'Flat-Mount-Scheibenbremse VR/HR' },
      { label: 'Schaltung', value: 'mechanisch & Di2 kompatibel' },
      { label: 'Tretlager', value: 'BSA-Gewinde, 68 mm' },
      { label: 'Reifenfreiheit', value: '700C × 47 mm oder 27,5" × 2,1"' },
    ],
    variants: [
      { id: 'size', label: 'Rahmengröße', options: sizeOptions([49, 52, 54, 56, 58]), defaultOptionId: '54' },
      FINISH_GROUP,
    ],
  },
  { id: 'frame-gravel-carbon-race', bikeType: 'gravel', material: 'carbon', name: 'Carbon Gravel', description: 'Leichter Carbon-Rahmen mit gedämpfter Fahrt über groben Untergrund.', price: 949, image: frameGravelCarbon },

  {
    id: 'frame-velobuild-gf-003',
    // Komplettbilder bisher nur mit Gravel-Laufrädern + Gravel-Schaltung
    onlyGroupsets: ['groupset-ltwoo-grt12'],
    onlyWheels: ['wheels-elitewheels-slr-gravel'],
    imageKey: 'vbGf003',
    bikeType: 'gravel',
    segment: 'allround-gravel',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild GF-003',
    description: 'Vielseitiger Carbon-Gravelrahmen mit Platz für 45 mm, Ösen für Schutzbleche und integriertem Cockpit.',
    hint: 'Nimm den, wenn dein Gravelbike alles können soll – Pendeln, Touren, Schotter: Reifen bis 45 mm, Schutzbleche montierbar, 1x oder 2x. Der günstigste Gravelrahmen hier.',
    // 479 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 411.94,
    url: 'https://www.velobuild.com/products/gf-003-carbon-fiber-gravel-frameset',
    // Herstellerangabe: T47 Thread BB
    bottomBracket: 't47',
    brakeRotors: [160, 160],
    maxTireWidth: 45,
    // Herstellerangabe Rahmen 1050 g; Gabel, Sattelstütze (27,2 mm rund) und integriertes
    // Cockpit nennt der Händler nicht – geschätzt wie bei den übrigen Velobuild-Sets: 450 + 230 + 380
    weight: 2110,
    image: frameVelobuildGf003,
    photo: true,
    shopChoice: '„{size}“ · {cockpit} · „{finish}“ · „{color}“ (bei Chameleon/Ice-break Farbton nach Wunsch)',
    specs: [
      { label: 'Einsatz', value: 'Allround-Gravel (Touren, Alltag, Schotter)' },
      { label: 'Material', value: 'Carbon T800, UD' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Sattelklemme, Steuersatz, integriertes Cockpit, Spacer, Steckachsen' },
      { label: 'Gewichtsangabe', value: 'Rahmen 1050 g; Gabel, Stütze und Cockpit nennt der Händler nicht (geschätzt)' },
      { label: 'Tretlager', value: 'T47-Gewinde' },
      { label: 'Steuersatz', value: 'oben und unten 1-1/2"' },
      { label: 'Sattelstütze', value: '27,2 mm rund' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount' },
      { label: 'Reifenfreiheit', value: '700 × 45C oder 27,5 × 2,1"' },
      { label: 'Extras', value: 'Ösen für Schutzbleche, Leitungen innen durchs Cockpit' },
    ],
    variants: [vbSizes(['XS', 'S', 'M', 'L', 'XL']), VB_COCKPIT_GROUP, VB_FINISH_GROUP, VB_COLOR_GROUP],
  },
  {
    id: 'frame-velobuild-impulse',
    onlyGroupsets: ['groupset-ltwoo-grt12'],
    onlyWheels: ['wheels-elitewheels-slr-gravel'],
    imageKey: 'vbImpulse',
    bikeType: 'gravel',
    segment: 'adventure-gravel',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild Impulse (GF006)',
    description: 'Neuer Carbon-Gravelrahmen (2027) für Reifen bis 57 mm oder 29 × 2,25" – mit Staufach im Unterrohr, nur für 1x-Antrieb.',
    hint: 'Nimm den, wenn du ins grobe Gelände oder auf Bikepacking-Touren willst: Platz für 57-mm-Gravelreifen oder MTB-Reifen, Staufach für Werkzeug. Nur 1-fach-Antrieb (kein Umwerfer). Größen S/M ab Mitte Januar 2027 lieferbar.',
    // 559 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 480.74,
    url: 'https://www.velobuild.com/products/impulse-gravel-%E2%80%94-one-carbon-frameset,-two-surfaces',
    bottomBracket: 't47',
    groupsetKinds: ['mechanisch-1x'],
    brakeRotors: [160, 160],
    maxTireWidth: 57,
    // Herstellerangaben: Rahmen M 1100 g + Gabel 440 + Cockpit HB-070 365 (inkl. Steuersatz-Kit);
    // Sattelstütze nicht angegeben, 230 g wie bei den übrigen Velobuild-Stützen geschätzt
    weight: 2135,
    image: frameVelobuildImpulse,
    photo: true,
    shopChoice: '„{size}“ · Handlebar {cockpit} · Bar & Stem Size passend zur Schulterbreite · „{finish}“ · „{color}“',
    specs: [
      { label: 'Einsatz', value: 'Adventure-Gravel / Bikepacking' },
      { label: 'Material', value: 'Carbon T1000 (Rahmen, Gabel, Stütze)' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Sattelstütze, Cockpit, Steuersatz, Steckachsen' },
      { label: 'Gewichtsangabe', value: 'Rahmen XS 1000 / S 1050 / M 1100 / L 1150 g, Gabel 440 g, Cockpit HB-070 365 g' },
      { label: 'Tretlager', value: 'T47-Gewinde, 86,5 mm breit' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse, UDH-Schaltauge' },
      { label: 'Schaltung', value: 'nur 1-fach (kein Umwerfer), mechanisch oder elektronisch' },
      { label: 'Reifenfreiheit', value: '700 × 57C oder 29 × 2,25"' },
      { label: 'Extras', value: 'Staufach im Unterrohr, versteckte Sattelklemme, Leitungen innen' },
      { label: 'Lieferbar', value: 'S/M ab Mitte Januar 2027, XS/L ab Anfang März 2027' },
    ],
    variants: [
      vbSizes(['XS', 'S', 'M', 'L']),
      {
        id: 'cockpit',
        label: 'Cockpit',
        defaultOptionId: 'hb070',
        options: [
          { id: 'hb070', label: 'Integriert HB-070 (30 mm Rise, 10° Flare)', shopLabel: '„HB-070“' },
          { id: 'hb050', label: 'Integriert HB-050', shopLabel: '„HB-050“' },
          { id: 'separate', label: 'Klassisch (Vorbau + Lenker)', shopLabel: '„HB-012 (Seperate Bar & Stem)“' },
        ],
      },
      VB_FINISH_GROUP,
      VB_COLOR_GROUP,
    ],
  },

  // Zeitfahren / Triathlon
  {
    id: 'frame-bxt-tt-219',
    imageKey: 'bxtTt219',
    bikeType: 'timetrial',
    groupsetKinds: ['elektronisch'],
    hint: 'Nimm den, wenn du Triathlon mit langen Strecken fährst: Staufach im Rahmen für Riegel und Werkzeug, Innenlager, Steuersatz und Achsen sind dabei. Nur mit elektronischer Schaltung.',
    material: 'carbon',
    brand: 'BXT',
    name: 'BXT Triathlon-219',
    description: 'T1000-Carbon-Zeitfahrrahmen mit Triathlon-Lenker, Aero-Stütze und Staufach – innen verlegt, nur für elektronische Schaltung.',
    price: 2120.69,
    url: 'https://s.click.aliexpress.com/e/_c3u5H8Al',
    brakeRotors: [140, 140],
    bottomBracket: 't47',
    // Rahmen 1650 (M) + Gabel 490 + Basislenker 790 + Aufsatz 390 + Sattelstütze 240
    weight: 3560,
    image: frameBxtTt219,
    photo: true,
    specs: [
      { label: 'Einsatz', value: 'Zeitfahren / Triathlon' },
      { label: 'Material', value: 'Carbon T1000' },
      {
        label: 'Lieferumfang',
        value: 'Rahmen, Gabel, TT-Lenker mit Aufsatz, Sattelstütze, Sattelklemme, Steuersatz, Innenlager T47, Steckachsen, UDH-Schaltauge, Staufach',
      },
      { label: 'Gewichtsangabe', value: 'Rahmen bezogen auf Größe M' },
      { label: 'Lenker', value: 'Basislenker 400 × 80 mm, Aufsatz 321 oder 361 mm' },
      { label: 'Sattelstütze', value: 'Carbon, 350 mm' },
      { label: 'Gabelschaft', value: '28,6 mm' },
      { label: 'Steuersatz', value: 'oben 1-1/8" (41,8 mm), unten 1-1/2" (52 mm)' },
      { label: 'Tretlager', value: 'T47-Gewinde, 86 mm breit' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount, 140 mm' },
      { label: 'Schaltung', value: 'nur elektronisch (Di2-kompatibel)' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 30C' },
    ],
    variants: [
      {
        id: 'size',
        label: 'Rahmengröße',
        defaultOptionId: 'm',
        options: ['XS', 'S', 'M', 'L'].map((size) => ({ id: size.toLowerCase(), label: size })),
      },
      {
        id: 'extension',
        label: 'Lenkeraufsatz',
        options: [
          { id: '321', label: '321 mm' },
          { id: '361', label: '361 mm' },
        ],
      },
    ],
  },

  {
    id: 'frame-velobuild-vb-tt-023',
    imageKey: 'vbTt023',
    bikeType: 'timetrial',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild VB-TT-023',
    description: 'Carbon-Zeitfahrrahmen mit Basislenker, Aufsatz und T47-Gewindetretlager – Leitungen komplett innen.',
    hint: 'Nimm den, wenn du ein Zeitfahr- oder Triathlonrad deutlich günstiger als den BXT willst: Basislenker mit Aufsatz ist dabei, robustes T47-Tretlager. Kein Staufach, nur drei Größen (S–L).',
    // 1.099 USD bei velobuild.com (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 945.14,
    url: 'https://www.velobuild.com/products/vb-tt-023-new-t47-carbon-fiber-time-trial-frame-set-disc-integrated-cables',
    bottomBracket: 't47',
    groupsetKinds: ['elektronisch'],
    brakeRotors: [160, 160],
    maxTireWidth: 32,
    // Herstellerangaben: Rahmen M 1450 g + Gabel 425 + Vorbau 235 + TT-Lenker mit Zubehör 780 + Sattelstütze 365 (mit Metallteilen)
    weight: 3255,
    image: frameVelobuildTt023,
    photo: true,
    shopChoice: '„{size}“ · Bar Size „{barWidth}“ · „{finish}“ · „{color}“',
    specs: [
      { label: 'Einsatz', value: 'Zeitfahren / Triathlon' },
      { label: 'Material', value: 'Carbon' },
      { label: 'Lieferumfang', value: 'Rahmen, Gabel, Aero-Sattelstütze, Vorbau, TT-Basislenker mit Aufsatz' },
      { label: 'Gewichtsangabe', value: 'Rahmen 1450 g (M, unlackiert), Gabel 425 g, Vorbau 235 g, Lenker-Set 780 g, Stütze 365 g' },
      { label: 'Tretlager', value: 'T47-Gewinde, 86,5 mm breit' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsen', value: 'Flat Mount, Scheiben bis 160 mm' },
      { label: 'Schaltung', value: 'elektronisch (Di2, eTap)' },
      { label: 'Reifenfreiheit', value: 'max. 700 × 32C' },
      { label: 'Lenker', value: 'Basislenker 400/420/440 mm, Vorbau 90 mm' },
    ],
    variants: [
      vbSizes(['S', 'M', 'L']),
      {
        id: 'barWidth',
        label: 'Lenkerbreite',
        defaultOptionId: '420',
        options: ['400', '420', '440'].map((w) => ({ id: w, label: `${w} mm`, shopLabel: w })),
      },
      VB_FINISH_GROUP,
      VB_COLOR_GROUP,
    ],
  },

  // Hardtail-MTB
  {
    id: 'frame-velobuild-vb-m-097',
    imageKey: 'vbM097',
    bikeType: 'hardtail-mtb',
    hint: 'Nimm den, wenn du ein leichtes Carbon-Hardtail für Cross-Country und Trails willst. Federgabel und Cockpit kommen separat dazu – das ist im Preis schon eingerechnet.',
    material: 'carbon',
    brand: 'Velobuild',
    name: 'Velobuild VB-M-097',
    description:
      '29er-Carbon-Hardtail mit Boost-Hinterbau und Sattelstütze – dazu RockShox-Federgabel und Carbon-Cockpit für ein leichtes XC-Bike.',
    // 279 USD bei velobuild.com für alle Varianten (Stand 12/2026, Kurs 0,86), ohne Versand und Einfuhrumsatzsteuer
    price: 239.94,
    url: 'https://www.velobuild.com/products/vb-m-097-velobuild-2023-mtb-29er-boost-carbon-fiber-frame',
    bottomBracket: 't47',
    brakeRotors: [160, 160],
    // 29 × 2,3"
    maxTireWidth: 58,
    // Rahmen 1100 g (M, ohne Metallteile) + Sattelstütze 230 g + geschätzt 200 g für
    // Steuersatz (ca. 100), Steckachse 12 × 148 (ca. 60), Schaltauge und Sattelklemme
    weight: 1530,
    image: frameVbM097,
    shopChoice: '„{size}“ · Bottom Bracket „T47“ · „{finish}“',
    specs: [
      { label: 'Einsatz', value: 'Cross-Country / Trail-Hardtail, 29"' },
      { label: 'Material', value: 'Carbon' },
      { label: 'Lieferumfang', value: 'Rahmen, Sattelstütze, Steuersatz, Steckachse, Sattelklemme' },
      { label: 'Gewichtsangabe', value: 'Rahmen 1100 g (M, ohne Metallteile), Sattelstütze 230 g' },
      { label: 'Tretlager', value: 'T47, 86 mm breit – beim Händler die Variante „T47“ wählen' },
      { label: 'Steuerrohr', value: 'tapered, oben 1-1/8" (42 mm), unten 1-1/2" (52 mm)' },
      { label: 'Achse hinten', value: '12 × 148 mm Boost, SRAM-UDH-Schaltauge' },
      { label: 'Bremse hinten', value: 'Flat Mount, max. 160 mm – Adapter für MTB-Bremssättel (Post Mount) kommt dazu' },
      { label: 'Reifenfreiheit', value: 'max. 29 × 2,3"' },
      { label: 'Sattelstütze', value: 'Carbon, 31,6 × 400 mm, Klemme 34,9 mm' },
    ],
    variants: [
      {
        id: 'size',
        label: 'Rahmengröße',
        defaultOptionId: 'm',
        options: ['S', 'M', 'L', 'XL'].map((size) => ({ id: size.toLowerCase(), label: size, shopLabel: size })),
      },
      // Nur T47 – PF92 bieten wir nicht an. Als feste Auswahl sichtbar, damit beim Bestellen niemand PF92 erwischt.
      { id: 'frameBottomBracket', label: 'Tretlager', options: [{ id: 't47', label: 'T47 (86 mm)', shopLabel: 'T47' }] },
      {
        id: 'finish',
        label: 'Oberfläche',
        options: [
          { id: 'matt', label: 'Matt', shopLabel: 'Matte' },
          { id: 'glossy', label: 'Glänzend', shopLabel: 'Glossy' },
        ],
      },
      {
        id: 'forkTravel',
        label: 'Federweg Gabel',
        defaultOptionId: '120',
        options: [
          { id: '100', label: '100 mm (Cross-Country)' },
          { id: '120', label: '120 mm (Trail)' },
        ],
      },
    ],
    extraParts: [
      {
        id: 'fork',
        label: 'Federgabel',
        name: 'RockShox Recon Silver RL 29"',
        url: 'https://www.bike24.de/p1375502.html',
        price: 279.99,
        // RockShox-Angabe ca. 2050 g (ungekürzter Schaft)
        weight: 2050,
        shopChoice: 'Variante „{forkTravel}mm – 51mm Offset – Tapered – 15x110mm Boost“',
        priceTable: [
          { when: { forkTravel: '120' }, price: 279.99, weight: 2050 },
          { when: { forkTravel: '100' }, price: 325.99, weight: 2030 },
        ],
      },
      {
        id: 'cockpit',
        label: 'Cockpit',
        name: 'Carbon-MTB-Lenker mit integriertem Vorbau',
        url: 'https://s.click.aliexpress.com/e/_c4V7Qvmt',
        price: 27.59,
        weight: 260,
        shopChoice: 'Breite × Vorbaulänge passend zur Größe, z. B. „760x80mm“ (S/M) oder „780x90mm“ (L/XL)',
      },
      {
        id: 'brakeAdapter',
        label: 'Bremsadapter hinten',
        name: 'ZTTO Adapter Flat Mount → Post Mount',
        url: 'https://s.click.aliexpress.com/e/_c3lYbFKp',
        price: 6.69,
        // geschätzt inkl. Schrauben
        weight: 30,
        shopChoice: '„Rear 160mm adapter“',
      },
    ],
  },
]

/* ------------------------------ Schaltung ------------------------------ */

export type GroupsetKind = 'mechanisch-2x' | 'mechanisch-1x' | 'elektronisch'

export interface CatalogGroupset extends ConfigurablePart {
  id: string
  bikeTypes: BikeType[]
  kind: GroupsetKind
  /** Hersteller, nur bei echten Katalogprodukten gesetzt. */
  brand?: string
  name: string
  description: string
  price: number
  /** Kleiner optionaler Layer (z. B. Kurbel/Schaltwerk-Icon). */
  image: string
  /**
   * Echtes Produktfoto statt freigestelltem Layer: wird nur auf der
   * Auswahlkarte gezeigt, nicht über den Rahmen auf die Bike-Canvas gelegt.
   */
  photo?: boolean
  /** Freilauf-Standard der Kassette; legt bei Laufrädern mit Freilauf-Auswahl die Variante fest. */
  freehub?: Freehub
  /** Bremsscheiben sind im Set – die Standard-Bremsscheiben entfallen. */
  includesRotors?: boolean
  /**
   * Aufnahme der Bremsscheiben aus dem Set. Ohne Angabe Center Lock – so
   * auch die Standard-Bremsscheiben. Legt bei Laufrädern mit Auswahl die Nabe fest.
   */
  rotorMount?: RotorMount
  /**
   * Teile, die nicht im Set sind und separat gekauft werden (z. B. Kurbel,
   * Kassette, Kette). Sie erscheinen bei den Standardkomponenten und hängen
   * von den Unterauswahlen der Schaltgruppe ab.
   */
  extraParts?: ExtraPart[]
}

/** Separat zu kaufendes Teil einer Schaltgruppe. */
export interface ExtraPart {
  id: string
  label: string
  name: string
  url: string
  price: number
  weight?: number
  /** Produktfoto, wird bei der Schaltgruppe unter „kommt separat dazu“ gezeigt. */
  image?: string
  /** `{gruppen-id}` wird wie bei `shopChoice` durch die Unterauswahl der Schaltgruppe ersetzt. */
  shopChoice?: string
  /** Preis/Gewicht je Kombination der Unterauswahlen; die erste passende Zeile gilt. */
  priceTable?: { when: VariantSelection; price: number; weight?: number }[]
  /** Nur dabei, wenn die Unterauswahl passt, z. B. { drivetrain: 'shimano-105' }. */
  when?: VariantSelection
}

/** Zusatzteile eines Teils (Schaltgruppe, Rahmen) für die gewählten Unterauswahlen, mit Preis, Gewicht und Händler-Auswahl. */
export function getExtraParts(
  groupset: (ConfigurablePart & { extraParts?: ExtraPart[] }) | undefined,
  selection: VariantSelection,
) {
  if (!groupset?.extraParts) return []
  const chosen: VariantSelection = Object.fromEntries(
    getSelectedVariantOptions(groupset, selection).map(({ group, option }) => [group.id, option.id]),
  )
  const matches = (when: VariantSelection) => Object.entries(when).every(([groupId, optionId]) => chosen[groupId] === optionId)
  return groupset.extraParts
    .filter((part) => !part.when || matches(part.when))
    .map((part) => {
      const row = part.priceTable?.find(({ when }) => matches(when))
      return {
        id: part.id,
        label: part.label,
        name: part.name,
        url: part.url,
        image: part.image,
        price: row?.price ?? part.price,
        weight: row ? row.weight : part.weight,
        shopChoice: getShopChoice({ ...groupset, shopChoice: part.shopChoice }, selection),
      }
    })
}

export type Freehub = 'shimano-hg' | 'sram-xdr' | 'shimano-ms'

/** Aufnahme der Bremsscheiben an der Nabe. */
export type RotorMount = 'centerlock' | '6-bolt'

/** Preise der Shimano-105-Kurbel FC-R7100 (ohne Innenlager) je Kurbellänge und Kettenblatt. */
const R7100_CRANK_PRICES: Record<string, [number, number]> = {
  '160': [96.99, 105.69],
  '165': [97.39, 105.99],
  '170': [90.69, 99.69],
  '172.5': [93.99, 102.69],
  '175': [87.39, 96.39],
}

export const DEFAULT_GROUPSET_CATALOG: CatalogGroupset[] = [
  // Mechanisch, 2-fach – passend für Rennrad und Gravel
  { id: 'groupset-2x-einsteiger', bikeTypes: ['rennrad', 'gravel'], kind: 'mechanisch-2x', name: '2x Einsteiger-Schaltung', description: 'Zuverlässige 2-fach Schaltung mit großer Bandbreite – einfach zu warten.', price: 139, image: groupsetEinsteiger },
  { id: 'groupset-2x-mittelklasse', bikeTypes: ['rennrad', 'gravel'], kind: 'mechanisch-2x', name: '2x Mittelklasse-Schaltung', description: 'Präzisere Gangwechsel und geringeres Gewicht als die Einsteigerstufe.', price: 299, image: groupsetMittelklasse },
  { id: 'groupset-2x-performance', bikeTypes: ['rennrad', 'gravel'], kind: 'mechanisch-2x', name: '2x Performance-Schaltung', description: 'Leichtbau-Komponenten für schnelle, verlustarme Gangwechsel.', price: 649, image: groupsetPerformance },

  // Mechanisch, 1-fach – Gravel
  { id: 'groupset-1x-einsteiger', bikeTypes: ['gravel'], kind: 'mechanisch-1x', name: '1x Einsteiger-Schaltung', description: 'Simple 1-fach Schaltung ohne Umwerfer – weniger Technik, weniger Wartung.', price: 159, image: groupsetEinsteiger },
  { id: 'groupset-1x-mittelklasse', bikeTypes: ['gravel'], kind: 'mechanisch-1x', name: '1x Mittelklasse-Schaltung', description: 'Breite Kassette für viel Bandbreite bei nur einem Kettenblatt.', price: 329, image: groupsetMittelklasse },
  { id: 'groupset-1x-performance', bikeTypes: ['gravel'], kind: 'mechanisch-1x', name: '1x12 Performance-Schaltung', description: 'Präzises 1x12-Setup mit Clutch-Schaltwerk für ruhigen Kettenlauf.', price: 679, image: groupsetPerformance },

  // Elektronisch – Premium-Option für Rennrad und Gravel
  {
    id: 'groupset-ltwoo-er7',
    imageKey: 'er7',
    bikeTypes: ['rennrad', 'gravel'],
    kind: 'elektronisch',
    brand: 'LTWOO',
    name: 'LTWOO ER7 2x12',
    description: 'Elektronische 2x12-Gruppe mit App-Einstellung, Scheibenbremsen und 50/34-Kurbel.',
    price: 568.39,
    url: 'https://s.click.aliexpress.com/e/_c4VO1vKZ',
    // Geschätzt aus den Einzelangaben: Hebel 500 + 2 Bremssättel ca. 260 + Kurbel ca. 780 (Stahlachse)
    // + Kassette ca. 270 + Kette ca. 255 + Innenlager 98 + Schaltwerk/Umwerfer ca. 410 + Akku ca. 100
    // + Leitungen/Kabel ca. 100. Zum Vergleich: Shimano 105 R7020 wiegt ohne Scheiben 2478 g.
    weight: 2770,
    freehub: 'shimano-hg',
    image: groupsetLtwooEr7,
    photo: true,
    specs: [
      { label: 'Typ', value: 'Elektronisch, 2 × 12-fach' },
      {
        label: 'Lieferumfang',
        value: 'Schaltwerk, Umwerfer, Kassette, Kurbel, Innenlager BSA24, Kette, Akku, Bremssättel, Schalt-/Bremshebel',
      },
      { label: 'Schaltwerk', value: '10–12-fach per App, Kassette 11–32T, IPX7' },
      { label: 'Umwerfer', value: 'max. 54T, Kapazität 16T, Kettenlinie 44,5–46,5 mm, 61–66°' },
      { label: 'Stromversorgung', value: 'Akku in der Sattelstütze, Laden per USB-C' },
      { label: 'Kassette', value: 'ZRACE 12-fach, 11–32T, Shimano HG, Alu-Spider' },
      { label: 'Kurbel', value: 'L-TWOO (SENICX), 50/34T, 24-mm-Stahlachse' },
      { label: 'Innenlager', value: 'BSA-24 (98 g) im Set' },
      { label: 'Kette', value: 'L-TWOO 12-fach, 126 Glieder (KMC)' },
      { label: 'Bremsen', value: 'Bremssättel 198 g, Schalt-/Bremshebel 500 g (je Paar)' },
    ],
    variants: [
      {
        id: 'crankLength',
        label: 'Kurbellänge',
        defaultOptionId: '170',
        options: [
          { id: '165', label: '165 mm' },
          { id: '170', label: '170 mm' },
        ],
      },
    ],
  },
  {
    id: 'groupset-shimano-105-r7100',
    imageKey: 'r7100',
    bikeTypes: ['rennrad'],
    kind: 'mechanisch-2x',
    brand: 'Shimano',
    name: 'Shimano 105 R7100 2x12',
    description: 'Mechanische 2x12-Rennradgruppe von Shimano mit hydraulischen Scheibenbremsen und Bremsscheiben im Set.',
    hint: 'Nimm das, wenn du eine bewährte Markengruppe vom deutschen Händler willst: mechanisch, 12-fach, Ersatzteile überall zu bekommen – ohne Akku und ohne Zoll.',
    // bike-components, Stand 14.12.2026 (reduziert, 30-Tage-Bestpreis 689 €)
    price: 599,
    url: 'https://www.awin1.com/cread.php?awinmid=117233&awinaffid=3187850&ued=https%3A%2F%2Fwww.bike-components.com%2Fde-de%2Fp%2F105-r7100-gruppe-2x12-294539',
    // Shimano-Angabe ohne Innenlager: Kurbel 50/34T 172,5 mm, Kassette 11–34T, Scheiben 160 mm
    weight: 3026,
    freehub: 'shimano-hg',
    includesRotors: true,
    image: groupsetShimano105,
    photo: true,
    shopChoice: '„{crankset}“',
    specs: [
      { label: 'Typ', value: 'Mechanisch, 2 × 12-fach' },
      {
        label: 'Lieferumfang',
        value: 'Schalt-/Bremshebel ST-R7120, Bremssättel BR-R7170 mit Leitungen, Kurbel FC-R7100, Schaltwerk, Umwerfer, Kassette, Kette, 2 Bremsscheiben, Züge und Hüllen',
      },
      // Getrennt vom Lieferumfang: Steht dort „Innenlager“, zieht die Gewichtsrechnung eins ab
      { label: 'Nicht im Set', value: 'Innenlager – kommt passend zum Rahmen dazu' },
      { label: 'Kurbel', value: 'Shimano Hollowtech II, 24-mm-Stahlachse' },
      { label: 'Kassette', value: 'Shimano CS-R7101, 11–34T, HG-Freilauf (11- oder 12-fach)' },
      { label: 'Bremsen', value: 'Hydraulisch, Flat Mount, befüllt – nach der Montage entlüften' },
      { label: 'Bremsscheiben', value: '2 × Shimano SM-RT70 Center Lock im Set' },
      { label: 'Schrauben Bremse hinten', value: 'für 25 mm Rahmenstärke – vor der Montage am Rahmen nachmessen' },
      { label: 'Kurbellängen', value: 'zurzeit nur 160 und 175 mm lieferbar (Stand 12/2026)' },
    ],
    variants: [
      {
        // Kettenblätter und Länge gibt es beim Händler nur als feste Kombination; hier nur die lieferbaren
        id: 'crankset',
        label: 'Kettenblätter / Kurbellänge',
        defaultOptionId: '50-34-175',
        options: [
          { id: '50-34-160', label: '50/34T, 160 mm', shopLabel: '11-34 | 34-50 | 160,0 mm' },
          { id: '50-34-175', label: '50/34T, 175 mm', shopLabel: '11-34 | 34-50 | 175,0 mm' },
          { id: '52-36-175', label: '52/36T, 175 mm', shopLabel: '11-34 | 36-52 | 175,0 mm' },
        ],
      },
    ],
    priceTable: [{ when: { crankset: '50-34-160' }, price: 469 }],
  },
  {
    id: 'groupset-ltwoo-grt12',
    imageKey: 'grt12',
    bikeTypes: ['gravel'],
    kind: 'mechanisch-1x',
    brand: 'LTWOO',
    name: 'LTWOO GRT12 1x12',
    description: 'Mechanische 1x12-Gravelgruppe mit hydraulischen Scheibenbremsen und großer Kassette bis 50T.',
    price: 356.99,
    url: 'https://s.click.aliexpress.com/e/_c4Nf8s9j',
    // Geschätzt: Hebel ca. 500 + Sättel ca. 260 + Schaltwerk ca. 300 + Kurbel ca. 600 + Kassette ca. 450
    // + Kette ca. 260 + Innenlager ca. 90 + 2 Scheiben ca. 260 + Leitungen ca. 100
    weight: 2900,
    freehub: 'shimano-hg',
    includesRotors: true,
    image: groupsetLtwooGrt12,
    photo: true,
    specs: [
      { label: 'Typ', value: 'Mechanisch, 1 × 12-fach, GRX-Style' },
      { label: 'Lieferumfang', value: 'Schalt-/Bremshebel, Bremssättel, Schaltwerk, Kurbel, Kassette, Kette, Innenlager, 2 Bremsscheiben' },
      { label: 'Innenlager', value: 'im Set, passend zum Rahmen (BSA, BB86/92, PF30 oder BB30)' },
      { label: 'Kurbel', value: 'ZRACE, DUB-Achse 29 mm' },
      { label: 'Bremsscheiben', value: '2 × Center Lock im Set' },
      { label: 'Kassette', value: 'HG-Aufnahme – auf Rennrad-Freiläufen evtl. 1,85-mm-Spacer nötig' },
      { label: 'Bremsen', value: 'Hydraulische Scheibenbremsen inkl. Bremsscheiben' },
      { label: 'Material', value: 'Aluminium' },
    ],
    variants: [
      {
        id: 'cassette',
        label: 'Farbe / Kassette',
        options: [
          { id: 'silver-11-46', label: 'Silber, 11–46T' },
          { id: 'silver-11-50', label: 'Silber, 11–50T', priceDelta: 4.4 },
          { id: 'black-11-50', label: 'Schwarz, 11–50T', priceDelta: 28.4 },
          { id: 'gold-11-50', label: 'Gold, 11–50T', priceDelta: 40.4 },
        ],
      },
      {
        id: 'chainring',
        label: 'Kettenblatt',
        defaultOptionId: '40',
        options: ['38', '40', '42', '44'].map((teeth) => ({ id: teeth, label: `${teeth}T` })),
      },
      {
        id: 'bottomBracket',
        label: 'Tretlager',
        options: [
          { id: 'bsa', label: 'BSA' },
          { id: 'bb86', label: 'BB86/92' },
          { id: 'pf30', label: 'PF30' },
          { id: 'bb30', label: 'BB30' },
        ],
      },
      {
        id: 'crankLength',
        label: 'Kurbellänge',
        defaultOptionId: '170',
        options: [
          { id: '165', label: '165 mm' },
          { id: '170', label: '170 mm' },
          { id: '172.5', label: '172,5 mm' },
          { id: '175', label: '175 mm' },
        ],
      },
    ],
  },

  // Zeitfahren – Kurbel, Kassette und Kette sind nicht im Set
  {
    id: 'groupset-ltwoo-er9-tt',
    imageKey: 'er9tt',
    bikeTypes: ['timetrial'],
    kind: 'elektronisch',
    brand: 'LTWOO',
    name: 'LTWOO eR9 TT 2x12',
    description: 'Elektronische 2x12-Zeitfahrgruppe mit TT-Bremshebeln, Schalttasten am Aufsatz und hydraulischen Scheibenbremsen. Kurbel, Kassette und Kette kommen von Shimano 105 dazu.',
    price: 969.39,
    url: 'https://s.click.aliexpress.com/e/_c3ObDgtj',
    // Geschätzt (Händler nennt kein Gewicht): TT-Hebel und Schalttasten ca. 400 + Schaltwerk ca. 300
    // + Umwerfer ca. 160 + Bremssättel ca. 260 + Akku ca. 120 + Kabel/Leitungen ca. 110
    weight: 1350,
    freehub: 'shimano-hg',
    image: groupsetLtwooEr9Tt,
    photo: true,
    specs: [
      { label: 'Typ', value: 'Elektronisch, 2 × 12-fach, Zeitfahren' },
      {
        label: 'Lieferumfang',
        value: 'TT-Brems-/Schalthebel, Schalttasten für den Aufsatz, Schaltwerk, Umwerfer, hydraulische Flat-Mount-Bremssättel, Akku 800 mAh, Kabel, USB-C-Ladekabel',
      },
      { label: 'Nicht im Set', value: 'Kurbel, Innenlager, Kassette, Kette, Bremsscheiben – kommen separat dazu' },
      { label: 'Stromversorgung', value: 'Akku (Röhre) im Rahmen bzw. in der Sattelstütze, Laden per USB-C' },
      { label: 'Bremsen', value: 'Hydraulisch, Flat Mount' },
    ],
    variants: [
      {
        id: 'drivetrain',
        label: 'Antrieb',
        options: [{ id: 'shimano-105', label: 'Shimano 105 (Kurbel R7100, Kassette, Kette)' }],
      },
      {
        id: 'crankLength',
        label: 'Kurbellänge',
        defaultOptionId: '172.5',
        // Reihenfolge explizit: Object.keys stellt '172.5' hinter die ganzzahligen Längen
      options: ['160', '165', '170', '172.5', '175'].map((length) => ({ id: length, label: `${length.replace('.', ',')} mm` })),
      },
      {
        id: 'chainring',
        label: 'Kettenblätter',
        defaultOptionId: '52-36',
        options: [
          { id: '50-34', label: '50/34T' },
          { id: '52-36', label: '52/36T' },
        ],
      },
      {
        id: 'cassette',
        label: 'Kassette',
        options: [
          { id: '11-34', label: '11–34T (Shimano 105 R7101)' },
          { id: '11-36', label: '11–36T (Shimano HG710)' },
        ],
      },
    ],
    extraParts: [
      {
        id: 'crank',
        label: 'Kurbel',
        name: 'Shimano 105 FC-R7100 2x12',
        url: 'https://s.click.aliexpress.com/e/_c3gb13Tx',
        image: crankShimano105,
        price: 93.99,
        // ca. Herstellerangabe für 172,5 mm, 50/34T
        weight: 754,
        shopChoice: '„R7100 2X12speed“ · „{crankLength}mm“ · „{chainring}T“ · „Without BB“',
        when: { drivetrain: 'shimano-105' },
        priceTable: Object.entries(R7100_CRANK_PRICES).flatMap(([crankLength, [small, large]]) => [
          { when: { crankLength, chainring: '50-34' }, price: small, weight: 754 },
          { when: { crankLength, chainring: '52-36' }, price: large, weight: 754 },
        ]),
      },
      {
        id: 'cassette',
        label: 'Kassette',
        name: 'Shimano 105 12-fach Kassette',
        url: 'https://s.click.aliexpress.com/e/_c3qsNAVT',
        image: cassetteShimano105,
        price: 49.39,
        shopChoice: '„{cassette}“',
        when: { drivetrain: 'shimano-105' },
        priceTable: [
          { when: { cassette: '11-34' }, price: 49.39, weight: 367 },
          // Shimano CS-HG710-12, ca. 380 g
          { when: { cassette: '11-36' }, price: 78.39, weight: 380 },
        ],
      },
      {
        id: 'chain',
        label: 'Kette',
        name: 'Shimano CN-M7100 12-fach',
        url: 'https://s.click.aliexpress.com/e/_c44yWOlx',
        price: 25.79,
        weight: 252,
        shopChoice: '„HG7100-12Speed(126L)“',
        when: { drivetrain: 'shimano-105' },
      },
    ],
  },
  // Hardtail-MTB – Boost-Kurbeln mit 24-mm-Achse, Kassetten mit HG-Freilauf
  {
    id: 'groupset-ltwoo-ax12',
    imageKey: 'ax12',
    bikeTypes: ['hardtail-mtb'],
    kind: 'mechanisch-1x',
    brand: 'LTWOO',
    name: 'LTWOO AX12 1x12 Komplettset',
    description:
      'Mechanische 1x12-MTB-Gruppe mit ZRACE-Kurbel, Kassette bis 52T, Kette und hydraulischen Scheibenbremsen samt 160-mm-Scheiben – alles in einem Paket.',
    // 141,69–148,69 € je nach Variante, ohne Versand (ca. 45 €)
    price: 147.69,
    url: 'https://s.click.aliexpress.com/e/_c39WJFDR',
    // Summe der Händlerangaben: Hebel 145 + Schaltwerk 310 + Kurbel 703 + Bremshebel 2 × 115
    // + Bremssättel 2 × 170; geschätzt: Kassette 470, Kette 260, Scheiben 2 × 120, Lager 90, Leitungen 100
    weight: 2890,
    freehub: 'shimano-hg',
    includesRotors: true,
    rotorMount: '6-bolt',
    image: groupsetLtwooAx12,
    shopChoice: '„{cassette} Cassette“ · „{chainring}T“ · „{bottomBracket}“ · „{crankLength}mm“',
    specs: [
      { label: 'Typ', value: 'Mechanisch, 1 × 12-fach, MTB' },
      {
        label: 'Lieferumfang',
        value: 'Schalthebel, Schaltwerk, Kurbel, Innenlager, Kassette, Kette, 2 Bremshebel, 2 Bremssättel, 2 Bremsscheiben 160 mm (6-Loch)',
      },
      { label: 'Schaltwerk', value: 'LTWOO AX12, max. 52T, ca. 310 g' },
      { label: 'Kurbel', value: 'ZRACE Blade, 24-mm-Stahlachse, Direct-Mount-Blatt mit 3 mm Boost-Versatz, 703 g' },
      { label: 'Innenlager', value: 'BSA oder BB92 im Set – für T47-Rahmen kommt ein T47-Lager dazu' },
      { label: 'Kassette', value: 'ZRACE 12-fach, HG-Freilauf' },
      { label: 'Bremsen', value: 'ZRACE MT-100, hydraulisch, 2 Kolben, Mineralöl, Post-Mount-Adapter dabei' },
      { label: 'Versand', value: 'ca. 45 € extra' },
    ],
    variants: [
      {
        id: 'cassette',
        label: 'Kassette',
        options: [
          { id: '11-50T', label: '11–50T' },
          { id: '11-52T', label: '11–52T' },
        ],
      },
      {
        id: 'chainring',
        label: 'Kettenblatt',
        defaultOptionId: '32',
        options: ['32', '34', '36', '38'].map((teeth) => ({ id: teeth, label: `${teeth}T` })),
      },
      {
        id: 'bottomBracket',
        label: 'Tretlager',
        options: [
          { id: 'bsa', label: 'BSA', shopLabel: 'BSA' },
          { id: 'bb92', label: 'BB92', shopLabel: 'BB92' },
        ],
      },
      {
        id: 'crankLength',
        label: 'Kurbellänge',
        defaultOptionId: '170',
        options: [
          { id: '170', label: '170 mm' },
          { id: '175', label: '175 mm' },
        ],
      },
    ],
  },
  {
    id: 'groupset-shimano-deore-m5100',
    imageKey: 'deore',
    bikeTypes: ['hardtail-mtb'],
    kind: 'mechanisch-1x',
    brand: 'Shimano',
    name: 'Shimano Deore M5100 1x11',
    description:
      'Bewährte Shimano-1x11-Schaltung mit Sunshine-Kassette und Kette. Kurbel (GOLDIX) und Bremsen (ZRACE M1) kommen separat dazu.',
    price: 128.99,
    url: 'https://s.click.aliexpress.com/e/_c4sWH3eZ',
    // Schalthebel ca. 120 + Schaltwerk 316 + Kette ca. 260 + Kassette (je nach Bandbreite)
    weight: 1230,
    freehub: 'shimano-hg',
    image: groupsetShimanoDeore,
    shopChoice: '„{cassette}{color} W“ (W = mit Kette)',
    specs: [
      { label: 'Typ', value: 'Mechanisch, 1 × 11-fach, MTB' },
      { label: 'Lieferumfang', value: 'Schalthebel, Schaltwerk, Kassette (Sunshine), Kette' },
      { label: 'Nicht im Set', value: 'Kurbel, Innenlager, Bremsen, Bremsscheiben – kommen separat dazu' },
      { label: 'Schaltwerk', value: 'Shimano Deore RD-M5100, max. 51T' },
      { label: 'Kassette', value: 'Sunshine 11-fach, HG-Freilauf – 11–52T bieten wir nicht an, das Schaltwerk ist nur bis 51T freigegeben' },
    ],
    variants: [
      {
        id: 'cassette',
        label: 'Kassette',
        defaultOptionId: '11-46T',
        options: [
          { id: '11-42T', label: '11–42T', weight: 1150 },
          { id: '11-46T', label: '11–46T', weight: 1230 },
          { id: '11-50T', label: '11–50T', weight: 1290 },
        ],
      },
      {
        id: 'color',
        label: 'Kassettenfarbe',
        defaultOptionId: 'black',
        options: [
          { id: 'black', label: 'Schwarz', shopLabel: ' Black' },
          { id: 'silver', label: 'Silber', shopLabel: '' },
        ],
      },
      {
        id: 'chainring',
        label: 'Kettenblatt',
        defaultOptionId: '32',
        options: [
          { id: '32', label: '32T' },
          { id: '34', label: '34T' },
        ],
      },
      {
        id: 'crankLength',
        label: 'Kurbellänge',
        defaultOptionId: '170',
        options: [
          { id: '165', label: '165 mm' },
          { id: '170', label: '170 mm' },
          { id: '175', label: '175 mm' },
        ],
      },
      {
        id: 'brake',
        label: 'Bremsen',
        options: [
          { id: 'x2', label: 'ZRACE M1 X2 (2 Kolben, XC/Trail)', shopLabel: 'X2' },
          { id: 'x4', label: 'ZRACE M1 X4 (4 Kolben, mehr Bremskraft)', shopLabel: 'X4' },
        ],
      },
    ],
    // Preis je Kassette × Farbe, jeweils Variante „W“ (mit Kette)
    priceTable: [
      { when: { cassette: '11-42T', color: 'black' }, price: 120.69 },
      { when: { cassette: '11-46T', color: 'black' }, price: 128.99 },
      { when: { cassette: '11-50T', color: 'black' }, price: 137.39 },
      { when: { cassette: '11-42T', color: 'silver' }, price: 126.99 },
      { when: { cassette: '11-46T', color: 'silver' }, price: 131.69 },
      { when: { cassette: '11-50T', color: 'silver' }, price: 126.99 },
    ],
    extraParts: [
      {
        id: 'crank',
        label: 'Kurbel',
        name: 'GOLDIX MTB-Kurbel, 24-mm-Achse',
        url: 'https://s.click.aliexpress.com/e/_c33i08Az',
        price: 52.39,
        // geschätzt: Hohlkurbel aus Alu mit Direct-Mount-Blatt
        weight: 680,
        shopChoice: '„Crank {chainring}T“ (ohne BB) · „{crankLength}mm“ – Blatt mit 3 mm Versatz (Boost)',
        priceTable: [
          { when: { chainring: '32' }, price: 52.39, weight: 680 },
          { when: { chainring: '34' }, price: 46.59, weight: 690 },
        ],
      },
      {
        id: 'brakes',
        label: 'Bremsen',
        name: 'ZRACE M1 hydraulische Scheibenbremsen',
        url: 'https://s.click.aliexpress.com/e/_c30fV2Iz',
        price: 90.39,
        // Hebel je 104 g laut Händler; Sättel, Leitungen und Öl geschätzt
        weight: 520,
        shopChoice: '„{brake} black full set“',
        priceTable: [
          { when: { brake: 'x2' }, price: 90.39, weight: 520 },
          { when: { brake: 'x4' }, price: 123.39, weight: 600 },
        ],
      },
    ],
  },
]

/* ------------------------------ Laufräder ------------------------------ */

export type WheelMaterial = 'alu' | 'carbon'

export interface CatalogWheelset extends ConfigurablePart {
  id: string
  bikeTypes: BikeType[]
  material: WheelMaterial
  /** Hersteller, nur bei echten Katalogprodukten gesetzt. */
  brand?: string
  name: string
  description: string
  price: number
  image: string
  /**
   * Echtes Produktfoto statt freigestelltem Layer: wird nur auf der
   * Auswahlkarte gezeigt, nicht über den Rahmen auf die Bike-Canvas gelegt.
   */
  photo?: boolean
  /** Für Felgenbremsen – passt nicht an Rahmen mit Scheibenbremse (Warnung im Konfigurator). */
  rimBrake?: boolean
}

function rimSpecs(outer: string, inner: string, erd: string, tires: string): PartSpec[] {
  return [
    { label: 'Außenbreite', value: outer },
    { label: 'Innenbreite', value: inner },
    { label: 'ERD', value: erd },
    { label: 'Empfohlene Reifen', value: tires },
  ]
}

export const DEFAULT_WHEELS_CATALOG: CatalogWheelset[] = [
  { id: 'wheels-rennrad-alu-basic', bikeTypes: ['rennrad'], material: 'alu', name: 'Alu-Laufräder Alltag', description: 'Stabile Alu-Laufräder für den Alltag – langlebig und pflegeleicht.', price: 119, image: wheelsAlltag },
  { id: 'wheels-rennrad-alu-sport', bikeTypes: ['rennrad'], material: 'alu', name: 'Alu-Laufräder Sport', description: 'Leichtere Alu-Laufräder für spürbar agileres Fahrverhalten.', price: 219, image: wheelsSport },
  {
    id: 'wheels-elitewheels-ent-2-0',
    imageKey: 'ent2',
    bikeTypes: ['rennrad', 'timetrial'],
    material: 'carbon',
    brand: 'Elitewheels',
    name: 'Elitewheels ENT 2.0',
    description: 'Tubeless-Carbon-Laufradsatz in sechs Felgenhöhen – vom leichten Kletterer bis zum 82-mm-Aero-Laufrad.',
    price: 349,
    url: 'https://s.click.aliexpress.com/e/_c38esKvx',
    // Laufradsatz-Gewicht (± 4 %) hängt von der Felgenhöhe ab, siehe Optionen; 50 mm als Basis.
    weight: 1620,
    image: wheelsEliteEnt20,
    photo: true,
    specs: [
      { label: 'Material', value: 'Carbon' },
      { label: 'Laufradgröße', value: '700C' },
      { label: 'Reifen', value: 'Tubeless-ready' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsscheiben-Aufnahme', value: 'Center Lock' },
    ],
    variants: [
      {
        id: 'rimDepth',
        label: 'Felgenhöhe',
        defaultOptionId: '50',
        // Fürs Zeitfahren sind 55–82 mm empfohlen
        defaultByBikeType: { timetrial: '60' },
        options: [
          { id: '30', label: '30 mm', weight: 1563, maxTireWidth: 38, specs: rimSpecs('28 mm', '18,5 mm', '579 mm', '700 × 25–38C') },
          { id: '38', label: '38 mm', weight: 1573, maxTireWidth: 43, specs: rimSpecs('28 mm', '21 mm', '563 mm', '700 × 25–43C') },
          { id: '50', label: '50 mm', weight: 1620, maxTireWidth: 43, specs: rimSpecs('28 mm', '21 mm', '539 mm', '700 × 25–43C') },
          { id: '55', label: '55 mm', weight: 1715, maxTireWidth: 43, specs: rimSpecs('31 mm', '21 mm', '529 mm', '700 × 25–43C') },
          { id: '60', label: '60 mm', weight: 1768, maxTireWidth: 43, specs: rimSpecs('28 mm', '21 mm', '519 mm', '700 × 25–43C') },
          { id: '82', label: '82 mm', weight: 1943, maxTireWidth: 43, specs: rimSpecs('31 mm', '21 mm', '475 mm', '700 × 25–43C') },
        ],
      },
      {
        id: 'bearing',
        label: 'Lager',
        options: [
          { id: 'steel', label: 'Stahllager' },
          { id: 'ceramic', label: 'Keramiklager' },
        ],
      },
      {
        id: 'freehub',
        label: 'Freilauf',
        options: [
          { id: 'shimano-hg', label: 'Shimano HG 10/11/12-fach' },
          { id: 'sram-xdr', label: 'SRAM XDR 12-fach' },
          { id: 'shimano-ms', label: 'Shimano Micro Spline 12-fach' },
        ],
      },
    ],
    // Preis je Felgenhöhe × Lager
    priceTable: [
      ...['30', '38', '50'].flatMap((rimDepth) => [
        { when: { rimDepth, bearing: 'steel' }, price: 349.99 },
        { when: { rimDepth, bearing: 'ceramic' }, price: 394 },
      ]),
      ...['55', '60'].flatMap((rimDepth) => [
        { when: { rimDepth, bearing: 'steel' }, price: 356 },
        { when: { rimDepth, bearing: 'ceramic' }, price: 402 },
      ]),
      { when: { rimDepth: '82', bearing: 'steel' }, price: 364 },
      { when: { rimDepth: '82', bearing: 'ceramic' }, price: 409 },
    ],
  },
  {
    id: 'wheels-elitewheels-aero-tt',
    imageKey: 'aerott',
    bikeTypes: ['timetrial'],
    material: 'carbon',
    brand: 'Elitewheels',
    name: 'Elitewheels AERO TT',
    description: 'Zeitfahr-Kombi aus 82-mm-Vorderrad und geschlossenem Scheibenrad hinten – Achtung: nur für Felgenbremse.',
    price: 922.99,
    url: 'https://s.click.aliexpress.com/e/_c3DBVtnL',
    // Scheibenrad 1290 g laut Händler + 82-mm-Vorderrad ca. 870 g (geschätzt, halber ENT-82-Satz)
    weight: 2160,
    rimBrake: true,
    image: wheelsEliteAeroTt,
    photo: true,
    specs: [
      { label: 'Bremse', value: 'Felgenbremse – keine Aufnahme für Bremsscheiben' },
      { label: 'Material', value: 'Carbon, UD matt, PMI-Schaumkern' },
      { label: 'Laufradgröße', value: '700C' },
      { label: 'Vorderrad', value: '82 mm hoch, 28 mm breit' },
      { label: 'Hinterrad', value: 'Scheibenrad, 12 × 142 mm, 1290 g' },
      { label: 'Reifen', value: 'Tubeless-ready, 700 × 23–28C' },
      { label: 'Fahrergewicht', value: 'max. 130 kg' },
    ],
    variants: [
      // Nur eine Ausführung; die Felgenhöhe legt die Ventillänge der Schläuche fest.
      { id: 'rimDepth', label: 'Felgenhöhe', options: [{ id: '82', label: '82 mm vorne, Scheibe hinten', maxTireWidth: 28 }] },
    ],
  },
  { id: 'wheels-rennrad-carbon-aero', bikeTypes: ['rennrad'], material: 'carbon', name: 'Carbon-Laufräder Aero', description: 'Aerodynamische Carbon-Laufräder für maximale Performance.', price: 649, image: wheelsAero },

  {
    id: 'wheels-elitewheels-slr-gravel',
    imageKey: 'slr',
    bikeTypes: ['gravel'],
    material: 'carbon',
    brand: 'Elitewheels',
    name: 'Elitewheels SLR Gravel',
    description: 'Breiter Tubeless-Carbon-Laufradsatz für Gravel mit 24–25 mm Innenweite und Platz für bis zu 50-mm-Reifen.',
    price: 446.99,
    url: 'https://s.click.aliexpress.com/e/_c3hizf8z',
    // Laufradsatz-Gewicht (± 4 %) hängt von der Felgenhöhe ab, siehe Optionen; 38 mm als Basis.
    weight: 1558,
    image: wheelsEliteSlrGravel,
    photo: true,
    specs: [
      { label: 'Material', value: 'Carbon' },
      { label: 'Laufradgröße', value: '700C' },
      { label: 'Achsen VR/HR', value: '12 × 100 mm / 12 × 142 mm Steckachse' },
      { label: 'Bremsscheiben-Aufnahme', value: 'Center Lock' },
    ],
    variants: [
      {
        id: 'rimDepth',
        label: 'Felgenhöhe',
        defaultOptionId: '38',
        options: [
          { id: '35', label: '35 mm', weight: 1581, maxTireWidth: 50, specs: rimSpecs('34 mm', '25 mm', '569 mm', '700 × 32–50C') },
          { id: '38', label: '38 mm', weight: 1558, maxTireWidth: 50, specs: rimSpecs('32,5 mm', '25 mm', '563 mm', '700 × 32–50C') },
          { id: '45', label: '45 mm', weight: 1629, maxTireWidth: 45, specs: rimSpecs('34 mm', '24 mm', '549 mm', '700 × 28–45C') },
        ],
      },
      {
        id: 'bearing',
        label: 'Lager',
        options: [
          { id: 'steel', label: 'Stahllager' },
          { id: 'ceramic', label: 'Keramiklager', priceDelta: 37.4 },
        ],
      },
      {
        id: 'freehub',
        label: 'Freilauf',
        options: [{ id: 'shimano-hg', label: 'Shimano HG 10/11/12-fach' }],
      },
    ],
  },
  { id: 'wheels-gravel-alu-basic', bikeTypes: ['gravel'], material: 'alu', name: 'Alu-Laufräder Alltag', description: 'Stabile Alu-Laufräder für den Alltag – langlebig und pflegeleicht.', price: 139, image: wheelsAlltag },
  { id: 'wheels-gravel-alu-sport', bikeTypes: ['gravel'], material: 'alu', name: 'Alu-Laufräder Sport', description: 'Leichtere Alu-Laufräder für spürbar agileres Fahrverhalten.', price: 249, image: wheelsSport },
  { id: 'wheels-gravel-carbon-aero', bikeTypes: ['gravel'], material: 'carbon', name: 'Carbon-Laufräder Aero', description: 'Aerodynamische Carbon-Laufräder für maximale Performance.', price: 699, image: wheelsAero },

  {
    id: 'wheels-elitewheels-mtb-29',
    imageKey: 'slrmtb',
    bikeTypes: ['hardtail-mtb'],
    material: 'carbon',
    brand: 'Elitewheels',
    name: 'Elitewheels 29er Carbon MTB',
    description: 'Leichter 29er-Carbon-Laufradsatz mit 36T-Ratchet-Nabe, tubeless-ready – fünf Felgenprofile für XC bis Trail.',
    price: 499.39,
    url: 'https://s.click.aliexpress.com/e/_c3U4D3Yl',
    // Händlerangabe 1406–1526 g je Felge, Boost-Naben + ca. 70 g; Basis 30 × 25 mm
    weight: 1506,
    image: wheelsEliteSlrMtb,
    shopChoice: '„{rim}“ · „{rotorMount}“ · „F15x110mm R12x148mm“ · „{freehub}“',
    specs: [
      { label: 'Material', value: 'Carbon, hookless' },
      { label: 'Laufradgröße', value: '29"' },
      { label: 'Reifen', value: 'Tubeless-ready' },
      { label: 'Achsen VR/HR', value: '15 × 110 mm / 12 × 148 mm Boost' },
      { label: 'Nabe', value: 'Elitewheels, 36T-Ratchet' },
      { label: 'Versand', value: 'ca. 85 € extra, Lieferzeit ca. 10 Wochen' },
    ],
    variants: [
      {
        id: 'rim',
        label: 'Felge (Breite × Höhe)',
        defaultOptionId: '30x25',
        // Gewichte inkl. Boost-Naben, zwischen den Händlerangaben gestaffelt (ca.)
        options: [
          { id: '28x24', label: '28 × 24 mm (XC)', shopLabel: '28mmWX24mmD', weight: 1476 },
          { id: '30x25', label: '30 × 25 mm (XC)', shopLabel: '30mmWX25mmD', weight: 1506 },
          { id: '33x29', label: '33 × 29 mm (Trail)', shopLabel: '33mmWX29mmD', weight: 1536 },
          { id: '35x25', label: '35 × 25 mm (Trail)', shopLabel: '35mmWX25mmD', weight: 1566 },
          { id: '36x24', label: '36 × 24 mm (Trail)', shopLabel: '36mmWX24mmD', weight: 1596 },
        ],
      },
      {
        id: 'rotorMount',
        label: 'Bremsscheiben-Aufnahme',
        options: [
          { id: '6-bolt', label: '6-Loch', shopLabel: '6 Bolt Lock' },
          { id: 'centerlock', label: 'Center Lock', shopLabel: 'Center Lock' },
        ],
      },
      {
        id: 'freehub',
        label: 'Freilauf',
        options: [
          { id: 'shimano-hg', label: 'Shimano HG', shopLabel: 'HG 9-10-11S' },
          { id: 'sram-xdr', label: 'SRAM XD', shopLabel: 'XD 11-12S' },
          { id: 'shimano-ms', label: 'Shimano Micro Spline', shopLabel: 'MS 11-12S' },
        ],
      },
    ],
  },
  {
    id: 'wheels-duroc-boost',
    imageKey: 'duroc',
    bikeTypes: ['hardtail-mtb'],
    material: 'alu',
    brand: 'Sun Ringlé / Novatec',
    name: 'Duroc Alu-Laufräder Boost',
    description: 'Robuster Alu-Laufradsatz mit Sun-Ringlé-Duroc-Felgen, Novatec-Naben und 32 Speichen – tubeless-ready und günstig.',
    price: 218.39,
    url: 'https://s.click.aliexpress.com/e/_c3DN4lIZ',
    weight: 2122,
    image: wheelsDurocBoost,
    shopChoice: '„{rim} set 29BOOST“',
    specs: [
      { label: 'Material', value: 'Aluminium' },
      { label: 'Laufradgröße', value: '29"' },
      { label: 'Reifen', value: 'Tubeless-ready' },
      { label: 'Achsen VR/HR', value: '15 × 110 mm / 12 × 148 mm Boost' },
      { label: 'Speichen', value: '32 je Laufrad' },
    ],
    variants: [
      {
        id: 'rim',
        label: 'Felge',
        defaultOptionId: '30',
        // Duroc 40 ist zu breit für 2,3"-Reifen und nicht nach Deutschland lieferbar
        options: [
          { id: '30', label: 'Duroc 30 (30 mm innen)', weight: 2122, specs: [{ label: 'Empfohlene Reifen', value: '2,1–2,4"' }] },
          {
            id: '35',
            label: 'Duroc 35 (35 mm innen)',
            priceDelta: 3,
            weight: 2194,
            specs: [{ label: 'Empfohlene Reifen', value: 'ab ca. 2,35" – mit 2,25" etwas eckig' }],
          },
        ],
      },
      { id: 'rotorMount', label: 'Bremsscheiben-Aufnahme', options: [{ id: '6-bolt', label: '6-Loch' }] },
      { id: 'freehub', label: 'Freilauf', options: [{ id: 'shimano-hg', label: 'Shimano HG' }] },
    ],
  },
]

/* ------------------------------ Katalog -------------------------------- */

let frameCatalog = withShopChoices(DEFAULT_FRAME_CATALOG)
let groupsetCatalog = withShopChoices(DEFAULT_GROUPSET_CATALOG)
let wheelsCatalog = withShopChoices(DEFAULT_WHEELS_CATALOG)

export type ProductCategory = 'frame' | 'groupset' | 'wheels'

export interface CatalogData {
  frames: CatalogFrame[]
  groupsets: CatalogGroupset[]
  wheels: CatalogWheelset[]
}

/** Ersetzt den Katalog, z. B. durch die Produkte aus der Datenbank. */
export function applyCatalog(data: CatalogData) {
  frameCatalog = data.frames
  groupsetCatalog = data.groupsets
  wheelsCatalog = data.wheels
}

/* ------------------------------ Lookups -------------------------------- */

export function getFrameById(id: string | null): CatalogFrame | undefined {
  return frameCatalog.find((f) => f.id === id)
}

export function getGroupsetById(id: string | null): CatalogGroupset | undefined {
  return groupsetCatalog.find((g) => g.id === id)
}

export function getWheelsById(id: string | null): CatalogWheelset | undefined {
  return wheelsCatalog.find((w) => w.id === id)
}

/* -------------------------- Preisspannen-Logik -------------------------- */

/**
 * Anteil des Gesamtbudgets, der pro Kategorie als "sinnvolle" Preisspanne
 * gilt. Rein heuristisch für den Prototyp – später würde das aus echten
 * Verkaufsdaten kommen.
 */
const PRICE_ALLOCATION: Record<'frame' | 'groupset' | 'wheels', { min: number; max: number }> = {
  frame: { min: 0.32, max: 0.45 },
  groupset: { min: 0.18, max: 0.28 },
  wheels: { min: 0.18, max: 0.28 },
}

export interface PriceBracket {
  min: number
  max: number
}

export function getPriceBracket(category: 'frame' | 'groupset' | 'wheels', budget: number): PriceBracket {
  const alloc = PRICE_ALLOCATION[category]
  return { min: Math.round(budget * alloc.min), max: Math.round(budget * alloc.max) }
}

export interface Suggestion<T> {
  /** Alle passenden Teile, günstigste zuerst. */
  options: T[]
  /** Das Teil, das am besten zur Preisspanne des Budgets passt. */
  recommendedId?: string
}

/**
 * Zeigt alle Teile des Bike-Typs, nach Preis aufsteigend (günstiger links,
 * teurer rechts). Platzhalter ohne Händler-Link fallen weg, sobald es für den
 * Bike-Typ mindestens ein echtes Produkt gibt. Empfohlen wird das Teil, dessen Preis am nächsten an
 * der Mitte der Budget-Preisspanne liegt – bevorzugt eines innerhalb der Spanne.
 */
/** Preis, nach dem verglichen wird – Teilepreis oder Endpreis inkl. Versand und Zoll. */
export type PriceOf = (part: { id: string; name: string; price: number; url?: string; delivery?: DeliveryInfo }) => number
const basePrice: PriceOf = (part) => part.price

function suggestByBracket<T extends { id: string; name: string; price: number; url?: string; delivery?: DeliveryInfo }>(
  items: T[],
  bracket: PriceBracket,
  priceOf: PriceOf = basePrice,
): Suggestion<T> {
  // Platzhalter (ohne Händler-Link) nur zeigen, solange es kein echtes Produkt gibt.
  const real = items.filter((item) => item.url)
  const options = [...(real.length > 0 ? real : items)].sort((a, b) => priceOf(a) - priceOf(b))
  const center = (bracket.min + bracket.max) / 2
  const inBracket = options.filter((item) => priceOf(item) >= bracket.min && priceOf(item) <= bracket.max)
  const candidates = inBracket.length > 0 ? inBracket : options
  const recommended = candidates.reduce<T | undefined>(
    (best, item) => (!best || Math.abs(priceOf(item) - center) < Math.abs(priceOf(best) - center) ? item : best),
    undefined,
  )
  return { options, recommendedId: recommended?.id }
}

export function suggestFrames(bikeType: BikeType, budget: number, priceOf?: PriceOf): Suggestion<CatalogFrame> {
  const matches = frameCatalog.filter((f) => f.bikeType === bikeType)
  return suggestByBracket(matches, getPriceBracket('frame', budget), priceOf)
}

export function suggestGroupsets(bikeType: BikeType, budget: number, priceOf?: PriceOf): Suggestion<CatalogGroupset> {
  const matches = groupsetCatalog.filter((g) => g.bikeTypes.includes(bikeType))
  return suggestByBracket(matches, getPriceBracket('groupset', budget), priceOf)
}

export function suggestWheels(bikeType: BikeType, budget: number, priceOf?: PriceOf): Suggestion<CatalogWheelset> {
  const matches = wheelsCatalog.filter((w) => w.bikeTypes.includes(bikeType))
  return suggestByBracket(matches, getPriceBracket('wheels', budget), priceOf)
}

