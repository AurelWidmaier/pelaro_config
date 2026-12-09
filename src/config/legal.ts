/**
 * Angaben für Impressum und Datenschutzerklärung – an einer Stelle gepflegt.
 * Vor dem Livegang `webHost` eintragen.
 */
export const LEGAL = {
  name: 'Aurel Widmaier',
  businessName: 'widmaier.media',
  street: 'Rosenstraße 13',
  city: '72119 Ammerbuch-Altingen',
  country: 'Deutschland',
  email: 'widmaier.media@web.de',
  /** Zweiter schneller Kontaktweg neben E-Mail – leer lassen, wenn keiner angegeben werden soll. */
  phone: '+49 160 94867142',
  /** Zuständige Datenschutz-Aufsichtsbehörde (Bundesland des Wohn-/Geschäftssitzes). */
  supervisoryAuthority: {
    name: 'Landesbeauftragter für den Datenschutz und die Informationsfreiheit Baden-Württemberg',
    url: 'https://www.baden-wuerttemberg.datenschutz.de',
  },
  /** Region des Supabase-Projekts, z. B. „Frankfurt (EU)“. */
  supabaseRegion: 'Irland (EU)',
  /**
   * Wo die Website selbst ausgeliefert wird (Hoster, z. B. „Netlify Inc., USA“).
   * TODO vor dem Livegang eintragen – solange leer, nennt die Datenschutzerklärung nur Supabase.
   */
  webHost: '',
  /** Löschfrist der Besuchsstatistik in Monaten. */
  statsRetentionMonths: 14,
  /** Stand der Datenschutzerklärung */
  privacyUpdated: 'Dezember 2026',
}
