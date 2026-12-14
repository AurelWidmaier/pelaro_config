import { supabase } from './supabase'

/**
 * Besuchsstatistik. Jeder Seitenaufruf wird gezählt. Eine Besucher-ID
 * (localStorage) und eine Sitzungs-ID (sessionStorage) werden nur mit
 * Einwilligung gespeichert – ohne Einwilligung zählt der Aufruf anonym.
 */
export type Consent = 'granted' | 'denied'

const CONSENT_KEY = 'pelaro-consent'
const VISITOR_KEY = 'pelaro-visitor-id'
const SESSION_KEY = 'pelaro-session-id'
/** Gerät des Admins: wird nicht mitgezählt (gesetzt beim Admin-Login, Schalter in der Übersicht). */
const EXCLUDE_KEY = 'pelaro-exclude-from-stats'

function storageGet(storage: 'local' | 'session', key: string): string | null {
  try {
    return (storage === 'local' ? localStorage : sessionStorage).getItem(key)
  } catch {
    return null
  }
}

function storageSet(storage: 'local' | 'session', key: string, value: string) {
  try {
    ;(storage === 'local' ? localStorage : sessionStorage).setItem(key, value)
  } catch {
    // z. B. privater Modus – dann eben ohne ID
  }
}

export function isDeviceExcluded(): boolean {
  return storageGet('local', EXCLUDE_KEY) === '1'
}

export function setDeviceExcluded(excluded: boolean) {
  if (excluded) storageSet('local', EXCLUDE_KEY, '1')
  else {
    try {
      localStorage.removeItem(EXCLUDE_KEY)
    } catch {
      // ignorieren
    }
  }
}

export function getConsent(): Consent | null {
  const value = storageGet('local', CONSENT_KEY)
  return value === 'granted' || value === 'denied' ? value : null
}

export function setConsent(value: Consent) {
  storageSet('local', CONSENT_KEY, value)
  if (value === 'denied') {
    try {
      localStorage.removeItem(VISITOR_KEY)
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // ignorieren
    }
  }
}

/** Öffnet den Einwilligungs-Banner erneut (Link „Cookie-Einstellungen“ im Footer). */
export const CONSENT_OPEN_EVENT = 'pelaro:consent-open'
export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}

/** Nur die Domain der verweisenden Seite – Pfad und Parameter können persönliche Daten enthalten. */
function referrerHost(): string | null {
  try {
    const host = document.referrer ? new URL(document.referrer).hostname.slice(0, 500) : ''
    // Sprung innerhalb der eigenen Seite (z. B. neuer Tab) ist keine Herkunft
    return host && host !== window.location.hostname ? host : null
  } catch {
    return null
  }
}

/** Lokale Entwicklung und Vorschau-Builds zählen nicht mit (schreiben sonst in die Live-Statistik). */
function isTestHost(): boolean {
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.netlify.app')
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const

/**
 * Kampagnen-Kennzeichnung aus dem Link (z. B. ?utm_source=instagram), nur Kleinbuchstaben,
 * Ziffern und . _ -. Danach aus der Adresszeile entfernt, damit sie beim Teilen nicht mitwandert.
 */
function readCampaign(): Record<(typeof UTM_KEYS)[number], string | null> {
  const params = new URLSearchParams(window.location.search)
  const clean = (v: string | null) => {
    const value = v?.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100)
    return value || null
  }
  const result = { utm_source: clean(params.get('utm_source')), utm_medium: clean(params.get('utm_medium')), utm_campaign: clean(params.get('utm_campaign')) }
  if (UTM_KEYS.some((k) => params.has(k))) {
    UTM_KEYS.forEach((k) => params.delete(k))
    const query = params.toString()
    try {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`)
    } catch {
      // ignorieren
    }
  }
  return result
}

function persistentId(storage: 'local' | 'session', key: string): string {
  let id = storageGet(storage, key)
  if (!id) {
    id = crypto.randomUUID()
    storageSet(storage, key, id)
  }
  return id
}

let isFirstView = true

/**
 * Herkunft dieses Besuchs (Domain bzw. Kampagne), damit Händler-Klicks einem Kanal zugeordnet
 * werden können. Nur im Arbeitsspeicher – auf dem Gerät wird nichts abgelegt.
 */
let visitOrigin: { ref: string | null; utm: string | null; campaign: string | null } | null = null

export function trackPageView(path: string) {
  if (path.startsWith('/admin') || isDeviceExcluded() || isTestHost()) return
  const consented = getConsent() === 'granted'
  const entry = isFirstView
  isFirstView = false
  const campaign = entry ? readCampaign() : { utm_source: null, utm_medium: null, utm_campaign: null }
  const referrer = entry ? referrerHost() : null
  if (entry) visitOrigin = { ref: referrer, utm: campaign.utm_source, campaign: campaign.utm_campaign }
  void supabase
    .from('page_views')
    .insert({
      path: path.slice(0, 300),
      referrer,
      is_entry: entry,
      ...campaign,
      visitor_id: consented ? persistentId('local', VISITOR_KEY) : null,
      session_id: consented ? persistentId('session', SESSION_KEY) : null,
    })
    .then(({ error }) => {
      if (error) console.warn('Seitenaufruf konnte nicht gezählt werden.', error.message)
    })
}

/**
 * Nutzungsereignisse (Tabelle `events`): Händler-Klicks, Konfigurator-Schritte,
 * abgeschlossene Konfigurationen, PDF-Downloads, Video-Starts. Gespeichert werden nur
 * Produkt-IDs/-Namen und der Bike-Typ – nie Budget, Körpermaße, IP-Adresse oder
 * Besucher-ID. Die Sitzungs-ID kommt wie bei den Seitenaufrufen nur mit Einwilligung dazu.
 */
export type EventName =
  | 'config_step'
  | 'config_complete'
  | 'outbound_click'
  | 'pdf_export'
  | 'tools_pdf_export'
  | 'video_play'

export interface EventData {
  itemId?: string
  itemName?: string
  /** Wo es passiert ist, z. B. 'result', 'shop', 'tutorial', 'tools' */
  source?: string
  bikeType?: string | null
  detail?: Record<string, string | number | null | undefined>
}

const clip = (value: string | null | undefined, max: number) => (value ? value.slice(0, max) : null)

export function trackEvent(name: EventName, data: EventData = {}) {
  if (typeof window !== 'undefined' && (window.location.pathname.startsWith('/admin') || isDeviceExcluded() || isTestHost())) return
  const consented = getConsent() === 'granted'
  void supabase
    .from('events')
    .insert({
      name,
      item_id: clip(data.itemId, 120),
      item_name: clip(data.itemName, 200),
      source: clip(data.source, 40),
      bike_type: clip(data.bikeType, 30),
      detail: data.detail ?? null,
      session_id: consented ? persistentId('session', SESSION_KEY) : null,
    })
    .then(({ error }) => {
      if (error) console.warn('Ereignis konnte nicht gezählt werden.', error.message)
    })
}

/** Händler hinter einem Link – für die Auswertung AliExpress vs. Lameda im Admin. */
export type Merchant = 'aliexpress' | 'lameda' | 'velobuild' | 'bike24' | 'bike-components' | 'andere'

export function merchantOf(url: string | undefined): Merchant {
  let host = ''
  try {
    host = url ? new URL(url).hostname.toLowerCase() : ''
  } catch {
    return 'andere'
  }
  if (host.includes('aliexpress')) return 'aliexpress'
  if (host.includes('lameda')) return 'lameda'
  if (host.includes('velobuild')) return 'velobuild'
  if (host.includes('bike24')) return 'bike24'
  // Affiliate-Links laufen über awin1.com, der Händler steht im Ziel
  if (host.includes('bike-components') || (host.includes('awin1') && url?.includes('bike-components'))) return 'bike-components'
  return 'andere'
}

/** Klick auf einen Händler-Link. Gespeichert werden Händler und Herkunft des Besuchs, nicht die ganze Adresse. */
export function trackOutbound(itemId: string | undefined, itemName: string | undefined, source: string, url?: string) {
  trackEvent('outbound_click', { itemId: itemId ?? itemName, itemName, source, detail: { merchant: merchantOf(url), ...visitOrigin } })
}
