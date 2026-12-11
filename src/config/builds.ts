import {
  getConfiguredPrice,
  getConfiguredWeight,
  getDefaultVariants,
  getGroupsetLocks,
  getWheelsIncompatibility,
  getGroupsetIncompatibility,
  getWheelsLocks,
  suggestFrames,
  suggestGroupsets,
  suggestWheels,
  type BikeType,
  type CatalogFrame,
  type CatalogGroupset,
  type CatalogWheelset,
} from './parts'
import { SMALL_PARTS_WEIGHT, getStandardParts, type StandardPart } from './standardParts'

/**
 * Komplette Bikes aus dem aktuellen Katalog durchrechnen – mit denselben
 * Regeln wie der Konfigurator (Standard-Unterauswahl, Vorgaben zwischen den
 * Teilen, Standardkomponenten). Für die Ratgeberseiten: Preise kommen so immer
 * aus den Teiledaten, nie aus dem Text.
 */
export interface BuildSummary {
  bikeType: BikeType
  frame: CatalogFrame
  groupset: CatalogGroupset
  wheels: CatalogWheelset
  framePrice: number
  groupsetPrice: number
  wheelsPrice: number
  standardParts: StandardPart[]
  standardTotal: number
  total: number
  /** Gesamtgewicht in Gramm; unvollständig, wenn ein Händler kein Gewicht nennt. */
  weight: number
  weightIncomplete: boolean
}

export function summarizeBuild(
  bikeType: BikeType,
  frame: CatalogFrame,
  groupset: CatalogGroupset,
  wheels: CatalogWheelset,
): BuildSummary {
  const frameVariants = getDefaultVariants(frame, bikeType)
  const groupsetVariants = { ...getDefaultVariants(groupset, bikeType), ...getGroupsetLocks(groupset, frame) }
  const wheelsVariants = { ...getDefaultVariants(wheels, bikeType), ...getWheelsLocks(wheels, groupset) }
  const standardParts = getStandardParts(bikeType, { frame, frameVariants, groupset, groupsetVariants, wheels, wheelsVariants })
  const framePrice = getConfiguredPrice(frame, frameVariants)
  const groupsetPrice = getConfiguredPrice(groupset, groupsetVariants)
  const wheelsPrice = getConfiguredPrice(wheels, wheelsVariants)
  const standardTotal = standardParts.reduce((sum, p) => sum + p.price, 0)
  const weights = [
    getConfiguredWeight(frame, frameVariants),
    getConfiguredWeight(groupset, groupsetVariants),
    getConfiguredWeight(wheels, wheelsVariants),
    ...standardParts.map((p) => p.weight),
  ]
  return {
    bikeType,
    frame,
    groupset,
    wheels,
    framePrice,
    groupsetPrice,
    wheelsPrice,
    standardParts,
    standardTotal,
    total: framePrice + groupsetPrice + wheelsPrice + standardTotal,
    // inkl. geschätztem Gewicht für Züge, Leitungen und Schrauben
    weight:
      weights.reduce<number>((sum, w) => sum + (w ?? 0), 0) -
      standardParts.reduce((sum, p) => sum + (p.weightCredit ?? 0), 0) +
      SMALL_PARTS_WEIGHT[bikeType],
    weightIncomplete: weights.some((w) => w === undefined),
  }
}

/** Alle Kombinationen echter Produkte eines Bike-Typs, günstigste zuerst. */
export function allBuilds(bikeType: BikeType): BuildSummary[] {
  const builds: BuildSummary[] = []
  for (const frame of suggestFrames(bikeType, 0).options)
    for (const groupset of suggestGroupsets(bikeType, 0).options)
      for (const wheels of suggestWheels(bikeType, 0).options)
        if (!getWheelsIncompatibility(wheels, groupset) && !getGroupsetIncompatibility(groupset, frame))
          builds.push(summarizeBuild(bikeType, frame, groupset, wheels))
  return builds.sort((a, b) => a.total - b.total)
}

/** Das günstigste komplette Bike eines Typs. */
export function cheapestBuild(bikeType: BikeType): BuildSummary | undefined {
  return allBuilds(bikeType)[0]
}
