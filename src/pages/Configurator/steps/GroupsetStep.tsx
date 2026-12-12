import { useConfigurator } from '../../../context/ConfiguratorContext'
import {
  getConfiguredPrice,
  getConfiguredWeight,
  getExtraParts,
  getFrameById,
  getGroupsetById,
  getGroupsetIncompatibility,
  getPriceBracket,
  suggestGroupsets,
} from '../../../config/parts'
import { OptionCard } from '../../../components/OptionCard'
import { PartDetails } from '../../../components/PartDetails'
import { BudgetBar } from '../../../components/BudgetBar'
import { StepShell } from '../StepShell'
import styles from './OptionGrid.module.css'

const KIND_LABEL = {
  'mechanisch-2x': '2x mechanisch',
  'mechanisch-1x': '1x mechanisch',
  elektronisch: 'Elektronisch',
} as const

export function GroupsetStep() {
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
    groupsetVariants,
    groupsetLocks,
    selectGroupset,
    setGroupsetVariant,
    canGoNext,
    goNext,
    goBack,
  } = useConfigurator()

  if (!bikeType) {
    return (
      <StepShell title="Wähle deine Schaltgruppe">
        <p>Bitte wähle zuerst einen Bike-Typ aus.</p>
        <button type="button" className="btn btn-ghost" onClick={goBack} style={{ marginTop: 16 }}>
          Zurück
        </button>
      </StepShell>
    )
  }

  const { options, recommendedId } = suggestGroupsets(bikeType, budget, priceOf)
  const bracket = getPriceBracket('groupset', budget)
  const selectedGroupset = getGroupsetById(groupsetId)
  // Rest des Bikes in der gewählten Preisanzeige (Teilepreis oder Endpreis)
  const otherTotal = displayPrice - (selectedGroupset ? priceOf(selectedGroupset, getConfiguredPrice(selectedGroupset, groupsetVariants)) : 0)

  return (
    <StepShell
      title="Wähle deine Schaltgruppe"
      tip={
        <ul>
          <li>
            <strong>Elektronisch</strong>, wenn du per Knopfdruck schalten und wenig einstellen willst.
          </li>
          <li>
            <strong>Mechanisch</strong>, wenn du Geld sparen und selbst schrauben willst.
          </li>
          <li>
            <strong>1x</strong> für Gravel, wenn es simpel und robust sein soll – <strong>2x</strong> für feinere
            Gangsprünge auf der Straße.
          </li>
        </ul>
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
            price={priceOf(option)}
            priceNote={priceMode === 'landed' ? 'inkl. Versand & Zoll' : undefined}
            badge={KIND_LABEL[option.kind]}
            selected={option.id === groupsetId}
            recommended={option.id === recommendedId}
            onSelect={selectGroupset}
            weight={getConfiguredWeight(option, option.id === groupsetId ? groupsetVariants : {})}
            overBudget={otherTotal + priceOf(option) > budget}
            disabledReason={getGroupsetIncompatibility(option, getFrameById(frameId))}
          />
        ))}
      </div>
      {selectedGroupset && (
        <PartDetails
          part={selectedGroupset}
          selection={groupsetVariants}
          onChange={setGroupsetVariant}
          locked={groupsetLocks}
          extras={getExtraParts(selectedGroupset, groupsetVariants)}
        />
      )}
    </StepShell>
  )
}
