import type { BikeType } from './parts'
import { LAMEDA_PROMO, SHOP_CATEGORIES, isLameda, lamedaCodePrice, type ShopProduct } from './shop'

/**
 * Kleine, zusammengestellte Sets fürs fertige Bike (Ergebnisseite). Nur Produkte
 * aus shop.ts per ID – Preise, Links und Texte stehen weiterhin dort.
 */
export type ClothingFit = 'herren' | 'damen'

export interface GearKit {
  id: string
  title: string
  /** Warum man das braucht – ein Satz. */
  reason: string
  products: ShopProduct[]
  /** Summe, bei LAMEDA mit Rabattcode */
  total: number
  /** Rabattcode, der für das ganze Set gilt */
  code?: string
}

const PRODUCTS = new Map(SHOP_CATEGORIES.flatMap((c) => c.sections.flatMap((s) => s.products)).map((p) => [p.id, p]))

export const getShopProduct = (id: string) => PRODUCTS.get(id)

/** Preis, den man wirklich zahlt: bei LAMEDA mit Code. */
export const gearPrice = (p: ShopProduct) => (isLameda(p.url) ? lamedaCodePrice(p.price ?? 0) : (p.price ?? 0))

function kit(id: string, title: string, reason: string, ids: string[], code?: string): GearKit {
  const products = ids.map(getShopProduct).filter((p): p is ShopProduct => Boolean(p))
  return { id, title, reason, products, total: products.reduce((sum, p) => sum + gearPrice(p), 0), code }
}

/** Oktober bis März: Winterkleidung zeigen, sonst Sommer. */
const isColdSeason = (date: Date) => date.getMonth() >= 9 || date.getMonth() <= 2

const CLOTHING: Record<ClothingFit, { cold: string[]; warm: string[] }> = {
  herren: {
    cold: ['lameda-thermotrikot', 'lameda-thermo-traegerhose', 'lameda-handschuhe'],
    warm: ['lameda-caffeine-kurzarm', 'lameda-traegerhose-herren', 'lameda-socken'],
  },
  damen: {
    cold: ['lameda-slumber-langarm-damen', 'lameda-thermo-traegerhose-damen', 'lameda-handschuhe'],
    warm: ['lameda-slumber-damen', 'lameda-traegerhose-damen', 'lameda-socken'],
  },
}

export function getClothingKit(fit: ClothingFit, date = new Date()): GearKit {
  const cold = isColdSeason(date)
  return kit(
    `outfit-${fit}`,
    cold ? 'Warm durch den Winter' : 'Dein Outfit für warme Tage',
    'Mit Sitzpolster und Trikottaschen fährt es sich deutlich angenehmer als in Alltagskleidung.',
    CLOTHING[fit][cold ? 'cold' : 'warm'],
    LAMEDA_PROMO.code,
  )
}

/** Sets passend zum Bike. `pedals` = im Konfigurator gewählte Pedale („none“, „spd“, „spd-sl“, „flat“). */
export function getRideKits(bikeType: BikeType, pedals?: string): GearKit[] {
  const mtb = bikeType === 'hardtail-mtb'
  const kits = [
    kit('panne', 'Pannenset', 'Ein Platten passiert jedem – mit diesen vier Teilen kommst du trotzdem nach Hause.', [
      mtb ? 'tpu-schlauch-29' : 'tpu-schlauch',
      'multitool-rockbros',
      'co2-pumpe',
      'satteltasche-mini',
    ]),
    kit('cockpit', 'Trinken & Navigation', 'Ist bei keinem Rahmen dabei, brauchst du aber ab der ersten längeren Tour.', [
      bikeType === 'timetrial' ? 'aero-flaschenhalter' : 'flaschenhalter-16g',
      ...(bikeType === 'timetrial' ? [] : ['trinkflasche-thinkrider']),
      'geoid-cc700',
    ]),
  ]

  // Schuhe müssen zum Pedal passen; schon gewählte Pedale nicht noch einmal anbieten.
  const chosen = pedals && pedals !== 'none' ? pedals : undefined
  if (chosen !== 'flat') {
    const road = chosen ? chosen === 'spd-sl' : bikeType === 'rennrad' || bikeType === 'timetrial'
    const ids = road ? ['rennradschuhe-spd-sl', 'pedale-spd-sl'] : ['gravelschuhe-spd', 'pedale-spd-racework']
    kits.push(
      kit(
        'schuhe',
        chosen ? 'Schuhe zu deinen Pedalen' : 'Schuhe & Pedale',
        chosen
          ? 'Passend zu den Klickpedalen, die du ausgewählt hast.'
          : 'Pedale sind bei keinem Bike dabei. Schuhe und Pedale hier passen zusammen.',
        chosen ? ids.slice(0, 1) : ids,
      ),
    )
  }
  return kits
}
