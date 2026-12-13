import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useConfigurator } from '../../../context/ConfiguratorContext'
import {
  getBikeTypeInfo,
  getConfiguredPrice,
  getConfiguredWeight,
  getFrameById,
  getGroupsetById,
  getSelectedVariantOptions,
  getShopChoice,
  getWheelsById,
  type VariantSelection,
} from '../../../config/parts'
import { getAccessorySlots, getStandardParts, getWeightBreakdown } from '../../../config/standardParts'
import { findExportBikeImage, useRealFrameImages } from '../../../config/bikeImages'
import { exportBikePdf, type PdfPartRow } from '../../../utils/exportPdf'
import { SHIPPING_NOTE, formatPrice, formatWeight } from '../../../utils/format'
import { BikeCanvas } from '../../../components/BikeCanvas'
import { Lightbox } from '../../../components/Lightbox'
import { ToolChecklist } from '../../../components/ToolChecklist'
import { GearKits } from '../../../components/GearKits'
import { AccessoryPicker } from '../../../components/AccessoryPicker'
import { PublicAnswers } from '../../../components/PublicAnswers'
import { QuestionBox } from '../../../components/QuestionBox'
import { getToolList } from '../../../config/tools'
import { StepShell } from '../StepShell'
import { PriceModeToggle } from '../../../components/PriceModeToggle'
import { DELIVERY_MODE_LABELS, IMPORT_RULES } from '../../../config/landedCost'
import { VELOBUILD_PROMO_TEXT, isVelobuild } from '../../../config/shop'
import { trackEvent, trackOutbound } from '../../../lib/analytics'
import styles from './ResultStep.module.css'

/** Innenabstand der Bildfläche in px – das Foto ragt darüber bis an den Rand. */
const VISUAL_PADDING = 24

export function ResultStep() {
  const {
    bikeType,
    budget,
    totalPrice,
    totalWeight,
    weightIncomplete,
    frameId,
    frameVariants,
    groupsetId,
    groupsetVariants,
    wheelsId,
    wheelsVariants,
    tireVariants,
    accessories,
    setAccessory,
    goBack,
    reset,
    priceMode,
    landed,
    displayPrice,
  } = useConfigurator()
  const isLanded = priceMode === 'landed'
  const landedPrefix = landed.incomplete ? 'mind. ' : landed.estimated ? 'ca. ' : ''

  const bikeTypeInfo = getBikeTypeInfo(bikeType)
  const frame = getFrameById(frameId)
  const groupset = getGroupsetById(groupsetId)
  const wheels = getWheelsById(wheelsId)
  const standardParts = getStandardParts(bikeType, {
    frame,
    frameVariants,
    groupset,
    groupsetVariants,
    wheels,
    wheelsVariants,
    tireVariants,
    accessories,
  })
  const weightBreakdown = getWeightBreakdown(bikeType, {
    frame,
    frameVariants,
    groupset,
    groupsetVariants,
    wheels,
    wheelsVariants,
    tireVariants,
    accessories,
  })
  const hasPedals = weightBreakdown.lines.some((l) => l.label === 'Pedale')
  const overBudget = displayPrice > budget
  const toolList = getToolList(frame, groupset, wheels)
  const [exporting, setExporting] = useState(false)
  const realImages = useRealFrameImages(frame?.imageKey)
  const [realIndex, setRealIndex] = useState<number | null>(null)

  const partRows: ResultRow[] = [
    { label: 'Bike-Typ', option: bikeTypeInfo, url: undefined, price: undefined, weight: undefined, variants: '' },
    {
      label: 'Rahmen',
      option: frame,
      url: frame?.url,
      price: frame ? getConfiguredPrice(frame, frameVariants) : undefined,
      weight: getConfiguredWeight(frame, frameVariants),
      variants: describeVariants(frame, frameVariants),
      shop: getShopChoice(frame, frameVariants),
    },
    {
      label: 'Schaltgruppe',
      option: groupset,
      url: groupset?.url,
      price: groupset ? getConfiguredPrice(groupset, groupsetVariants) : undefined,
      weight: getConfiguredWeight(groupset, groupsetVariants),
      variants: describeVariants(groupset, groupsetVariants),
      shop: getShopChoice(groupset, groupsetVariants),
    },
    {
      label: 'Laufräder',
      option: wheels,
      url: wheels?.url,
      price: wheels ? getConfiguredPrice(wheels, wheelsVariants) : undefined,
      weight: getConfiguredWeight(wheels, wheelsVariants),
      variants: describeVariants(wheels, wheelsVariants),
      shop: getShopChoice(wheels, wheelsVariants),
    },
  ]

  const standardRows: ResultRow[] = standardParts.map((part) => ({
    label: part.label,
    option: part,
    url: part.url,
    price: part.price,
    weight: part.weight,
    variants: part.detail ?? '',
    shop: part.shopChoice,
  }))

  async function handleExport() {
    setExporting(true)
    trackEvent('pdf_export', { bikeType, detail: { frame: frame?.name, groupset: groupset?.name, wheels: wheels?.name } })
    try {
      const image =
        (await findExportBikeImage(frame?.imageKey, wheels?.imageKey, groupset?.imageKey)) ??
        (frame ? { url: frame.image, isPreview: false } : undefined)
      const toPdfRow = (row: ResultRow): PdfPartRow => ({
        label: row.label,
        name: row.option?.name ?? '—',
        detail: row.variants || undefined,
        shop: row.shop,
        price: row.price,
        weight: row.weight,
        url: row.url,
      })
      await exportBikePdf({
        bikeTypeName: bikeTypeInfo?.name,
        image,
        parts: partRows.filter((row) => row.price !== undefined).map(toPdfRow),
        standardParts: standardRows.map(toPdfRow),
        totalPrice,
        totalWeight,
        weightIncomplete,
        budget,
        tools: toolList,
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <StepShell
      title="So sieht dein Bike aus"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={goBack}>
            Zurück
          </button>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Neu starten
          </button>
        </>
      }
    >
      <div className={styles.layout}>
        <div className={styles.visual}>
          <BikeCanvas frameId={frameId} groupsetId={groupsetId} wheelsId={wheelsId} bleed={VISUAL_PADDING} />
        </div>

        <div className={styles.summary}>
          <ul className={styles.list}>
            {partRows.map(renderRow)}
          </ul>

          {standardParts.length > 0 && (
            <>
              <h3 className={styles.listHeading}>Dazu kommen</h3>
              <ul className={styles.list}>
                {standardRows.map(renderRow)}
              </ul>
            </>
          )}

          <PriceModeToggle className={styles.priceToggle} />
          <div className={styles.totalRow}>
            <span>{isLanded ? 'Teilepreise' : 'Gesamtpreis'}</span>
            <span className={!isLanded && overBudget ? styles.totalOver : styles.totalPrice}>
              {formatPrice(totalPrice)}
            </span>
          </div>
          {isLanded && (
            <div className={styles.totalRow}>
              <span>Bis zur Haustür</span>
              <span className={overBudget ? styles.totalOver : styles.totalPrice}>
                {landedPrefix}
                {formatPrice(landed.total)}
              </span>
            </div>
          )}
          <div className={styles.totalRow}>
            <span>Gesamtgewicht</span>
            <span className={styles.totalPrice}>
              {totalWeight > 0 ? `${weightIncomplete ? 'mind. ' : ''}${formatWeight(totalWeight)}` : '—'}
            </span>
          </div>
          <div className={styles.budgetNote}>
            {overBudget
              ? `${formatPrice(displayPrice - budget)} über deinem Budget von ${formatPrice(budget)}`
              : `${formatPrice(budget - displayPrice)} unter deinem Budget von ${formatPrice(budget)}`}
          </div>
          {landed.lines.length > 0 && (
            <details className={styles.weightDetails} open={isLanded || undefined}>
              <summary className={styles.budgetNote}>
                Versand {formatPrice(landed.shipping)}
                {landed.incomplete ? ' + unbekannt' : ''} · Zoll & Steuern {landed.charges < 0 ? '−' : ''}
                {formatPrice(Math.abs(landed.charges))} – Aufschlüsselung anzeigen
              </summary>
              <table className={styles.weightTable}>
                <thead>
                  <tr>
                    <th>Teil</th>
                    <th className={styles.weightValue}>Versand</th>
                    <th className={styles.weightValue}>Zoll & Steuern</th>
                    <th className={styles.weightValue}>Endpreis</th>
                  </tr>
                </thead>
                <tbody>
                  {landed.lines.map((line, i) => {
                    const charges = line.checkoutCharges + line.doorCharges - line.vatRemoved
                    return (
                      <tr key={i}>
                        <td>
                          {line.label}
                          <span className={styles.weightName}> · {line.name}</span>
                          <span className={styles.weightNote}>
                            {' '}
                            ({[
                              line.mode === 'door'
                                ? `bei Zustellung ca. ${formatPrice(line.doorCharges)}`
                                : line.mode
                                  ? DELIVERY_MODE_LABELS[line.mode]
                                  : 'Versand unbekannt',
                              line.vatRemoved > 0 ? `Kasse zieht ${formatPrice(line.vatRemoved)} MwSt. ab` : '',
                              line.note ?? '',
                            ]
                              .filter(Boolean)
                              .join(', ')}
                            )
                          </span>
                        </td>
                        <td className={styles.weightValue}>
                          {line.shipping === undefined ? 'unbekannt' : line.shipping === 0 ? 'frei' : formatPrice(line.shipping)}
                        </td>
                        <td className={styles.weightValue}>
                          {charges === 0 ? '—' : `${charges < 0 ? '−' : ''}${line.estimated ? 'ca. ' : ''}${formatPrice(Math.abs(charges))}`}
                        </td>
                        <td className={styles.weightValue}>
                          {line.incomplete ? 'mind. ' : ''}
                          {formatPrice(line.total)}
                        </td>
                      </tr>
                    )
                  })}
                  <tr className={styles.weightSum}>
                    <td>Gesamt</td>
                    <td className={styles.weightValue}>{formatPrice(landed.shipping)}</td>
                    <td className={styles.weightValue}>
                      {landed.charges < 0 ? '−' : ''}
                      {formatPrice(Math.abs(landed.charges))}
                    </td>
                    <td className={styles.weightValue}>
                      {landedPrefix}
                      {formatPrice(landed.total)}
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className={styles.budgetNote}>
                Versand nach Deutschland laut Händlerkasse (Stand {IMPORT_RULES.checkedAt}). Bestellungen über 150 € aus
                China: AliExpress zieht die Mehrwertsteuer ab, dafür kassiert der Paketdienst bei der Zustellung Zoll (
                {(IMPORT_RULES.dutyRate * 100).toLocaleString('de-DE')} %), 19 % Einfuhrumsatzsteuer und eine Gebühr (ca.{' '}
                {formatPrice(IMPORT_RULES.carrierFee)}) – außer der Verkäufer zahlt das selbst (z. B. Elitewheels). Bis
                150 € ist alles in der Kasse enthalten. Mehrere Teile vom selben Händler in einer Bestellung können
                günstiger sein. Antidumpingzölle auf Rahmen aus China sind nicht eingerechnet.
              </p>
            </details>
          )}
          {bikeType && frame && (
            <details className={styles.weightDetails}>
              <summary className={styles.budgetNote}>
                Fahrfertig {hasPedals ? 'mit Pedalen' : 'ohne Pedale'}, inkl. Sattel, Reifen und Kleinteilen –
                Aufschlüsselung anzeigen
              </summary>
              <table className={styles.weightTable}>
                <tbody>
                  {weightBreakdown.lines.map((line, i) => (
                    <tr key={i}>
                      <td>
                        {line.label}
                        {line.name && <span className={styles.weightName}> · {line.name}</span>}
                        {line.note && <span className={styles.weightNote}> ({line.note})</span>}
                      </td>
                      <td className={styles.weightValue}>
                        {line.weight === undefined
                          ? 'unbekannt'
                          : `${line.weight < 0 ? '−' : ''}${formatWeight(Math.abs(line.weight))}`}
                      </td>
                    </tr>
                  ))}
                  <tr className={styles.weightSum}>
                    <td>Gesamt</td>
                    <td className={styles.weightValue}>
                      {weightBreakdown.incomplete ? 'mind. ' : ''}
                      {formatWeight(weightBreakdown.total)}
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className={styles.budgetNote}>
                Sattel, Lenkerband, Reifen und Schläuche zählen immer mit, auch wenn du sie nicht mitbestellst – ohne
                sie fährt das Bike nicht. Pedale kommen nur dazu, wenn du welche auswählst. Nicht enthalten:
                Flaschenhalter und Computerhalter.
              </p>
            </details>
          )}
          {!isLanded && <div className={styles.budgetNote}>{SHIPPING_NOTE}</div>}
          <div className={styles.budgetNote}>
            Die Links führen zu Händlern und sind Affiliate-Links: Kaufst du darüber ein, erhalten wir eine kleine
            Provision. Für dich ändert sich der Preis nicht.
          </div>

          <div className={styles.actions}>
            <button type="button" className="btn btn-primary" onClick={handleExport} disabled={exporting}>
              {exporting ? 'PDF wird erstellt …' : 'Als PDF herunterladen'}
            </button>
            <Link to="/" className="btn btn-ghost">
              Zur Startseite
            </Link>
          </div>
        </div>
      </div>

      <AccessoryPicker slots={getAccessorySlots(bikeType)} selection={accessories} onChange={setAccessory} />

      {bikeType && <GearKits bikeType={bikeType} pedals={accessories.pedals} />}

      <ToolChecklist
        list={toolList}
        bikeName={[frame?.name, groupset?.name].filter(Boolean).join(' mit ') || 'Bike'}
      />

      {realImages.length > 0 && (
        <section className={styles.real}>
          <h3 className={styles.realTitle}>So sieht dein Rahmen in verschiedenen Builds in echt aus</h3>
          <div className={styles.realGrid}>
            {realImages.map((src, i) => (
              <button
                key={src}
                type="button"
                className={styles.realItem}
                onClick={() => setRealIndex(i)}
                aria-label={`Foto ${i + 1} groß anzeigen`}
              >
                <img src={src} alt={`${frame?.name} – echtes Foto ${i + 1}`} loading="lazy" />
                <span className={styles.realZoom} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                </span>
              </button>
            ))}
          </div>
          <Lightbox
            images={realImages.map((src, i) => ({ src, alt: `${frame?.name} – echtes Foto ${i + 1}` }))}
            index={realIndex}
            onIndexChange={setRealIndex}
            title={`${frame?.name} – in echt`}
          />
        </section>
      )}

      {frame && (
        <div className={styles.qa}>
          <PublicAnswers kind="build" contextId={frame.id} title={`Fragen zu Builds mit dem ${frame.name}`} />
          <QuestionBox
            kind="build"
            contextId={frame.id}
            contextLabel={[frame.name, groupset?.name, wheels?.name].filter(Boolean).join(' · ')}
            title="Fragen zu deinem Build?"
            intro="Passt alles zusammen, welche Größe, was beim Aufbau beachten? Frag mich – ich antworte per E-Mail, als Text oder kurzes Video."
          />
        </div>
      )}
    </StepShell>
  )
}

/** Kurzbeschreibung der Unterauswahl, z. B. "Rahmengröße 54 cm · Matt". */
function describeVariants(
  part: Parameters<typeof getSelectedVariantOptions>[0],
  selection: VariantSelection,
): string {
  return getSelectedVariantOptions(part, selection)
    .map(({ group, option }) => `${group.label} ${option.label}`)
    .join(' · ')
}

interface ResultRow {
  label: string
  option?: { id?: string; name: string }
  url?: string
  price?: number
  weight?: number
  variants: string
  /** Was beim Händler genau auszuwählen ist. */
  shop?: string
}

function renderRow({ label, option, url, price, weight, variants, shop }: ResultRow) {
  const content = (
    <>
      <div>
        <span className={styles.rowLabel}>{label}</span>
        <span className={styles.rowName}>
          {option?.name ?? '—'}
          {url && (
            <span className={styles.rowLinkIcon} aria-hidden="true">
              ↗
            </span>
          )}
        </span>
        {variants && <span className={styles.rowVariants}>{variants}</span>}
        {shop && (
          <span className={styles.rowShop}>
            Beim Händler wählen: <strong>{shop}</strong>
          </span>
        )}
        {/* Velobuild ordnet Käufe nur über den Code zu (kein Affiliate-Link) */}
        {url && isVelobuild(option?.name ?? '') && <span className={styles.rowPromo}>{VELOBUILD_PROMO_TEXT}</span>}
      </div>
      <span className={styles.rowPrice}>
        {price !== undefined ? formatPrice(price) : ''}
        {weight !== undefined && <span className={styles.rowWeight}>{formatWeight(weight)}</span>}
      </span>
    </>
  )
  return (
    <li key={label}>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className={`${styles.row} ${styles.rowLink}`}
          title={`${option?.name} beim Händler ansehen (Affiliate-Link)`}
          onClick={() => trackOutbound(option?.id ?? label, option?.name ?? label, 'result', url)}
        >
          {content}
        </a>
      ) : (
        <div className={styles.row}>{content}</div>
      )}
    </li>
  )
}
