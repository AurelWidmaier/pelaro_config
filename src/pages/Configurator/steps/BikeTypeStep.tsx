import { useConfigurator } from '../../../context/ConfiguratorContext'
import { BIKE_TYPES } from '../../../config/parts'
import { BikeTypeCard } from '../../../components/BikeTypeCard'
import { StepShell } from '../StepShell'
import styles from './OptionGrid.module.css'

export function BikeTypeStep() {
  const { bikeType, setBikeType, canGoNext, goNext, goToStep } = useConfigurator()

  return (
    <StepShell
      title="Was für ein Bike möchtest du?"
      tip={
        <>
          Du bist unsicher? Nimm <strong>Gravel</strong> – damit fährst du auf Straße und Schotter, sitzt etwas
          aufrechter und bist für fast alles gerüstet.
        </>
      }
      footer={
        <>
          <span />
          <button type="button" className="btn btn-primary" onClick={goNext} disabled={!canGoNext}>
            Weiter
          </button>
        </>
      }
    >
      <div className={styles.grid}>
        {BIKE_TYPES.map((type) => (
          <BikeTypeCard
            key={type.id}
            bikeType={type}
            selected={type.id === bikeType}
            onSelect={(id) => {
              setBikeType(id)
              // Kurz die Auswahl zeigen, dann direkt zum Budget – gezielt, damit ein
              // zusätzlicher Klick auf „Weiter“ keinen Schritt überspringt
              window.setTimeout(() => goToStep('budget'), 250)
            }}
          />
        ))}
      </div>
    </StepShell>
  )
}
