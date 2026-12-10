import { motion } from 'framer-motion'
import type { BikeTypeInfo } from '../config/parts'
import { Popover } from './InfoTip'
import styles from './BikeTypeCard.module.css'
import { CheckIcon } from './CheckIcon'

interface BikeTypeCardProps {
  bikeType: BikeTypeInfo
  selected: boolean
  onSelect: (id: BikeTypeInfo['id']) => void
}

export function BikeTypeCard({ bikeType, selected, onSelect }: BikeTypeCardProps) {
  return (
    <motion.button
      type="button"
      className={`${styles.card} ${selected ? styles.cardSelected : ''}`}
      onClick={() => onSelect(bikeType.id)}
      whileTap={{ scale: 0.98 }}
      aria-pressed={selected}
    >
      <div className={styles.imageWrap}>
        <img src={bikeType.image} alt="" className={styles.image} />
      </div>
      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>
            {bikeType.name}
            <Popover label={`Für wen passt ${bikeType.name}?`} title="Für wen?">
              {bikeType.hint}
            </Popover>
          </h3>
          {selected && <span className={styles.check}><CheckIcon /></span>}
        </div>
        <p className={styles.description}>{bikeType.description}</p>
      </div>
    </motion.button>
  )
}
