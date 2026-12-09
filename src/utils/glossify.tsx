import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import { GLOSSARY, type GlossaryEntry } from '../config/glossary'
import { InfoTip } from '../components/InfoTip'
import styles from '../components/Glossary.module.css'

/* ------------------------------ Erkennung ------------------------------ */

const BY_ALIAS = new Map<string, GlossaryEntry>()
for (const entry of GLOSSARY) for (const alias of entry.match) BY_ALIAS.set(alias, entry)

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Längste Schreibweise zuerst, nur ganze Wörter (keine Buchstaben/Ziffern direkt davor oder danach)
const PATTERN = new RegExp(
  `(?<![\\p{L}\\d])(${[...BY_ALIAS.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join('|')})(?![\\p{L}\\d])`,
  'gu',
)

/** IDs der Begriffe, die bereits ein „?“ bekommen haben. */
export type GlossarySeen = Set<string>

/** Ersetzt im Text das erste Vorkommen jedes Begriffs durch Begriff + „?“. */
export function glossifyText(text: string, seen: GlossarySeen = new Set(), allowed?: Set<string>): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(PATTERN)) {
    const entry = BY_ALIAS.get(match[0])
    if (!entry || seen.has(entry.id) || (allowed && !allowed.has(entry.id))) continue
    seen.add(entry.id)
    const start = match.index
    if (start > last) out.push(text.slice(last, start))
    out.push(
      <span key={`${entry.id}-${start}`} className={styles.term}>
        {match[0]}
        <InfoTip entry={entry} />
      </span>,
    )
    last = start + match[0].length
  }
  if (out.length === 0) return text
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Welche Begriffe kommen im Text vor (in Reihenfolge)? Für die Planung über mehrere Texte. */
function termsIn(text: string): string[] {
  const ids: string[] = []
  for (const match of text.matchAll(PATTERN)) {
    const entry = BY_ALIAS.get(match[0])
    if (entry && !ids.includes(entry.id)) ids.push(entry.id)
  }
  return ids
}

/**
 * Für eine Folge von Texten (z. B. alle Absätze eines Abschnitts): welcher
 * Text bekommt welche „?“ – jeder Begriff nur beim ersten Vorkommen.
 * Reine Berechnung, damit es auch bei mehrfachem Rendern stabil bleibt.
 */
export function planGlossary(texts: string[]): Set<string>[] {
  const seen = new Set<string>()
  return texts.map((text) => {
    const own = new Set<string>()
    for (const id of termsIn(text)) {
      if (seen.has(id)) continue
      seen.add(id)
      own.add(id)
    }
    return own
  })
}

const SKIP_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'code'])

function glossifyNode(node: ReactNode, seen: GlossarySeen): ReactNode {
  if (typeof node === 'string') return glossifyText(node, seen)
  if (Array.isArray(node)) return node.map((child) => glossifyNode(child, seen))
  if (isValidElement(node) && typeof node.type === 'string' && !SKIP_TAGS.has(node.type)) {
    const element = node as ReactElement<{ children?: ReactNode }>
    if (element.props.children === undefined) return element
    const children = Children.toArray(element.props.children).map((child) => glossifyNode(child, seen))
    return cloneElement(element, undefined, ...children)
  }
  return node
}

/**
 * Ergänzt Fachbegriffe in beliebigem Inhalt (Text und einfache HTML-Elemente
 * wie <strong>, <li>) um „?“-Erklärungen – jeden Begriff einmal.
 */
export function glossifyChildren(children: ReactNode): ReactNode {
  return glossifyNode(children, new Set())
}
