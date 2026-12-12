import {
  DEFAULT_FRAME_CATALOG,
  DEFAULT_GROUPSET_CATALOG,
  DEFAULT_WHEELS_CATALOG,
  applyCatalog,
  resolveImage,
  type CatalogFrame,
  type CatalogGroupset,
  type CatalogWheelset,
  type ProductCategory,
} from '../config/parts'
import { DEFAULT_STANDARD_PARTS, applyStandardParts, type StandardPartsConfig } from '../config/standardParts'
import { withShopChoices } from '../config/shopChoices'
import { PENDING_PRODUCT_WEIGHTS, applyPendingStandardParts } from '../config/pendingDbChanges'
import { supabase } from './supabase'

/** Eine Zeile der Tabelle `products`; `data` enthält alle Produktfelder außer der ID. */
export interface ProductRow {
  id: string
  category: ProductCategory
  data: Record<string, unknown>
  active: boolean
  sort_order: number
  updated_at?: string
}

export function rowToProduct<T>(row: ProductRow): T {
  const data = row.data as { image?: string; extraParts?: { image?: string }[] }
  const product: Record<string, unknown> = { ...row.data, id: row.id, image: resolveImage(data.image ?? '') }
  // Zusatzteile (Kurbel, Kassette …) haben eigene Bilder, ebenfalls als `cdn:<pfad>` gespeichert
  if (Array.isArray(data.extraParts)) {
    product.extraParts = data.extraParts.map((e) => (e.image ? { ...e, image: resolveImage(e.image) } : e))
  }
  return product as T
}

let loading: Promise<void> | null = null
let loaded = false

/** Ist der Katalog aus der Datenbank schon da (z. B. beim Vorrendern)? */
export function isCatalogLoaded(): boolean {
  return loaded
}

/**
 * Lädt aktive Produkte und Standardkomponenten aus der Datenbank und ersetzt
 * damit den mitgelieferten Katalog. Schlägt das fehl, bleibt der eingebaute
 * Katalog aktiv – der Konfigurator funktioniert also auch offline.
 */
export function loadCatalog(): Promise<void> {
  loading ??= (async () => {
    const [products, settings] = await Promise.all([
      supabase.from('products').select('*').eq('active', true).order('sort_order'),
      supabase.from('settings').select('value').eq('key', 'standard_parts').maybeSingle(),
    ])
    if (products.error) throw products.error
    const rows = (products.data ?? []) as ProductRow[]
    // Lokale Vorschau (npm run dev:local): Teile aus dem Code, die noch nicht in
    // der Datenbank stehen, zusätzlich zeigen – live gilt nur die Datenbank.
    const mergeLocal = import.meta.env.VITE_MERGE_LOCAL_CATALOG === '1'
    const withLocal = <T extends { id: string }>(fromDb: T[], defaults: T[]) => {
      if (!mergeLocal) return fromDb
      // Neue Felder (Unterkategorie, passende Schaltgruppen) aus dem Code auch für
      // Teile übernehmen, die schon in der Datenbank stehen.
      const enriched = fromDb.map((p) => {
        const d = defaults.find((x) => x.id === p.id) as Record<string, unknown> | undefined
        if (!d) return p
        const extra = Object.fromEntries(
          ['segment', 'groupsetKinds', 'onlyGroupsets', 'onlyWheels', 'delivery'].filter((k) => d[k] !== undefined && !(k in p)).map((k) => [k, d[k]]),
        )
        return { ...p, ...extra }
      }).map((p) => (PENDING_PRODUCT_WEIGHTS[p.id] ? { ...p, weight: PENDING_PRODUCT_WEIGHTS[p.id].weight } : p))
      return [...enriched, ...withShopChoices(defaults).filter((d) => !fromDb.some((p) => p.id === d.id))]
    }
    if (rows.length > 0) {
      applyCatalog({
        frames: withLocal(rows.filter((r) => r.category === 'frame').map((r) => rowToProduct<CatalogFrame>(r)), DEFAULT_FRAME_CATALOG),
        groupsets: withLocal(
          rows.filter((r) => r.category === 'groupset').map((r) => rowToProduct<CatalogGroupset>(r)),
          DEFAULT_GROUPSET_CATALOG,
        ),
        wheels: withLocal(rows.filter((r) => r.category === 'wheels').map((r) => rowToProduct<CatalogWheelset>(r)), DEFAULT_WHEELS_CATALOG),
      })
    }
    if (settings.data?.value) {
      const fromDb = settings.data.value as Partial<StandardPartsConfig>
      const merged: StandardPartsConfig = {
        ...DEFAULT_STANDARD_PARTS,
        ...fromDb,
        ...(mergeLocal ? { bottomBrackets: { ...DEFAULT_STANDARD_PARTS.bottomBrackets, ...fromDb.bottomBrackets } } : {}),
      }
      applyStandardParts(mergeLocal ? applyPendingStandardParts(merged) : merged)
    }
    loaded = true
  })().catch((error) => {
    console.warn('Katalog konnte nicht geladen werden – nutze eingebauten Katalog.', error)
  })
  return loading
}

/** Nach Änderungen im Admin: beim nächsten Aufruf neu laden. */
export function invalidateCatalog() {
  loading = null
}
