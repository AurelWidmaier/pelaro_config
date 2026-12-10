import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { isHostedVideo, sendAnswerMail, type Question, type QuestionStatus, QUESTION_CATEGORIES, type QuestionCategory } from '../lib/questions'
import styles from './Admin.module.css'

type Filter = 'open' | 'answered' | 'closed' | 'all'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'open', label: 'Offen' },
  { id: 'answered', label: 'Beantwortet' },
  { id: 'closed', label: 'Erledigt' },
  { id: 'all', label: 'Alle' },
]

const STATUS_LABEL: Record<QuestionStatus, string> = { open: 'Offen', answered: 'Beantwortet', closed: 'Erledigt' }

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })

/** Offene Fragen zählen – für die Navigation. */
function useOpenQuestionCount(): number {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let active = true
    const load = () =>
      supabase
        .from('questions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'open')
        .then(({ count: c }) => active && setCount(c ?? 0))
    load()
    window.addEventListener('pelaro:questions-changed', load)
    return () => {
      active = false
      window.removeEventListener('pelaro:questions-changed', load)
    }
  }, [])
  return count
}

/** „Fragen“ in der Navigation, mit Anzahl offener Fragen. */
export function QuestionsNavLabel() {
  const count = useOpenQuestionCount()
  return (
    <>
      Fragen
      {count > 0 && <span className={styles.navCount}>{count}</span>}
    </>
  )
}

/** Fragen aus Tutorial und Konfigurator: offen zuerst (älteste oben), dann bearbeitete. */
export function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [filter, setFilter] = useState<Filter>('open')
  const [category, setCategory] = useState<QuestionCategory | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const { data, error: loadError } = await supabase.from('questions').select('*').order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    setQuestions((data ?? []) as Question[])
    window.dispatchEvent(new Event('pelaro:questions-changed'))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (!questions) return <p className={styles.muted}>Lädt …</p>

  const counts = {
    open: questions.filter((q) => q.status === 'open').length,
    answered: questions.filter((q) => q.status === 'answered').length,
    closed: questions.filter((q) => q.status === 'closed').length,
    all: questions.length,
  }
  const visible = questions
    // Die gerade geöffnete Frage bleibt sichtbar, auch wenn sie den Status wechselt
    .filter((q) => filter === 'all' || q.status === filter || q.id === selectedId)
    .filter((q) => category === 'all' || (q.category ?? 'bike') === category || q.id === selectedId)
    .sort((a, b) =>
      a.status === 'open' && b.status !== 'open'
        ? -1
        : b.status === 'open' && a.status !== 'open'
          ? 1
          : a.status === 'open'
            ? a.created_at.localeCompare(b.created_at)
            : b.created_at.localeCompare(a.created_at),
    )

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Fragen</h1>
          <p className={styles.muted}>Fragen aus Tutorial und Konfigurator. Antwort als Text und/oder Video, privat oder öffentlich.</p>
          <div className={styles.segmented} role="group" aria-label="Kategorie" style={{ marginTop: 10 }}>
            {[{ id: 'all' as const, short: 'Alle Arten' }, ...QUESTION_CATEGORIES].map((c) => (
              <button
                key={c.id}
                type="button"
                className={`${styles.segment} ${category === c.id ? styles.segmentActive : ''}`}
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
              >
                {c.short} ({c.id === 'all' ? questions.length : questions.filter((q) => (q.category ?? 'bike') === c.id).length})
              </button>
            ))}
          </div>
        </div>
        <div className={styles.segmented} role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`${styles.segment} ${filter === f.id ? styles.segmentActive : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label} ({counts[f.id]})
            </button>
          ))}
        </div>
      </div>
      {error && <p className={styles.error}>{error}</p>}

      {visible.length === 0 ? (
        <div className={styles.card}>
          <p className={styles.muted}>{filter === 'open' ? 'Keine offenen Fragen 🎉' : 'Keine Fragen in dieser Ansicht.'}</p>
        </div>
      ) : (
        <div className={styles.qaList}>
          {visible.map((q) => (
            <article key={q.id} className={`${styles.card} ${styles.qaItem}`}>
              <button
                type="button"
                className={styles.qaSummary}
                onClick={() => setSelectedId(selectedId === q.id ? null : q.id)}
                aria-expanded={selectedId === q.id}
              >
                <span className={styles.qaMeta}>
                  <span className={`${styles.badge} ${q.status === 'open' ? styles.badgeOpen : q.status === 'closed' ? styles.badgeMuted : ''}`}>
                    {STATUS_LABEL[q.status]}
                  </span>
                  <span className={styles.badge}>
                    {QUESTION_CATEGORIES.find((c) => c.id === (q.category ?? 'bike'))?.label}
                  </span>
                  <span>{q.kind === 'build' ? 'Build' : 'Tutorial'}</span>
                  <span>·</span>
                  <span>{q.context_label ?? q.context_id}</span>
                  {q.is_public && <span className={styles.badge}>öffentlich</span>}
                  <span className={styles.qaDate}>{dateTime(q.created_at)}</span>
                </span>
                <span className={styles.qaQuestion}>{q.question}</span>
                <span className={styles.muted}>{q.name ?? 'ohne Namen'}</span>
              </button>
              {selectedId === q.id && <AnswerForm question={q} onSaved={load} />}
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function AnswerForm({ question, onSaved }: { question: Question; onSaved: () => Promise<void> }) {
  const [answer, setAnswer] = useState(question.answer_text ?? '')
  const [videoUrl, setVideoUrl] = useState(question.answer_video_url ?? '')
  const [publicQuestion, setPublicQuestion] = useState(question.public_question ?? question.question)
  const [isPublic, setIsPublic] = useState(question.is_public)
  const [notify, setNotify] = useState(Boolean(question.email) && question.status === 'open')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const update = async (patch: Partial<Question>) => {
    const { error: updateError } = await supabase.from('questions').update(patch).eq('id', question.id)
    if (updateError) throw new Error(updateError.message)
  }

  const run = async (label: string, action: () => Promise<string | void>) => {
    setBusy(label)
    setError(null)
    setMessage(null)
    try {
      const done = await action()
      if (done) setMessage(done)
      await onSaved()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const uploadVideo = (file: File) =>
    run('upload', async () => {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? 'mp4'
      const path = `${question.id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('qa-videos').upload(path, file, { contentType: file.type })
      if (uploadError) throw new Error(uploadError.message)
      setVideoUrl(supabase.storage.from('qa-videos').getPublicUrl(path).data.publicUrl)
      return 'Video hochgeladen – jetzt noch speichern.'
    })

  const save = () =>
    run('save', async () => {
      if (!answer.trim() && !videoUrl.trim()) throw new Error('Bitte eine Antwort schreiben oder ein Video angeben.')
      await update({
        answer_text: answer.trim() || null,
        answer_video_url: videoUrl.trim() || null,
        public_question: question.allow_public && publicQuestion.trim() !== question.question ? publicQuestion.trim() : null,
        is_public: question.allow_public && isPublic,
        status: 'answered',
        answered_at: question.answered_at ?? new Date().toISOString(),
      })
      if (!notify) return 'Antwort gespeichert.'
      const result = await sendAnswerMail(question.id)
      setNotify(false)
      return result.mailed
        ? 'Antwort gespeichert und per E-Mail verschickt.'
        : 'Antwort gespeichert – E-Mail-Versand ist noch nicht eingerichtet (Resend-Key fehlt).'
    })

  const setStatus = (status: QuestionStatus) =>
    run(status, async () => {
      await update({ status, ...(status !== 'answered' ? { is_public: false } : {}) })
    })

  const remove = () =>
    run('delete', async () => {
      const { error: deleteError } = await supabase.from('questions').delete().eq('id', question.id)
      if (deleteError) throw new Error(deleteError.message)
    })

  return (
    <div className={styles.qaDetail}>
      <div className={styles.qaFull}>
        <p className={styles.qaQuestionFull}>{question.question}</p>
        <p className={styles.muted}>
          {question.name ?? 'Ohne Namen'} ·{' '}
          {question.email ? <a href={`mailto:${question.email}`}>{question.email}</a> : 'E-Mail bereits gelöscht'} ·{' '}
          {question.allow_public ? 'darf veröffentlicht werden' : 'nur privat'}
        </p>
      </div>

      <label className={styles.field}>
        Antwort (Text)
        <textarea className={styles.textarea} rows={7} value={answer} onChange={(e) => setAnswer(e.target.value)} />
      </label>

      <div className={styles.formGrid}>
        <label className={styles.field}>
          Video-Link (YouTube o. Ä.) oder hochgeladenes Video
          <input className={styles.input} value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://…" />
        </label>
        <label className={styles.field}>
          Video hochladen (MP4/WebM/MOV, max. 50 MB)
          <input
            className={styles.input}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            disabled={busy !== null}
            onChange={(e) => e.target.files?.[0] && uploadVideo(e.target.files[0])}
          />
        </label>
      </div>
      {videoUrl && isHostedVideo(videoUrl) && <video className={styles.qaVideo} src={videoUrl} controls preload="metadata" />}

      {question.allow_public && (
        <>
          <div className={styles.checkRow}>
            <label>
              <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} /> Öffentlich als Q&amp;A zeigen
              ({question.kind === 'build' ? 'Konfigurator-Ergebnis dieses Rahmens' : 'Tutorial-Seite'})
            </label>
          </div>
          {isPublic && (
            <label className={styles.field}>
              Frage, wie sie öffentlich erscheint (ohne persönliche Angaben)
              <textarea className={styles.textarea} rows={3} value={publicQuestion} onChange={(e) => setPublicQuestion(e.target.value)} />
            </label>
          )}
        </>
      )}

      {question.email && (
        <div className={styles.checkRow}>
          <label>
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Antwort per E-Mail an den
            Fragesteller schicken
          </label>
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}
      {message && <p className={styles.success}>{message}</p>}

      <div className={styles.actionsRow}>
        <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={save}>
          {busy === 'save' ? 'Speichert …' : notify ? 'Antwort speichern & senden' : 'Antwort speichern'}
        </button>
        {question.status !== 'closed' ? (
          <button type="button" className={styles.smallButton} disabled={busy !== null} onClick={() => setStatus('closed')}>
            Als erledigt markieren
          </button>
        ) : (
          <button type="button" className={styles.smallButton} disabled={busy !== null} onClick={() => setStatus('open')}>
            Wieder öffnen
          </button>
        )}
        <button
          type="button"
          className={`${styles.smallButton} ${styles.dangerButton}`}
          disabled={busy !== null}
          onClick={() => window.confirm('Frage endgültig löschen?') && remove()}
        >
          Löschen
        </button>
      </div>
    </div>
  )
}
