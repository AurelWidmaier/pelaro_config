import { useConfigurator } from '../../../context/ConfiguratorContext'
import {
  FRAME_SEGMENTS,
  getConfiguredPrice,
  getConfiguredWeight,
  getExtraParts,
  getFrameById,
  getPriceBracket,
  suggestFrames,
} from '../../../config/parts'
import { OptionCard } from '../../../components/OptionCard'
import { PartDetails } from '../../../components/PartDetails'
import { BudgetBar } from '../../../components/BudgetBar'
import { StepShell } from '../StepShell'
import { FrameSizeAdvisor } from '../../../components/FrameSizeAdvisor'
import { getFrameSizes } from '../../../config/frameSize'
import styles from './OptionGrid.module.css'
import { VELOBUILD_PROMO_TEXT, isVelobuild } from '../../../config/shop'

const MATERIAL_LABEL = { alu: 'Alu', carbon: 'Carbon' } as const

export function FrameStep() {
  const {
    bikeType,
    budget,
    totalPrice,
    priceOf,
    priceMode,
    displayPrice,
    totalWeight,
    weightIncomplete,
    frameId,
    frameVariants,
    selectFrame,
    setFrameVariant,
    rider,
    setRider,
    canGoNext,
    goNext,
    goBack,
  } = useConfigurator()

  if (!bikeType) {
    return (
      <StepShell title="Wähle deinen Rahmentyp">
        <p>Bitte wähle zuerst einen Bike-Typ aus.</p>
        <button type="button" className="btn btn-ghost" onClick={goBack} style={{ marginTop: 16 }}>
          Zurück
        </button>
      </StepShell>
    )
  }

  const { options, recommendedId } = suggestFrames(bikeType, budget, priceOf)
  const bracket = getPriceBracket('frame', budget)
  const selectedFrame = getFrameById(frameId)
  // Rest des Bikes in der gewählten Preisanzeige (Teilepreis oder Endpreis)
  const otherTotal = displayPrice - (selectedFrame ? priceOf(selectedFrame, getConfiguredPrice(selectedFrame, frameVariants)) : 0)
  // Unterkategorien (Aero, Leicht, Endurance …) nur, wenn es mehr als eine gibt
  const order = Object.keys(FRAME_SEGMENTS)
  const segments = [...new Set(options.map((o) => o.segment))].sort(
    (a, b) => (a ? order.indexOf(a) : order.length) - (b ? order.indexOf(b) : order.length),
  )
  const groups =
    segments.length > 1
      ? segments.map((segment) => ({ segment, items: options.filter((o) => o.segment === segment) }))
      : [{ segment: undefined, items: options }]

  return (
    <StepShell
      title="Wähle deinen Rahmen"
      tip={
        <>
          Nimm einen <strong>Aero-Rahmen</strong>, wenn du schnell in der Ebene fahren willst, und einen{' '}
          <strong>leichten Rahmen</strong>, wenn du viele Höhenmeter machst. Am wichtigsten ist die richtige Größe – der
          Größenrechner hilft dir, sobald du einen Rahmen gewählt hast.
        </>
      }
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={goBack}>
            Zurück
          </button>
          <button type="button" className="btn btn-primary" onClick={goNext} disabled={!canGoNext}>
            Weiter
          </button>
        </>
      }
    >
      <div className={styles.budgetRow}>
        <BudgetBar
          budget={budget}
          spent={totalPrice}
          weight={totalWeight}
          weightIncomplete={weightIncomplete}
          bracket={bracket}
        />
      </div>
      {groups.map(({ segment, items }) => (
        <section key={segment ?? 'alle'} className={styles.segment}>
          {segment && (
            <div className={styles.segmentHead}>
              <h3 className={styles.segmentTitle}>{FRAME_SEGMENTS[segment].label}</h3>
              <p className={styles.segmentText}>{FRAME_SEGMENTS[segment].text}</p>
            </div>
          )}
          {!segment && segments.length > 1 && <h3 className={styles.segmentTitle}>Weitere</h3>}
          <div className={styles.grid}>
            {items.map((option) => (
              <OptionCard
                key={option.id}
                option={option}
                price={priceOf(option)}
                priceNote={priceMode === 'landed' ? 'inkl. Versand & Zoll' : undefined}
                badge={MATERIAL_LABEL[option.material]}
                selected={option.id === frameId}
                recommended={option.id === recommendedId}
                onSelect={selectFrame}
                weight={getConfiguredWeight(option, option.id === frameId ? frameVariants : {})}
                overBudget={otherTotal + priceOf(option) > budget}
                promo={isVelobuild(`${option.brand ?? ''} ${option.name}`) ? VELOBUILD_PROMO_TEXT : undefined}
              />
            ))}
          </div>
        </section>
      ))}
      {selectedFrame && (
        <PartDetails
          part={selectedFrame}
          selection={frameVariants}
          onChange={setFrameVariant}
          extras={getExtraParts(selectedFrame, frameVariants)}
        />
      )}
      {selectedFrame && getFrameSizes(selectedFrame).length > 0 && (
        <FrameSizeAdvisor
          key={selectedFrame.id}
          frame={selectedFrame}
          currentSize={frameVariants.size}
          rider={rider}
          onRiderChange={setRider}
          onApply={(size) => setFrameVariant('size', size)}
        />
      )}
    </StepShell>
  )
}
