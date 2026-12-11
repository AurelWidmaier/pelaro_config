import { useConfigurator } from '../../../context/ConfiguratorContext'
import {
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

  const { options, recommendedId } = suggestFrames(bikeType, budget)
  const bracket = getPriceBracket('frame', budget)
  const selectedFrame = getFrameById(frameId)
  const otherTotal = totalPrice - getConfiguredPrice(selectedFrame, frameVariants)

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
      <div className={styles.grid}>
        {options.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            badge={MATERIAL_LABEL[option.material]}
            selected={option.id === frameId}
            recommended={option.id === recommendedId}
            onSelect={selectFrame}
            weight={getConfiguredWeight(option, option.id === frameId ? frameVariants : {})}
            overBudget={otherTotal + option.price > budget}
            promo={isVelobuild(`${option.brand ?? ''} ${option.name}`) ? VELOBUILD_PROMO_TEXT : undefined}
          />
        ))}
      </div>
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
