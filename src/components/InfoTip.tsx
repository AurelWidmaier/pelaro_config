import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import type { GlossaryEntry } from '../config/glossary'
import styles from './Glossary.module.css'

const WIDTH = 280
const GAP = 8

interface Position {
  left: number
  top?: number
  bottom?: number
}

/**
 * Kleines „?“ hinter einem Begriff. Desktop: Hover oder Tastatur-Fokus,
 * Handy: antippen (nochmal antippen oder daneben tippen schließt). Klicks
 * werden nicht an umgebende Karten oder Links weitergegeben.
 */
export function InfoTip({ entry }: { entry: GlossaryEntry }) {
  const id = useId()
  const ref = useRef<HTMLSpanElement>(null)
  const [position, setPosition] = useState<Position | null>(null)
  const [pinned, setPinned] = useState(false)

  function show() {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const width = Math.min(WIDTH, window.innerWidth - 2 * GAP)
    const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, GAP), window.innerWidth - width - GAP)
    // Über dem Begriff, wenn oben genug Platz ist – sonst darunter
    setPosition(rect.top > 180 ? { left, bottom: window.innerHeight - rect.top + GAP } : { left, top: rect.bottom + GAP })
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

  return (
    <>
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        className={`${styles.trigger} ${position ? styles.triggerOpen : ''}`}
        aria-label={`Was ist ${entry.term}?`}
        aria-describedby={position ? id : undefined}
        aria-expanded={Boolean(position)}
        onMouseEnter={show}
        onMouseLeave={() => !pinned && setPosition(null)}
        onFocus={show}
        onBlur={hide}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        ?
      </span>
      {position &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            className={styles.tooltip}
            style={{ left: position.left, top: position.top, bottom: position.bottom, width: Math.min(WIDTH, window.innerWidth - 2 * GAP) }}
          >
            <strong className={styles.tooltipTitle}>{entry.term}</strong>
            {entry.text}
          </span>,
          document.body,
        )}
    </>
  )
}
