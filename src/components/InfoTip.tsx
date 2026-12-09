import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { GlossaryEntry } from '../config/glossary'
import styles from './Glossary.module.css'

const WIDTH = 300
const GAP = 8

interface Position {
  left: number
  top?: number
  bottom?: number
}

interface PopoverProps {
  /** Vorlesetext für den Auslöser, z. B. „Was ist Stack?“ */
  label: string
  title?: string
  children: ReactNode
  /** `icon`: rundes rotes „?“ · `tip`: kleiner „Tipp“-Button mit Glühbirne */
  variant?: 'icon' | 'tip'
  /** Beschriftung des Tipp-Buttons */
  tipLabel?: string
}

/**
 * Kleine Erklärung zum Aufklappen. Desktop: Hover oder Tastatur-Fokus,
 * Handy: antippen (nochmal antippen oder daneben tippen schließt). Klicks
 * werden nicht an umgebende Karten oder Links weitergegeben.
 */
export function Popover({ label, title, children, variant = 'icon', tipLabel = 'Tipp' }: PopoverProps) {
  const id = useId()
  const ref = useRef<HTMLSpanElement>(null)
  const [position, setPosition] = useState<Position | null>(null)
  const [pinned, setPinned] = useState(false)

  function show() {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const width = Math.min(WIDTH, window.innerWidth - 2 * GAP)
    const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, GAP), window.innerWidth - width - GAP)
    // Über dem Auslöser, wenn oben genug Platz ist – sonst darunter
    setPosition(rect.top > 220 ? { left, bottom: window.innerHeight - rect.top + GAP } : { left, top: rect.bottom + GAP })
  }

  function hide() {
    setPosition(null)
    setPinned(false)
  }

  useEffect(() => {
    if (!position) return
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) hide()
    }
    window.addEventListener('scroll', hide, { passive: true, capture: true })
    window.addEventListener('resize', hide)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('scroll', hide, { capture: true })
      window.removeEventListener('resize', hide)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [position])

  function onClick(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    if (pinned) hide()
    else {
      show()
      setPinned(true)
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') hide()
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      if (position) hide()
      else show()
    }
  }

  const open = Boolean(position)

  return (
    <>
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        className={`${variant === 'tip' ? styles.tip : styles.icon} ${open ? styles.open : ''}`}
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onMouseEnter={show}
        onMouseLeave={() => !pinned && setPosition(null)}
        onFocus={show}
        onBlur={hide}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        {variant === 'tip' ? (
          <>
            <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.tipIcon}>
              <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z" />
            </svg>
            {tipLabel}
          </>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.iconSvg}>
            <circle cx="8" cy="8" r="7.5" />
            <path d="M6.1 6.1a1.95 1.95 0 1 1 2.6 1.85c-.45.17-.7.5-.7.95v.6" />
            <circle cx="8" cy="11.9" r="0.9" className={styles.dot} />
          </svg>
        )}
      </span>
      {position &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            className={styles.tooltip}
            style={{ left: position.left, top: position.top, bottom: position.bottom, width: Math.min(WIDTH, window.innerWidth - 2 * GAP) }}
          >
            {title && <strong className={styles.tooltipTitle}>{title}</strong>}
            {children}
          </span>,
          document.body,
        )}
    </>
  )
}

/** Rotes „?“ mit der Glossar-Erklärung zu einem Fachbegriff. */
export function InfoTip({ entry }: { entry: GlossaryEntry }) {
  return (
    <Popover label={`Was ist ${entry.term}?`} title={entry.term}>
      {entry.text}
    </Popover>
  )
}
