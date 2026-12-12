import {
  getDefaultVariants,
  getWheelsIncompatibility,
  getGroupsetIncompatibility,
  getWheelsLocks,
  suggestFrames,
  suggestGroupsets,
  suggestWheels,
  type BikeType,
  type VariantGroup,
  type VariantSelection,
} from './parts'
import { getStandardParts } from './standardParts'
import { getLandedLine, landedPrice } from './landedCost'

/** Auf diese Schritte wird die Budget-Spanne gerundet und der Regler bewegt. */
export const BUDGET_STEP = 50

export interface BudgetRange {
  min: number
  max: number
  step: number
}

interface PricedPart {
  price: number
  variants?: VariantGroup[]
  priceTable?: { when: VariantSelection; price: number }[]
}

/** Günstigster und teuerster Preis eines Teils über alle Unterauswahlen. */
function partPriceRange(part: PricedPart): [number, number] {
  const bases = part.priceTable?.length ? part.priceTable.map((row) => row.price) : [part.price]
  let min = Math.min(...bases)
  let max = Math.max(...bases)
  for (const group of part.variants ?? []) {
    const deltas = group.options.map((o) => o.priceDelta ?? 0)
    min += Math.min(...deltas)
    max += Math.max(...deltas)
  }
  return [min, max]
}

/**
 * Budget-Spanne für einen Bike-Typ: vom günstigsten bis zum teuersten Bike,
 * das sich aus dem aktuellen Katalog zusammenstellen lässt (inkl.
 * Standardteilen), auf BUDGET_STEP gerundet.
 */
export function getBudgetRange(bikeType: BikeType | null, mode: 'parts' | 'landed' = 'parts'): BudgetRange {
  const landed = mode === 'landed'
  const fallback = { min: 300, max: 2000, step: BUDGET_STEP }
  if (!bikeType) return fallback

  // Gleiche Auswahl wie in den Schritten (Platzhalter nur ohne echte Produkte).
  const frames = suggestFrames(bikeType, 0).options
  const groupsets = suggestGroupsets(bikeType, 0).options
  const wheelsets = suggestWheels(bikeType, 0).options
  if (frames.length === 0 || groupsets.length === 0 || wheelsets.length === 0) return fallback

  let min = Infinity
  let max = -Infinity
  for (const frame of frames) {
    for (const groupset of groupsets) {
      for (const wheels of wheelsets) {
        if (getWheelsIncompatibility(wheels, groupset, frame) || getGroupsetIncompatibility(groupset, frame)) continue
        const frameVariants = getDefaultVariants(frame, bikeType)
        const groupsetVariants = getDefaultVariants(groupset, bikeType)
        const wheelsVariants = { ...getDefaultVariants(wheels, bikeType), ...getWheelsLocks(wheels, groupset) }
        const standard = getStandardParts(bikeType, { frame, frameVariants, groupset, groupsetVariants, wheels, wheelsVariants })
          .reduce((sum, p) => sum + (landed ? getLandedLine({ label: p.label, name: p.name, price: p.price, url: p.url }).total : p.price), 0)
        // Mit Versand & Zoll: Endpreis des günstigsten bzw. teuersten Preises je Teil
        const range = (part: typeof frame | typeof groupset | typeof wheels): [number, number] => {
          const [lo, hi] = partPriceRange(part)
          return landed ? [landedPrice(part, lo), landedPrice(part, hi)] : [lo, hi]
        }
        const [fMin, fMax] = range(frame)
        const [gMin, gMax] = range(groupset)
        const [wMin, wMax] = range(wheels)
        min = Math.min(min, fMin + gMin + wMin + standard)
        max = Math.max(max, fMax + gMax + wMax + standard)
      }
    }
  }

  const low = Math.floor(min / BUDGET_STEP) * BUDGET_STEP
  const high = Math.ceil(max / BUDGET_STEP) * BUDGET_STEP
  return { min: low, max: Math.max(high, low + BUDGET_STEP), step: BUDGET_STEP }
}

/** Budget beim Wechsel der Preisanzeige an dieselbe relative Stelle der neuen Spanne setzen. */
export function rescaleBudget(budget: number, from: BudgetRange, to: BudgetRange): number {
  const share = from.max > from.min ? (budget - from.min) / (from.max - from.min) : 0.5
  const value = to.min + Math.min(1, Math.max(0, share)) * (to.max - to.min)
  return Math.round(value / to.step) * to.step
}

/** Budget in die Spanne holen; ohne Vorgabe die (gerundete) Mitte. */
export function clampBudget(budget: number | null, range: BudgetRange): number {
  if (budget === null) {
    return Math.round((range.min + range.max) / 2 / range.step) * range.step
  }
  return Math.min(range.max, Math.max(range.min, budget))
}
