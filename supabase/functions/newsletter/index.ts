// Edge Function „newsletter“: Anmeldung mit Double-Opt-in.
//
//  action "subscribe"   – E-Mail + Einwilligung prüfen, als „pending“ speichern, Bestätigungsmail schicken
//  action "confirm"     – Link aus der Bestätigungsmail: Anmeldung bestätigen
//  action "unsubscribe" – Abmeldelink (token) oder E-Mail-Adresse: Eintrag löschen
//
// Nutzt dieselben Secrets wie `qa`: RESEND_API_KEY, MAIL_FROM, SITE_URL
// (optional NEWSLETTER_FROM, sonst MAIL_FROM; optional ADMIN_EMAIL als Antwortadresse).
import { createClient } from 'jsr:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const SITE_URL = (Deno.env.get('SITE_URL') ?? 'https://pelaro.one').replace(/\/$/, '')
const REPLY_TO = Deno.env.get('ADMIN_EMAIL') ?? ''

/** Wortlaut der Einwilligung – muss zum Text im Formular passen (wird als Nachweis gespeichert). */
const CONSENT_TEXT =
  'Ich möchte den Pelaro-Newsletter mit neuen Rahmen, Komponenten und Funktionen per E-Mail erhalten. ' +
  'Die Einwilligung kann ich jederzeit über den Abmeldelink in jeder E-Mail widerrufen. ' +
  'Hinweise zum Datenschutz: https://pelaro.one/datenschutz#newsletter'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const isUuid = (v: unknown): v is string =>
  typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)

async function sendMail(to: string, subject: string, html: string, text: string) {
  const key = Deno.env.get('RESEND_API_KEY')
  const from = Deno.env.get('NEWSLETTER_FROM') ?? Deno.env.get('MAIL_FROM')
  if (!key || !from) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, text, ...(REPLY_TO ? { reply_to: REPLY_TO } : {}) }),
  })
  if (!res.ok) console.error('Resend', res.status, await res.text())
  return res.ok
}

const layout = (body: string) =>
  `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1d2b33;max-width:560px">${body}<p style="color:#6b7a82;font-size:12px;margin-top:28px">Pelaro – Bike-Konfigurator · ${SITE_URL.replace(/^https?:\/\//, '')}</p></div>`

const button = (href: string, label: string) =>
  `<p style="margin:22px 0"><a href="${href}" style="background:#e64833;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:10px;display:inline-block">${label}</a></p>`

async function sendConfirmMail(email: string, token: string) {
  const confirmUrl = `${SITE_URL}/newsletter?bestaetigen=${token}`
  const unsubUrl = `${SITE_URL}/newsletter?abmelden=${token}`
  return sendMail(
    email,
    'Bitte bestätige deine Newsletter-Anmeldung',
    layout(
      `<p>Hallo,</p><p>danke für dein Interesse am Pelaro-Newsletter! Bitte bestätige mit einem Klick, dass du ihn erhalten möchtest:</p>` +
        button(confirmUrl, 'Anmeldung bestätigen') +
        `<p style="font-size:13px;color:#5b6a72">Du hast dich nicht angemeldet? Dann ignoriere diese E-Mail einfach – ohne Bestätigung bekommst du nichts, und deine Adresse wird nach 30 Tagen gelöscht.</p>` +
        `<p style="font-size:13px;color:#5b6a72">Abmelden kannst du dich jederzeit: <a href="${unsubUrl}">Newsletter abbestellen</a></p>`,
    ),
    `Danke für dein Interesse am Pelaro-Newsletter!\n\nBitte bestätige deine Anmeldung:\n${confirmUrl}\n\nDu hast dich nicht angemeldet? Dann ignoriere diese E-Mail einfach.\n\nAbmelden: ${unsubUrl}`,
  )
}

async function subscribe(body: Record<string, unknown>) {
  // Honeypot – bleibt bei Menschen leer
  if (typeof body.hpTrap === 'string' && body.hpTrap.trim()) return json({ ok: true })
  const email = (typeof body.email === 'string' ? body.email : '').trim().toLowerCase().slice(0, 200)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Bitte gib eine gültige E-Mail-Adresse an.' }, 400)
  if (body.consent !== true) return json({ error: 'Bitte bestätige die Einwilligung.' }, 400)
  const source = typeof body.source === 'string' ? body.source.slice(0, 40) : 'popup'

  // Spam-Bremse: höchstens 30 Anmeldungen pro Stunde insgesamt
  const hourAgo = new Date(Date.now() - 36e5).toISOString()
  const { count } = await admin
    .from('newsletter_subscribers')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', hourAgo)
  if ((count ?? 0) >= 30) return json({ error: 'Gerade melden sich sehr viele an. Bitte versuch es später noch einmal.' }, 429)

  const { data: existing } = await admin
    .from('newsletter_subscribers')
    .select('status, token, confirm_sent_at')
    .eq('email', email)
    .maybeSingle()

  // Schon bestätigt: nichts verraten, einfach „ok“
  if (existing?.status === 'confirmed') return json({ ok: true })

  if (existing) {
    // Bestätigungsmail höchstens alle 10 Minuten erneut schicken
    const last = existing.confirm_sent_at ? new Date(existing.confirm_sent_at).getTime() : 0
    if (Date.now() - last > 10 * 60e3) {
      await sendConfirmMail(email, existing.token)
      await admin.from('newsletter_subscribers').update({ confirm_sent_at: new Date().toISOString() }).eq('email', email)
    }
    return json({ ok: true })
  }

  const { data, error } = await admin
    .from('newsletter_subscribers')
    .insert({ email, source, consent_text: CONSENT_TEXT })
    .select('token')
    .single()
  if (error || !data) {
    console.error(error)
    return json({ error: 'Die Anmeldung konnte nicht gespeichert werden.' }, 500)
  }
  const mailed = await sendConfirmMail(email, data.token)
  if (mailed) {
    await admin.from('newsletter_subscribers').update({ confirm_sent_at: new Date().toISOString() }).eq('email', email)
  }
  return json({ ok: true, mailed })
}

async function confirm(body: Record<string, unknown>) {
  if (!isUuid(body.token)) return json({ error: 'Der Link ist ungültig.' }, 400)
  const { data } = await admin
    .from('newsletter_subscribers')
    .select('id, status')
    .eq('token', body.token)
    .maybeSingle()
  if (!data) return json({ error: 'Der Link ist abgelaufen oder ungültig. Melde dich einfach neu an.' }, 404)
  if (data.status !== 'confirmed') {
    await admin
      .from('newsletter_subscribers')
      .update({ status: 'confirmed', confirmed_at: new Date().toISOString() })
      .eq('id', data.id)
  }
  return json({ ok: true })
}

async function unsubscribe(body: Record<string, unknown>) {
  if (isUuid(body.token)) {
    await admin.from('newsletter_subscribers').delete().eq('token', body.token)
    return json({ ok: true })
  }
  const email = (typeof body.email === 'string' ? body.email : '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Bitte gib eine gültige E-Mail-Adresse an.' }, 400)
  await admin.from('newsletter_subscribers').delete().eq('email', email)
  // Immer „ok“ – verrät nicht, ob die Adresse eingetragen war
  return json({ ok: true })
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
    if (body.action === 'subscribe') return await subscribe(body)
    if (body.action === 'confirm') return await confirm(body)
    if (body.action === 'unsubscribe') return await unsubscribe(body)
    return json({ error: 'Unbekannte Aktion.' }, 400)
  } catch (err) {
    console.error(err)
    return json({ error: 'Interner Fehler.' }, 500)
  }
})
