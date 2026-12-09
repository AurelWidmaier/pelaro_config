import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Popover } from '../../components/InfoTip'
import styles from './StepShell.module.css'

interface StepShellProps {
  title: string
  /** Einsteiger-Tipp – erscheint als kleiner „Tipp“-Button neben der Überschrift. */
  tip?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/** Gemeinsames Layout + Ein-/Ausblende-Animation für jeden Konfigurator-Schritt. */
export function StepShell({ title, tip, children, footer }: StepShellProps) {
  return (
    <motion.div
      className={styles.step}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className={styles.head}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{title}</h1>
          {tip && (
            <Popover label="Tipp für Einsteiger" title="Tipp für Einsteiger" variant="tip">
              {tip}
            </Popover>
          )}
        </div>
      </header>
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </motion.div>
  )
}
