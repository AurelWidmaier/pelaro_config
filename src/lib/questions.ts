import { supabase } from './supabase'

/**
 * Fragen & Antworten. Fragen gehen über die Edge Function `qa` (Spam-Bremse,
 * E-Mails), öffentliche Antworten kommen aus der Datenbankfunktion `public_qa`
 * – ohne Name und E-Mail. Schema: supabase/questions.sql.
 */
export type QuestionKind = 'tutorial' | 'build'
export type QuestionStatus = 'open' | 'answered' | 'closed'

/** Art der Nachricht – Fragen zum Bike, Feedback zur Website oder Ideen für den Konfigurator. */
export type QuestionCategory = 'bike' | 'website' | 'konfigurator'
export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string; short: string }[] = [
  { id: 'bike', label: 'Frage zum Bike', short: 'Bike' },
  { id: 'website', label: 'Feedback zur Website', short: 'Website' },
  { id: 'konfigurator', label: 'Verbesserungsvorschlag Konfigurator', short: 'Konfigurator' },
]

export interface PublicAnswer {
  id: string
  kind: QuestionKind
  context_id: string | null
  context_label: string | null
  question: string
  answer_text: string | null
  answer_video_url: string | null
  answered_at: string | null
}

export interface Question extends Omit<PublicAnswer, 'question'> {
  created_at: string
  updated_at: string
  name: string | null
  email: string | null
  question: string
  allow_public: boolean
  status: QuestionStatus
  category: QuestionCategory
  is_public: boolean
  public_question: string | null
}

export interface AskInput {
  kind: QuestionKind
  category: QuestionCategory
  contextId: string
  contextLabel: string
  name: string
  email: string
  question: string
  allowPublic: boolean
  consent: boolean
  /** Honeypot – bleibt bei Menschen leer. Bewusst kein Name, den Autofill kennt (früher „website“). */
  hpTrap: string
}

async function callQa<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('qa', { body })
  if (error) {
    // Fehlermeldung der Funktion (JSON { error }) bevorzugen
    const context = (error as { context?: Response }).context
    const message = context ? ((await context.json().catch(() => null)) as { error?: string } | null)?.error : undefined
    throw new Error(message ?? 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.')
  }
  return data as T
}

export const askQuestion = (input: AskInput) => callQa<{ ok: true; mailed?: boolean }>({ action: 'ask', ...input })

/** Nur Admins: Antwort per E-Mail an den Fragesteller schicken. */
export const sendAnswerMail = (id: string) => callQa<{ ok: true; mailed: boolean }>({ action: 'answer', id })

export async function fetchPublicAnswers(kind: QuestionKind, contextId?: string): Promise<PublicAnswer[]> {
  const { data, error } = await supabase.rpc('public_qa', { p_kind: kind, p_context: contextId ?? null })
  if (error) throw error
  return (data ?? []) as PublicAnswer[]
}

/** Hochgeladenes Video (Supabase Storage) statt externem Link? */
export const isHostedVideo = (url: string) => /\/storage\/v1\/object\/public\/qa-videos\//.test(url)
