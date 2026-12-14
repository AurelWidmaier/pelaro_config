/**
 * Versand und Einfuhrabgaben bis zur Haustür (Deutschland).
 *
 * Grundlage sind die Kassen der Händler (AliExpress, velobuild.com), geprüft am
 * Datum in IMPORT_RULES.checkedAt. Pro Produkt gilt einer von vier Fällen:
 *
 * - `inclusive`: Die Kasse zeigt schon alle Abgaben („All-inclusive Price“),
 *   an der Tür kommt nichts dazu.
 * - `ddp`: Der Verkäufer zahlt die Einfuhr selbst (z. B. Elitewheels per DPD,
 *   steht auf den Produktbildern). AliExpress zieht über 150 € trotzdem die
 *   Mehrwertsteuer ab – die Kassensumme ist der Endpreis.
 * - `door`: Zoll, Einfuhrumsatzsteuer und Gebühr des Paketdienstes werden bei
 *   der Zustellung fällig. AliExpress zieht dafür über 150 € die Mehrwertsteuer
 *   ab (`vatIncluded`), velobuild.com verkauft ohne Mehrwertsteuer.
 * - `eu`: Händler in der EU, Preis inkl. Mehrwertsteuer, nur Versand.
 *
 * Werte im Produkt (`delivery`, im Admin pflegbar) haben Vorrang vor
 * DELIVERY_DEFAULTS; fehlt beides, gilt eine Regel nach Händler und Preis.
 */
import type { BikeType, VariantSelection } from './parts'
import { getConfiguredPrice, getFrameById, getGroupsetById, getWheelsById } from './parts'
import { getStandardParts, type StandardPartsContext } from './standardParts'

export type DeliveryMode = 'inclusive' | 'ddp' | 'door' | 'eu'

export interface DeliveryInfo {
  mode: DeliveryMode
  /** Versand nach Deutschland in Euro. */
  shipping?: number
  /** Versand in US-Dollar (velobuild.com), wird mit IMPORT_RULES.usdToEur umgerechnet. */
  shippingUsd?: number
  /** `inclusive`: Abgaben laut Kasse als fester Betrag … */
  importCharges?: number
  /** … oder als Anteil am Preis (wenn der Betrag mit dem Preis mitwächst). */
  importRate?: number
  /** `door`: Preis enthält 19 % Mehrwertsteuer, die die Kasse wieder abzieht (AliExpress). Standard: true. */
  vatIncluded?: boolean
  /** `door`: Zollsatz, sonst IMPORT_RULES.dutyRate. */
  dutyRate?: number
  /** Kurzer Hinweis für die Aufschlüsselung, z. B. „Versand per DPD, Steuern bezahlt“. */
  note?: string
}

export const IMPORT_RULES = {
  /** Stand der Prüfung an den Händlerkassen. */
  checkedAt: '12/2026',
  vatRate: 0.19,
  /** Zollsatz für Fahrradteile (Kapitel 8714: Rahmen, Felgen, Bremsen, sonstige Teile). */
  dutyRate: 0.047,
  /** Sendungen bis zu diesem Warenwert: Mehrwertsteuer an der Kasse, pauschale Abgabe. */
  lowValueLimit: 150,
  /** Pauschale an der AliExpress-Kasse je Warenart (3 € Zoll + 2 € Bearbeitung, inkl. MwSt). */
  lowValueCharge: 5.95,
  /** Gebühr des Paketdienstes für die Verzollung (geschätzt). */
  carrierFee: 6,
  usdToEur: 0.86,
}

/** Werte aus den Händlerkassen (12/2026), solange im Produkt nichts eingetragen ist. */
export const DELIVERY_DEFAULTS: Record<string, DeliveryInfo> = {
  // AliExpress: Abgaben an der Tür (Kasse: „Vat adjustment“, „Additional taxes … customs“)
  'frame-bxt-tt-219': { mode: 'door', shipping: 181.8 },
  'frame-spcycle-r088': { mode: 'door', shipping: 196.55 },
  'frame-bxt-pro-145': { mode: 'door', shipping: 178.12 },
  'frame-bxt-gravel-135': { mode: 'door', shipping: 178.12 },
  'groupset-ltwoo-grt12': { mode: 'door', shipping: 42.52 },
  'groupset-ltwoo-r9': { mode: 'door', shipping: 42.52 },
  // Kasse lehnt die Standard-Versandart ab („order amount exceeds the limit“) – Versand unbekannt
  'groupset-ltwoo-er7': { mode: 'door', note: 'Versandkosten an der Kasse nicht ermittelbar' },
  // AliExpress: alles in der Kasse („All-inclusive Price“)
  'groupset-ltwoo-er9-tt': { mode: 'inclusive', shipping: 0, importRate: 0.0677 },
  'wheels-rujixu-rd300': { mode: 'inclusive', shipping: 0, importCharges: 5.95 },
  'groupset-shimano-deore-m5100': { mode: 'inclusive', shipping: 0, importCharges: 5.95 },
  'groupset-ltwoo-ax12': { mode: 'inclusive', shipping: 45, importCharges: 5.95 },
  // bike-components: deutscher Händler, 4,99 € Versand
  'groupset-shimano-105-r7100': { mode: 'eu', shipping: 4.99 },
  // Elitewheels: DPD, Verkäufer zahlt Zoll und Steuer (Produktbild „No Customs Duties or VAT“)
  'wheels-elitewheels-ent-2-0': { mode: 'ddp', shipping: 85.99, note: 'Versand per DPD' },
  'wheels-elitewheels-aero-tt': { mode: 'ddp', shipping: 85.99, note: 'Versand per DPD' },
  'wheels-elitewheels-slr-gravel': { mode: 'ddp', shipping: 85.99, note: 'Versand per DPD' },
  'wheels-elitewheels-mtb-29': { mode: 'ddp', shipping: 85.99, note: 'Versand per DPD' },
  // velobuild.com: EMS-Versand laut Produktseite, Preise ohne Mehrwertsteuer
  'frame-velobuild-vb-r-268': { mode: 'door', shippingUsd: 126, vatIncluded: false },
  'frame-velobuild-vb-r-368': { mode: 'door', shippingUsd: 120, vatIncluded: false },
  'frame-velobuild-vb-r-177': { mode: 'door', shippingUsd: 126, vatIncluded: false },
  'frame-velobuild-vb-r-066': { mode: 'door', shippingUsd: 120, vatIncluded: false },
  'frame-velobuild-gf-003': { mode: 'door', shippingUsd: 126, vatIncluded: false },
  'frame-velobuild-impulse': { mode: 'door', shippingUsd: 126, vatIncluded: false },
  'frame-velobuild-vb-tt-023': { mode: 'door', shippingUsd: 126, vatIncluded: false },
  'frame-velobuild-vb-m-097': { mode: 'door', shippingUsd: 114, vatIncluded: false },
}

const host = (url?: string) => {
  try {
    return url ? new URL(url).hostname : ''
  } catch {
    return ''
  }
}

/** Regel, wenn zum Produkt nichts eingetragen ist. */
function fallbackDelivery(price: number, url?: string): DeliveryInfo | undefined {
  const h = host(url)
  if (/aliexpress/.test(h)) {
    // Bis 150 €: Mehrwertsteuer im Preis, Pauschale an der Kasse; Versand meist frei.
    return price <= IMPORT_RULES.lowValueLimit
      ? { mode: 'inclusive', shipping: 0, importCharges: IMPORT_RULES.lowValueCharge }
      : { mode: 'door' }
  }
  // bike-components über Awin: bisher nur das Innenlager zur 105 – Versand steckt schon bei der Gruppe
  if (/awin1\.com$/.test(h) && url?.includes('bike-components')) return { mode: 'eu', shipping: 0, note: 'Versand zusammen mit der Schaltgruppe' }
  if (/velobuild/.test(h)) return { mode: 'door', vatIncluded: false }
  if (/\.(de|eu|at|nl|fr|it|es)$/.test(h)) return { mode: 'eu' }
  return undefined
}

export interface LandedLine {
  label: string
  name: string
  /** Händlerpreis wie in der Teileliste. */
  price: number
  /** Versand in Euro; undefined = unbekannt. */
  shipping?: number
  /** Abgaben, die schon an der Kasse berechnet werden. */
  checkoutCharges: number
  /** Mehrwertsteuer, die die Kasse abzieht (Bestellung über 150 € aus Nicht-EU). */
  vatRemoved: number
  /** Zoll, Einfuhrumsatzsteuer und Gebühr bei der Zustellung. */
  doorCharges: number
  /** Endpreis bis zur Haustür. */
  total: number
  /** Enthält Schätzungen (Zollsatz, Paketdienst-Gebühr, Pauschalen). */
  estimated: boolean
  /** Versand unbekannt – Endpreis ist ein Mindestwert. */
  incomplete: boolean
  mode?: DeliveryMode
  note?: string
}

const round = (v: number) => Math.round(v * 100) / 100

export function getLandedLine(
  item: { label: string; name: string; price: number; url?: string; delivery?: DeliveryInfo },
  productId?: string,
): LandedLine {
  const { price } = item
  const info = item.delivery ?? (productId ? DELIVERY_DEFAULTS[productId] : undefined) ?? fallbackDelivery(price, item.url)
  const base = { label: item.label, name: item.name, price, mode: info?.mode, note: info?.note }
  if (!info) {
    return { ...base, checkoutCharges: 0, vatRemoved: 0, doorCharges: 0, total: price, estimated: false, incomplete: true }
  }
  const shippingKnown = info.shipping ?? (info.shippingUsd !== undefined ? info.shippingUsd * IMPORT_RULES.usdToEur : undefined)
  const shipping = shippingKnown ?? 0
  const incomplete = shippingKnown === undefined
  const vat = IMPORT_RULES.vatRate

  switch (info.mode) {
    case 'eu':
      return { ...base, shipping: shippingKnown, checkoutCharges: 0, vatRemoved: 0, doorCharges: 0, total: round(price + shipping), estimated: false, incomplete }
    case 'inclusive': {
      const charges = info.importCharges ?? (info.importRate ?? 0) * price
      return {
        ...base,
        shipping: shippingKnown,
        checkoutCharges: round(charges),
        vatRemoved: 0,
        doorCharges: 0,
        total: round(price + shipping + charges),
        estimated: info.importRate !== undefined,
        incomplete,
      }
    }
    case 'ddp': {
      // Über 150 € zieht AliExpress die Mehrwertsteuer aus Preis und Versand heraus.
      const gross = price + shipping
      const removed = price > IMPORT_RULES.lowValueLimit ? gross - gross / (1 + vat) : 0
      return { ...base, shipping: shippingKnown, checkoutCharges: 0, vatRemoved: round(removed), doorCharges: 0, total: round(gross - removed), estimated: false, incomplete }
    }
    case 'door': {
      const gross = price + shipping
      const vatIncluded = info.vatIncluded ?? true
      const net = vatIncluded ? gross / (1 + vat) : gross
      const duty = net * (info.dutyRate ?? IMPORT_RULES.dutyRate)
      const door = duty + (net + duty) * vat + IMPORT_RULES.carrierFee
      return {
        ...base,
        shipping: shippingKnown,
        checkoutCharges: 0,
        vatRemoved: round(gross - net),
        doorCharges: round(door),
        total: round(net + door),
        estimated: true,
        incomplete,
      }
    }
  }
}

/** Endpreis eines Katalogteils bis zur Haustür (Standard: Grundpreis). */
export function landedPrice(part: { id: string; name: string; price: number; url?: string; delivery?: DeliveryInfo }, price = part.price): number {
  return getLandedLine({ label: '', name: part.name, price, url: part.url, delivery: part.delivery }, part.id).total
}

export interface LandedSummary {
  lines: LandedLine[]
  total: number
  shipping: number
  /** Abgaben insgesamt (Kasse + Tür − abgezogene Mehrwertsteuer). */
  charges: number
  estimated: boolean
  incomplete: boolean
}

export function summarizeLanded(lines: LandedLine[]): LandedSummary {
  const sum = (f: (l: LandedLine) => number) => round(lines.reduce((s, l) => s + f(l), 0))
  return {
    lines,
    total: sum((l) => l.total),
    shipping: sum((l) => l.shipping ?? 0),
    charges: sum((l) => l.checkoutCharges + l.doorCharges - l.vatRemoved),
    estimated: lines.some((l) => l.estimated),
    incomplete: lines.some((l) => l.incomplete),
  }
}

/** Endpreis-Aufstellung für die aktuelle Konfiguration (Rahmen, Schaltgruppe, Laufräder, Zubehör). */
export function getLandedSummary(
  bikeType: BikeType | null,
  ctx: StandardPartsContext & { frameId?: string | null; groupsetId?: string | null; wheelsId?: string | null },
): LandedSummary {
  const frame = ctx.frame ?? getFrameById(ctx.frameId ?? null)
  const groupset = ctx.groupset ?? getGroupsetById(ctx.groupsetId ?? null)
  const wheels = ctx.wheels ?? getWheelsById(ctx.wheelsId ?? null)
  const main: { label: string; part: typeof frame | typeof groupset | typeof wheels; variants: VariantSelection }[] = [
    { label: 'Rahmen', part: frame, variants: ctx.frameVariants ?? {} },
    { label: 'Schaltgruppe', part: groupset, variants: ctx.groupsetVariants ?? {} },
    { label: 'Laufräder', part: wheels, variants: ctx.wheelsVariants ?? {} },
  ]
  const lines = main
    .filter((m) => m.part)
    .map(({ label, part, variants }) =>
      getLandedLine({ label, name: part!.name, price: getConfiguredPrice(part, variants), url: part!.url, delivery: part!.delivery }, part!.id),
    )
  const standard = getStandardParts(bikeType, { ...ctx, frame, groupset, wheels })
  for (const p of standard) lines.push(getLandedLine({ label: p.label, name: p.name, price: p.price, url: p.url }))
  return summarizeLanded(lines)
}

export const DELIVERY_MODE_LABELS: Record<DeliveryMode, string> = {
  inclusive: 'Abgaben an der Kasse',
  ddp: 'Verkäufer zahlt Zoll und Steuer',
  door: 'Zoll und Steuer bei Zustellung',
  eu: 'Händler in der EU',
}
