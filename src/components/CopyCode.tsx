import { useState } from 'react'
import { CheckIcon } from './CheckIcon'

/** Rabattcode, der sich mit einem Klick kopieren lässt. */
export function CopyCode({ code, className }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Zwischenablage nicht erlaubt – der Code steht ja sichtbar da
    }
  }

  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      <strong>{code}</strong>
      <span>{copied ? <>Kopiert <CheckIcon /></> : 'Code kopieren'}</span>
    </button>
  )
}
