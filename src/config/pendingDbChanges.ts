import type { StandardPartsConfig } from './standardParts'

/**
 * Korrekturen an Werten, die live aus der Datenbank kommen. Die lokale Vorschau
 * (VITE_MERGE_LOCAL_CATALOG=1) wendet sie schon an; beim Livegang werden sie in
 * die Datenbank geschrieben und hier gelöscht.
 */
export const PENDING_PRODUCT_WEIGHTS: Record<string, { weight: number; reason: string }> = {}

/** Korrekturen an der Einstellung `standard_parts`. */
export function applyPendingStandardParts(value: StandardPartsConfig): StandardPartsConfig {
  return value
}
