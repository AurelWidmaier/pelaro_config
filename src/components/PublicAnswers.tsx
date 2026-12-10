import { useEffect, useState } from 'react'
import { fetchPublicAnswers, isHostedVideo, type PublicAnswer, type QuestionKind } from '../lib/questions'
import styles from './PublicAnswers.module.css'

interface PublicAnswersProps {
  kind: QuestionKind
  /** Nur Fragen zu diesem Thema/Rahmen; ohne: alle dieser Art */
  contextId?: string
  title?: string
  /** Bezug je Frage anzeigen (sinnvoll, wenn mehrere Themen gemischt sind) */
  showContext?: boolean
}

/** Veröffentlichte Fragen mit Antwort (Text und/oder Video). Ohne Einträge unsichtbar. */
export function PublicAnswers({ kind, contextId, title = 'Fragen & Antworten', showContext = false }: PublicAnswersProps) {
  const [state, setState] = useState<{ key: string; items: PublicAnswer[] }>({ key: '', items: [] })
  const key = `${kind}|${contextId ?? ''}`

  useEffect(() => {
    let active = true
    fetchPublicAnswers(kind, contextId)
      .then((items) => active && setState({ key, items }))
      .catch(() => active && setState({ key, items: [] }))
    return () => {
      active = false
    }
  }, [kind, contextId, key])

  const items = state.key === key ? state.items : []
  if (items.length === 0) return null

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.list}>
        {items.map((item) => (
          <details key={item.id} className={styles.item}>
            <summary className={styles.question}>
              {showContext && item.context_label && <span className={styles.context}>{item.context_label}</span>}
              <span>{item.question}</span>
            </summary>
            <div className={styles.answer}>
              {item.answer_text?.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {item.answer_video_url &&
                (isHostedVideo(item.answer_video_url) ? (
                  <video className={styles.video} src={item.answer_video_url} controls preload="metadata" playsInline />
                ) : (
                  <a className={styles.videoLink} href={item.answer_video_url} target="_blank" rel="noopener noreferrer">
                    ▶ Video-Antwort ansehen
                  </a>
                ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
