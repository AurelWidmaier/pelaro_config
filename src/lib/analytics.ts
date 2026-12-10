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
    return document.referrer ? new URL(document.referrer).hostname.slice(0, 500) || null : null
  } catch {
    return null
  }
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

export function trackPageView(path: string) {
  if (path.startsWith('/admin') || isDeviceExcluded()) return
  const consented = getConsent() === 'granted'
  const entry = isFirstView
  isFirstView = false
  void supabase
    .from('page_views')
    .insert({
      path: path.slice(0, 300),
      referrer: entry ? referrerHost() : null,
      is_entry: entry,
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
  if (typeof window !== 'undefined' && (window.location.pathname.startsWith('/admin') || isDeviceExcluded())) return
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
export type Merchant = 'aliexpress' | 'lameda' | 'velobuild' | 'bike24' | 'andere'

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
  return 'andere'
}

/** Klick auf einen Händler-Link. Gespeichert wird nur der Händler, nicht die ganze Adresse. */
export function trackOutbound(itemId: string | undefined, itemName: string | undefined, source: string, url?: string) {
  trackEvent('outbound_click', { itemId: itemId ?? itemName, itemName, source, detail: { merchant: merchantOf(url) } })
}
