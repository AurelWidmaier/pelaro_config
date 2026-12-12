import { useConfigurator } from '../../../context/ConfiguratorContext'
import {
  getConfiguredPrice,
  getConfiguredWeight,
  getFrameById,
  getGroupsetById,
  getPriceBracket,
  getWheelsById,
  getWheelsIncompatibility,
  suggestWheels,
} from '../../../config/parts'
import { getTirePart } from '../../../config/standardParts'
import { OptionCard } from '../../../components/OptionCard'
import { PartDetails } from '../../../components/PartDetails'
import { BudgetBar } from '../../../components/BudgetBar'
import { StepShell } from '../StepShell'
import styles from './OptionGrid.module.css'

const MATERIAL_LABEL = { alu: 'Alu', carbon: 'Carbon' } as const

export function WheelsStep() {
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
    groupsetId,
    wheelsId,
    wheelsVariants,
    wheelsLocks,
    tireVariants,
    tireDisabled,
    selectWheels,
    setWheelsVariant,
    setTireVariant,
    canGoNext,
    goNext,
    goBack,
  } = useConfigurator()

  if (!bikeType) {
    return (
      <StepShell title="Wähle deine Laufräder">
        <p>Bitte wähle zuerst einen Bike-Typ aus.</p>
        <button type="button" className="btn btn-ghost" onClick={goBack} style={{ marginTop: 16 }}>
          Zurück
        </button>
      </StepShell>
    )
  }

  const { options, recommendedId } = suggestWheels(bikeType, budget, priceOf)
  const bracket = getPriceBracket('wheels', budget)
  const selectedWheels = getWheelsById(wheelsId)
  const groupset = getGroupsetById(groupsetId)
  const tirePart = getTirePart(bikeType)
  // Rest des Bikes in der gewählten Preisanzeige (Teilepreis oder Endpreis)
  const otherTotal = displayPrice - (selectedWheels ? priceOf(selectedWheels, getConfiguredPrice(selectedWheels, wheelsVariants)) : 0)

  return (
    <StepShell
      title="Wähle deine Laufräder"
      tip={
        <>
          Nimm <strong>Carbon</strong>, wenn du ein spürbar leichteres, schnelleres Bike willst, und <strong>Alu</strong>,
          wenn du günstig starten willst – aufrüsten kannst du später immer noch.
        </>
      }
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={goBack}>
            Zurück
          </button>
          <button type="button" className="btn btn-primary" onClick={goNext} disabled={!canGoNext}>
            Bike anzeigen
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
            price={priceOf(option)}
            priceNote={priceMode === 'landed' ? 'inkl. Versand & Zoll' : undefined}
            badge={MATERIAL_LABEL[option.material]}
            selected={option.id === wheelsId}
            recommended={option.id === recommendedId}
            onSelect={selectWheels}
            weight={getConfiguredWeight(option, option.id === wheelsId ? wheelsVariants : {})}
            overBudget={otherTotal + priceOf(option) > budget}
            disabledReason={getWheelsIncompatibility(option, groupset, getFrameById(frameId))}
          />
        ))}
      </div>
      {selectedWheels && (
        <PartDetails
          part={selectedWheels}
          selection={wheelsVariants}
          onChange={setWheelsVariant}
          locked={wheelsLocks}
        />
      )}
      {selectedWheels?.rimBrake && (
        <p className={styles.warning}>
          ⚠ {selectedWheels.name} ist für Felgenbremsen gebaut – Scheibenbremsen lassen sich nicht montieren.
          Passt nur an einen Rahmen mit Felgenbrems-Aufnahme.
        </p>
      )}
      {bikeType === 'timetrial' && (
        <p className={styles.note}>Fürs Zeitfahren empfehlen wir 55–82 mm Felgenhöhe.</p>
      )}
      {tirePart && (
        <PartDetails part={tirePart} selection={tireVariants} onChange={setTireVariant} disabled={tireDisabled} />
      )}
    </StepShell>
  )
}
