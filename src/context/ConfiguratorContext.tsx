import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  getConfiguredPrice,
  getDefaultVariants,
  getFrameById,
  getGroupsetById,
  getGroupsetLocks,
  getWheelsById,
  getWheelsIncompatibility,
  getGroupsetIncompatibility,
  getWheelsLocks,
  type BikeType,
  type VariantSelection,
} from '../config/parts'
import {
  fitTireVariants,
  getStandardParts,
  getWeightBreakdown,
  getTireDisabled,
  type AccessorySelection,
} from '../config/standardParts'
import { clampBudget, getBudgetRange, rescaleBudget } from '../config/budget'
import type { RiderMeasures } from '../config/frameSize'
import { trackEvent } from '../lib/analytics'
import { getLandedSummary, landedPrice, type LandedSummary } from '../config/landedCost'
import type { PriceOf } from '../config/parts'

/** Preisanzeige: nur Teilepreise oder Endpreis inkl. Versand und Einfuhrabgaben. */
export type PriceMode = 'parts' | 'landed'
const PRICE_MODE_KEY = 'pelaro.priceMode'

export const STEP_ORDER = ['biketype', 'budget', 'frame', 'groupset', 'wheels', 'result'] as const
export type StepId = (typeof STEP_ORDER)[number]

interface ConfiguratorState {
  step: StepId
  bikeType: BikeType | null
  budget: number
  /** true, sobald jemand das Budget selbst eingestellt hat. */
  budgetTouched: boolean
  frameId: string | null
  /** Unterauswahlen des Rahmens, z. B. { size: '54', finish: 'matt' }. */
  frameVariants: VariantSelection
  groupsetId: string | null
  /** Unterauswahlen der Schaltgruppe, z. B. { crankLength: '170' }. */
  groupsetVariants: VariantSelection
  wheelsId: string | null
  /** Unterauswahlen der Laufräder, z. B. { rimDepth: '50', bearing: 'steel' }. */
  wheelsVariants: VariantSelection
  /** Unterauswahl der Gravel-Reifen (Standardkomponente), z. B. { tireWidth: '40' }. */
  tireVariants: VariantSelection
  /** Optionale Teile: { saddle: 'off', pedals: 'spd' } – fehlende Einträge gelten als Standard. */
  accessories: AccessorySelection
  /** Körpermaße für den Größenrechner (optional). */
  rider: RiderMeasures
}

interface ConfiguratorContextValue extends ConfiguratorState {
  stepIndex: number
  totalSteps: number
  totalPrice: number
  /** Summe der bekannten Gesamtgewichte der gewählten Teile, in Gramm. */
  totalWeight: number
  /** true, wenn mindestens ein gewähltes Teil keine Gewichtsangabe hat. */
  weightIncomplete: boolean
  remainingBudget: number
  /** Gewählte Preisanzeige (bleibt im Browser gespeichert). */
  priceMode: PriceMode
  setPriceMode: (mode: PriceMode) => void
  /** Endpreis-Aufstellung inkl. Versand und Abgaben. */
  landed: LandedSummary
  /** Preis eines Teils in der gewählten Anzeige (optional mit konkretem Teilepreis, z. B. inkl. Unterauswahl). */
  priceOf: (part: Parameters<PriceOf>[0], price?: number) => number
  /** Je nach priceMode Teilepreis oder Endpreis – für Budget-Vergleiche. */
  displayPrice: number
  /** Vom Rahmen festgelegte Unterauswahlen der Schaltgruppe (z. B. Tretlager). */
  groupsetLocks: VariantSelection
  /** Von der Schaltgruppe festgelegte Unterauswahlen der Laufräder (z. B. Freilauf). */
  wheelsLocks: VariantSelection
  /** Reifenbreiten, die nicht zu Felge oder Rahmen passen: { tireWidth: { '45': 'Grund' } }. */
  tireDisabled: Record<string, Record<string, string>>
  setBikeType: (type: BikeType) => void
  setBudget: (value: number) => void
  selectFrame: (id: string) => void
  selectGroupset: (id: string) => void
  selectWheels: (id: string) => void
  setFrameVariant: (groupId: string, optionId: string) => void
  setGroupsetVariant: (groupId: string, optionId: string) => void
  setWheelsVariant: (groupId: string, optionId: string) => void
  setTireVariant: (groupId: string, optionId: string) => void
  setAccessory: (slotId: string, optionId: string) => void
  setRider: (rider: RiderMeasures) => void
  goNext: () => void
  goBack: () => void
  goToStep: (step: StepId) => void
  reset: () => void
  canGoNext: boolean
}

const initialState: ConfiguratorState = {
  step: 'biketype',
  bikeType: null,
  budget: 900,
  budgetTouched: false,
  frameId: null,
  frameVariants: {},
  groupsetId: null,
  groupsetVariants: {},
  wheelsId: null,
  wheelsVariants: {},
  tireVariants: {},
  accessories: {},
  rider: {},
}

const ConfiguratorContext = createContext<ConfiguratorContextValue | null>(null)

export function ConfiguratorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfiguratorState>(initialState)
  const [priceMode, setPriceModeState] = useState<PriceMode>(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem(PRICE_MODE_KEY) === 'landed' ? 'landed' : 'parts'
    } catch {
      return 'parts'
    }
  })
  const setPriceMode = (mode: PriceMode) => {
    if (mode === priceMode) return
    setPriceModeState(mode)
    // Budget an dieselbe Stelle der neuen Spanne schieben (z. B. Mitte bleibt Mitte).
    setState((s) =>
      s.bikeType
        ? { ...s, budget: rescaleBudget(s.budget, getBudgetRange(s.bikeType, priceMode), getBudgetRange(s.bikeType, mode)) }
        : s,
    )
    try {
      window.localStorage.setItem(PRICE_MODE_KEY, mode)
    } catch {
      // Speichern nicht möglich (z. B. privater Modus) – gilt dann nur für diesen Besuch
    }
  }

  const stepIndex = STEP_ORDER.indexOf(state.step)

  // Vorgaben anderer Teile (Tretlager vom Rahmen, Freilauf von der Kassette)
  // überschreiben die gespeicherte Auswahl – so passen sie auch nach einem Rahmenwechsel.
  const frame = getFrameById(state.frameId)
  const groupset = getGroupsetById(state.groupsetId)
  const wheels = getWheelsById(state.wheelsId)
  const groupsetLocks = useMemo(() => getGroupsetLocks(groupset, frame), [groupset, frame])
  const wheelsLocks = useMemo(() => getWheelsLocks(wheels, groupset), [wheels, groupset])
  const groupsetVariants = useMemo(
    () => ({ ...state.groupsetVariants, ...groupsetLocks }),
    [state.groupsetVariants, groupsetLocks],
  )
  const wheelsVariants = useMemo(
    () => ({ ...state.wheelsVariants, ...wheelsLocks }),
    [state.wheelsVariants, wheelsLocks],
  )
  // Reifen, die nicht zu Felge oder Rahmen passen, sind gesperrt; eine gesperrte Wahl rutscht auf die breiteste erlaubte.
  const tireDisabled = useMemo(
    () => getTireDisabled(state.bikeType, frame, wheels, wheelsVariants),
    [state.bikeType, frame, wheels, wheelsVariants],
  )
  const tireVariants = useMemo(
    () => fitTireVariants(state.bikeType, state.tireVariants, tireDisabled),
    [state.bikeType, state.tireVariants, tireDisabled],
  )

  const { totalPrice, totalWeight, weightIncomplete } = useMemo(() => {
    const selected = [
      { part: frame, variants: state.frameVariants },
      { part: groupset, variants: groupsetVariants },
      { part: wheels, variants: wheelsVariants },
    ].filter((entry) => entry.part)

    // Sattel, Reifen & Co. sind immer dabei und zählen von Anfang an mit.
    const standardParts = getStandardParts(state.bikeType, {
      frame,
      frameVariants: state.frameVariants,
      groupset,
      groupsetVariants,
      wheels,
      wheelsVariants,
      tireVariants,
      accessories: state.accessories,
    })
    // Gewicht fahrfertig: nötige Anbauteile zählen auch ohne Bestellung, Pedale nur wenn gewählt.
    const weight = getWeightBreakdown(state.bikeType, {
      frame,
      frameVariants: state.frameVariants,
      groupset,
      groupsetVariants,
      wheels,
      wheelsVariants,
      tireVariants,
      accessories: state.accessories,
    })
    return {
      totalPrice:
        selected.reduce((sum, { part, variants }) => sum + getConfiguredPrice(part, variants), 0) +
        standardParts.reduce((sum, p) => sum + p.price, 0),
      totalWeight: weight.total,
      weightIncomplete: weight.incomplete,
    }
  }, [
    state.bikeType,
    state.frameVariants,
    state.accessories,
    tireVariants,
    frame,
    groupset,
    wheels,
    groupsetVariants,
    wheelsVariants,
  ])

  const landed = useMemo(
    () =>
      getLandedSummary(state.bikeType, {
        frame,
        frameVariants: state.frameVariants,
        groupset,
        groupsetVariants,
        wheels,
        wheelsVariants,
        tireVariants,
        accessories: state.accessories,
      }),
    [state.bikeType, state.frameVariants, state.accessories, tireVariants, frame, groupset, wheels, groupsetVariants, wheelsVariants],
  )
  const displayPrice = priceMode === 'landed' ? landed.total : totalPrice

  // Nutzungsstatistik: jeder Schritt zählt einmal pro Durchlauf (bis „Neu starten“),
  // das Ergebnis als abgeschlossene Konfiguration. Nur Bike-Typ und Teile, kein Budget.
  const reachedSteps = useRef(new Set<StepId>())
  useEffect(() => {
    if (state.step === 'biketype' || reachedSteps.current.has(state.step)) return
    reachedSteps.current.add(state.step)
    trackEvent('config_step', { bikeType: state.bikeType, detail: { step: state.step } })
    if (state.step === 'result') {
      trackEvent('config_complete', {
        bikeType: state.bikeType,
        detail: {
          frame: frame?.name,
          frameId: frame?.id,
          groupset: groupset?.name,
          groupsetId: groupset?.id,
          wheels: wheels?.name,
          wheelsId: wheels?.id,
        },
      })
    }
    // Nur auf Schrittwechsel reagieren – die Teile stehen beim Erreichen des Schritts fest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step])

  const canGoNext = useMemo(() => {
    switch (state.step) {
      case 'biketype':
        return Boolean(state.bikeType)
      case 'budget':
        return true
      case 'frame':
        return Boolean(state.frameId)
      case 'groupset':
        return Boolean(state.groupsetId)
      case 'wheels':
        return Boolean(state.wheelsId)
      default:
        return false
    }
  }, [state.step, state.bikeType, state.frameId, state.groupsetId, state.wheelsId])

  const value: ConfiguratorContextValue = {
    ...state,
    groupsetVariants,
    wheelsVariants,
    groupsetLocks,
    wheelsLocks,
    tireVariants,
    tireDisabled,
    stepIndex,
    totalSteps: STEP_ORDER.length,
    totalPrice,
    totalWeight,
    weightIncomplete,
    remainingBudget: state.budget - displayPrice,
    priceMode,
    setPriceMode,
    priceOf: (part, price = part.price) => (priceMode === 'landed' ? landedPrice(part, price) : price),
    landed,
    displayPrice,
    canGoNext,
    setBikeType: (type) =>
      setState((s) => ({
        ...s,
        bikeType: type,
        // Budget in die Preisspanne des Bike-Typs holen – ohne eigene Wahl die Mitte.
        budget: clampBudget(s.budgetTouched ? s.budget : null, getBudgetRange(type, priceMode)),
        // Bike-Typ-Wechsel invalidiert evtl. bereits gewählte, nicht mehr passende Teile.
        frameId: null,
        frameVariants: {},
        groupsetId: null,
        groupsetVariants: {},
        wheelsId: null,
        wheelsVariants: {},
        tireVariants: {},
        accessories: {},
      })),
    setBudget: (value) => setState((s) => ({ ...s, budget: value, budgetTouched: true })),
    // Erneutes Anklicken desselben Teils behält die Unterauswahl, ein Wechsel setzt die Defaults.
    selectFrame: (id) =>
      setState((s) => {
        if (s.frameId === id) return s
        const frame = getFrameById(id)
        // Schaltgruppe, die der neue Rahmen nicht aufnimmt (z. B. 2x am 1x-Rahmen), fliegt raus.
        const keepGroupset = !getGroupsetIncompatibility(getGroupsetById(s.groupsetId), frame)
        const keepWheels = keepGroupset && !getWheelsIncompatibility(getWheelsById(s.wheelsId), getGroupsetById(s.groupsetId), frame)
        return {
          ...s,
          frameId: id,
          frameVariants: getDefaultVariants(frame, s.bikeType),
          ...(keepGroupset ? {} : { groupsetId: null, groupsetVariants: {} }),
          ...(keepWheels ? {} : { wheelsId: null, wheelsVariants: {} }),
        }
      }),
    selectGroupset: (id) =>
      setState((s) => {
        if (s.groupsetId === id) return s
        const next = getGroupsetById(id)
        // Laufräder, die nicht mehr passen (Freilauf, Bremsscheiben-Aufnahme), fliegen raus.
        const keepWheels = !getWheelsIncompatibility(getWheelsById(s.wheelsId), next, getFrameById(s.frameId))
        return {
          ...s,
          groupsetId: id,
          groupsetVariants: getDefaultVariants(next, s.bikeType),
          ...(keepWheels ? {} : { wheelsId: null, wheelsVariants: {} }),
        }
      }),
    selectWheels: (id) =>
      setState((s) =>
        s.wheelsId === id ? s : { ...s, wheelsId: id, wheelsVariants: getDefaultVariants(getWheelsById(id), s.bikeType) },
      ),
    setFrameVariant: (groupId, optionId) =>
      setState((s) => ({ ...s, frameVariants: { ...s.frameVariants, [groupId]: optionId } })),
    setGroupsetVariant: (groupId, optionId) =>
      setState((s) => ({ ...s, groupsetVariants: { ...s.groupsetVariants, [groupId]: optionId } })),
    setWheelsVariant: (groupId, optionId) =>
      setState((s) => ({ ...s, wheelsVariants: { ...s.wheelsVariants, [groupId]: optionId } })),
    setRider: (rider) => setState((s) => ({ ...s, rider })),
    setTireVariant: (groupId, optionId) =>
      setState((s) => ({ ...s, tireVariants: { ...s.tireVariants, [groupId]: optionId } })),
    setAccessory: (slotId, optionId) =>
      setState((s) => ({ ...s, accessories: { ...s.accessories, [slotId]: optionId } })),
    goNext: () =>
      setState((s) => {
        const idx = STEP_ORDER.indexOf(s.step)
        const next = STEP_ORDER[Math.min(idx + 1, STEP_ORDER.length - 1)]
        return { ...s, step: next }
      }),
    goBack: () =>
      setState((s) => {
        const idx = STEP_ORDER.indexOf(s.step)
        const prev = STEP_ORDER[Math.max(idx - 1, 0)]
        return { ...s, step: prev }
      }),
    goToStep: (step) => setState((s) => ({ ...s, step })),
    reset: () => {
      reachedSteps.current.clear()
      setState(initialState)
    },
  }

  return <ConfiguratorContext.Provider value={value}>{children}</ConfiguratorContext.Provider>
}

export function useConfigurator(): ConfiguratorContextValue {
  const ctx = useContext(ConfiguratorContext)
  if (!ctx) throw new Error('useConfigurator must be used within a ConfiguratorProvider')
  return ctx
}
