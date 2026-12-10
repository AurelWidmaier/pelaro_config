// Edge Function „qa“: Fragen & Antworten.
//
//  action "ask"     – Besucher stellt eine Frage oder schickt Feedback (prüfen, Spam-Bremse, speichern,
//                     E-Mail an den Admin und Eingangsbestätigung an den Absender)
//  action "answer"  – nur Admins: Antwort per E-Mail an den Fragesteller schicken
//
// E-Mails laufen über Resend (https://resend.com). Secrets im Supabase-Dashboard
// (Edge Functions → Secrets):
//   RESEND_API_KEY  API-Key von Resend (ohne Key werden keine E-Mails verschickt)
//   MAIL_FROM       Absender, z. B. "Pelaro <fragen@deine-domain.de>" (Domain bei Resend bestätigt)
//   ADMIN_EMAIL     Empfänger neuer Fragen
//   SITE_URL        z. B. "https://pelaro.de" – für Links in den E-Mails
import { createClient } from 'jsr:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const SITE_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '')
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL') ?? ''

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
}

function esc(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const paragraphs = (text: string) =>
  esc(text)
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('')

function contextPath(kind: string, contextId: string | null) {
  if (kind === 'tutorial' && contextId && contextId !== 'allgemein') return `/tutorial/${contextId}`
  if (kind === 'tutorial') return '/tutorial'
  return '/konfigurator'
}

async function sendMail(to: string, subject: string, html: string, text: string, replyTo?: string) {
  const key = Deno.env.get('RESEND_API_KEY')
  const from = Deno.env.get('MAIL_FROM')
  if (!key || !from || !to) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  })
  if (!res.ok) console.error('Resend', res.status, await res.text())
  return res.ok
}

const layout = (body: string) =>
  `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1d2b33;max-width:560px">${body}<p style="color:#6b7a82;font-size:12px;margin-top:28px">Pelaro – Rennrad &amp; Gravelbike selbst aufbauen</p></div>`

async function ask(body: Record<string, unknown>) {
  // Honeypot: Bots füllen das versteckte Feld aus. Nur das neue Feld prüfen – das alte „website“ füllte Browser-Autofill bei echten Menschen aus.
  if (typeof body.hpTrap === 'string' && body.hpTrap.trim()) {
    console.log('honeypot hit')
    return json({ ok: true })
  }

  const kind = body.kind === 'build' ? 'build' : 'tutorial'
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const question = str(body.question, 3000)
  const email = str(body.email, 200).toLowerCase()
  const name = str(body.name, 80) || null
  const contextId = str(body.contextId, 120) || null
  const contextLabel = str(body.contextLabel, 300) || null
  const allowPublic = body.allowPublic === true
  const category = ['bike', 'website', 'konfigurator'].includes(body.category as string) ? (body.category as string) : 'bike'
  const CATEGORY_LABELS: Record<string, string> = { bike: 'Frage zum Bike', website: 'Feedback zur Website', konfigurator: 'Vorschlag Konfigurator' }
  const categoryLabel = CATEGORY_LABELS[category]

  if (question.length < 10) return json({ error: 'Bitte beschreib deine Frage etwas genauer (mind. 10 Zeichen).' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Bitte gib eine gültige E-Mail-Adresse an.' }, 400)
  if (body.consent !== true) return json({ error: 'Bitte stimme der Verarbeitung deiner Angaben zu.' }, 400)

  // Spam-Bremse: höchstens 5 Fragen pro Adresse und Tag, 40 insgesamt pro Stunde
  const dayAgo = new Date(Date.now() - 864e5).toISOString()
  const hourAgo = new Date(Date.now() - 36e5).toISOString()
  const [{ count: perMail }, { count: perHour }] = await Promise.all([
    admin.from('questions').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', dayAgo),
    admin.from('questions').select('id', { count: 'exact', head: true }).gte('created_at', hourAgo),
  ])
  if ((perMail ?? 0) >= 5 || (perHour ?? 0) >= 40) {
    return json({ error: 'Gerade kommen sehr viele Fragen an. Bitte versuch es später noch einmal.' }, 429)
  }

  const { data, error } = await admin
    .from('questions')
    .insert({ kind, category, context_id: contextId, context_label: contextLabel, name, email, question, allow_public: allowPublic })
    .select('id')
    .single()
  if (error) {
    console.error(error)
    return json({ error: 'Die Frage konnte nicht gespeichert werden.' }, 500)
  }

  const topic = contextLabel ?? (kind === 'build' ? 'Build' : 'Tutorial')
  const adminLink = SITE_URL ? `${SITE_URL}/admin/fragen` : '/admin/fragen'
  const mailedAdmin = await sendMail(
    ADMIN_EMAIL,
    `${categoryLabel}: ${topic}`,
    layout(
      `<p><strong>${esc(name ?? 'Jemand')}</strong> (${esc(email)}) – <strong>${esc(categoryLabel)}</strong> zu <strong>${esc(topic)}</strong>:</p>` +
        `<blockquote style="margin:0;padding:8px 14px;border-left:3px solid #e2533b;background:#f6f1e7">${paragraphs(question)}</blockquote>` +
        `<p>${allowPublic ? 'Darf anonym veröffentlicht werden.' : 'Nur private Antwort gewünscht.'}</p>` +
        `<p><a href="${adminLink}">Im Admin-Bereich beantworten →</a></p>`,
    ),
    `${name ?? 'Jemand'} (${email}) fragt zu ${topic}:\n\n${question}\n\n${adminLink}`,
    email,
  )
  if (category !== 'bike') {
    // Feedback und Vorschläge: kurze Bestätigung statt „ich antworte bald“
    const mailedFeedback = await sendMail(
      email,
      'Danke für dein Feedback',
      layout(
        `<p>Hallo${name ? ' ' + esc(name) : ''},</p><p>danke für dein Feedback! Ich lese jede Nachricht und melde mich, falls ich Rückfragen habe.</p>` +
          `<blockquote style="margin:0;padding:8px 14px;border-left:3px solid #e2533b;background:#f6f1e7">${paragraphs(question)}</blockquote>`,
      ),
      `Danke für dein Feedback! Ich lese jede Nachricht und melde mich, falls ich Rückfragen habe.

${question}`,
      ADMIN_EMAIL || undefined,
    )
    return json({ ok: true, id: data.id, mailed: mailedAdmin || mailedFeedback })
  }
  const mailedAsker = await sendMail(
    email,
    'Deine Frage ist angekommen',
    layout(
      `<p>Hallo${name ? ' ' + esc(name) : ''},</p><p>danke für deine Frage zu <strong>${esc(topic)}</strong>. Ich melde mich per E-Mail, sobald ich geantwortet habe – als Text oder kurzes Video.</p>` +
        `<blockquote style="margin:0;padding:8px 14px;border-left:3px solid #e2533b;background:#f6f1e7">${paragraphs(question)}</blockquote>`,
    ),
    `Danke für deine Frage zu ${topic}. Du bekommst eine E-Mail, sobald sie beantwortet ist.\n\n${question}`,
    ADMIN_EMAIL || undefined,
  )
  return json({ ok: true, id: data.id, mailed: mailedAdmin || mailedAsker })
}

async function answer(req: Request, body: Record<string, unknown>) {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: userData } = await admin.auth.getUser(token)
  const userEmail = userData.user?.email?.toLowerCase()
  if (!userEmail) return json({ error: 'Nicht angemeldet.' }, 401)
  const { data: isAdmin } = await admin.from('admin_users').select('email').eq('email', userEmail).maybeSingle()
  if (!isAdmin) return json({ error: 'Kein Zugriff.' }, 403)

  const id = typeof body.id === 'string' ? body.id : ''
  const { data: q, error } = await admin.from('questions').select('*').eq('id', id).maybeSingle()
  if (error || !q) return json({ error: 'Frage nicht gefunden.' }, 404)
  if (!q.email) return json({ error: 'Zu dieser Frage ist keine E-Mail-Adresse mehr gespeichert.' }, 400)
  if (!q.answer_text && !q.answer_video_url) return json({ error: 'Es gibt noch keine Antwort.' }, 400)

  const topic = q.context_label ?? (q.kind === 'build' ? 'deinem Build' : 'dem Tutorial')
  const pageLink = SITE_URL ? `${SITE_URL}${contextPath(q.kind, q.context_id)}` : ''
  const html = layout(
    `<p>Hallo${q.name ? ' ' + esc(q.name) : ''},</p><p>hier ist die Antwort auf deine Frage zu <strong>${esc(topic)}</strong>:</p>` +
      `<blockquote style="margin:0 0 14px;padding:8px 14px;border-left:3px solid #c9c1b0;color:#5b6a72">${paragraphs(q.question)}</blockquote>` +
      (q.answer_text ? paragraphs(q.answer_text) : '') +
      (q.answer_video_url ? `<p><a href="${esc(q.answer_video_url)}">▶ Video-Antwort ansehen</a></p>` : '') +
      (q.is_public && pageLink ? `<p>Die Antwort steht (ohne deinen Namen) auch auf <a href="${pageLink}">der Seite</a>, damit andere davon profitieren.</p>` : '') +
      `<p>Noch etwas unklar? Antworte einfach auf diese E-Mail.</p>`,
  )
  const text =
    `Antwort auf deine Frage zu ${topic}:\n\n${q.answer_text ?? ''}` +
    (q.answer_video_url ? `\n\nVideo: ${q.answer_video_url}` : '') +
    (q.is_public && pageLink ? `\n\nAuch online: ${pageLink}` : '')
  const mailed = await sendMail(q.email, `Antwort auf deine Frage zu ${topic}`, html, text, ADMIN_EMAIL || undefined)
  return json({ ok: true, mailed })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Nur POST.' }, 405)
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Ungültige Anfrage.' }, 400)
  }
  try {
    if (body.action === 'ask') return await ask(body)
    if (body.action === 'answer') return await answer(req, body)
    return json({ error: 'Unbekannte Aktion.' }, 400)
  } catch (err) {
    console.error(err)
    return json({ error: 'Interner Fehler.' }, 500)
  }
})
