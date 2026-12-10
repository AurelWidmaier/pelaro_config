import { supabase } from './supabase'

/** Einmal-Popup: Entscheidung pro Gerät merken (reine Anzeige-Einstellung, siehe Datenschutz). */
export const NEWSLETTER_POPUP_KEY = 'pelaro-newsletter-popup'

export type NewsletterSource = 'popup' | 'seite'

export interface NewsletterSubscriber {
  id: string
  email: string
  status: 'pending' | 'confirmed'
  source: string
  consent_text: string
  created_at: string
  confirm_sent_at: string | null
  confirmed_at: string | null
}

async function callNewsletter<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('newsletter', { body })
  if (error) {
    const context = (error as { context?: Response }).context
    const message = context ? ((await context.json().catch(() => null)) as { error?: string } | null)?.error : undefined
    throw new Error(message ?? 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.')
  }
  return data as T
}

export const subscribeNewsletter = (email: string, consent: boolean, source: NewsletterSource, hpTrap: string) =>
  callNewsletter<{ ok: true }>({ action: 'subscribe', email, consent, source, hpTrap })

export const confirmNewsletter = (token: string) => callNewsletter<{ ok: true }>({ action: 'confirm', token })

export const unsubscribeNewsletter = (input: { token: string } | { email: string }) =>
  callNewsletter<{ ok: true }>({ action: 'unsubscribe', ...input })

export function rememberPopup(value: 'dismissed' | 'subscribed') {
  try {
    localStorage.setItem(NEWSLETTER_POPUP_KEY, value)
  } catch {
    // z. B. privater Modus
  }
}
