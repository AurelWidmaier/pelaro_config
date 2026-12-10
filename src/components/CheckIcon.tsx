interface Props {
  /** Größe in em – skaliert mit der Schrift drumherum. */
  size?: number
  className?: string
  /** Strichstärke im 24er-Raster */
  strokeWidth?: number
}

/** Häkchen als SVG statt Unicode-Zeichen: überall gleich, nimmt die Textfarbe an. */
export function CheckIcon({ size = 1, className, strokeWidth = 3 }: Props) {
  return (
    <svg
      className={className}
      width={`${size}em`}
      height={`${size}em`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'inline-block', verticalAlign: '-0.125em', flexShrink: 0 }}
    >
      <path d="M4.5 12.5l5 5L19.5 7" />
    </svg>
  )
}
