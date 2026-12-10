import { TUTORIAL, type TutorialGroup } from '../content/tutorial.ts'

/**
 * Titel und Beschreibungen aller öffentlichen Seiten. Wird in der App (Seo-Komponente)
 * und beim Build (vite.config.ts: HTML pro Seite, sitemap.xml) verwendet – deshalb
 * hier nur reine Daten, keine Browser- oder React-Importe.
 */
export const SITE_NAME = 'Pelaro'

export interface PageMeta {
  path: string
  title: string
  description: string
}

export function tutorialGroupPath(group: TutorialGroup): string {
  return `/tutorial/${group.id}`
}

export const PAGES = {
  home: {
    path: '/',
    title: 'Pelaro – Rennrad & Gravelbike selbst konfigurieren',
    description:
      'Stell dir dein Rennrad oder Gravelbike Schritt für Schritt zusammen – passend zu deinem Budget, verständlich erklärt, mit Teileliste und Aufbau-Anleitung.',
  },
  tutorial: {
    path: '/tutorial',
    title: 'Fahrrad-Tutorials: Rennrad & Gravelbike aufbauen und warten | Pelaro',
    description:
      'Schritt-für-Schritt-Anleitungen für Einsteiger: Bike aufbauen, Schaltung einstellen, Bremsen entlüften, Reifen wechseln, Drehmoment-Tabelle und Wartungs-Checkliste.',
  },
  shop: {
    path: '/shop',
    title: 'Teile, Werkzeug und Zubehör fürs Rennrad und Gravelbike | Pelaro Shop',
    description:
      'Rahmen, Laufräder, Werkzeug, Radcomputer, Taschen und Bekleidung – unsere Empfehlungen für Aufbau, Training und Tour, passend zum Pelaro-Konfigurator.',
  },
  configurator: {
    path: '/konfigurator',
    title: 'Bike-Konfigurator: Rennrad & Gravelbike zusammenstellen | Pelaro',
    description:
      'Rahmen, Schaltung, Laufräder und Cockpit auswählen und sehen, wie dein Bike aussieht – mit Gesamtpreis, Gewicht, Teileliste und Werkzeugliste.',
  },
  impressum: {
    path: '/impressum',
    title: 'Impressum | Pelaro',
    description: 'Impressum von Pelaro – Anbieter, Kontakt und rechtliche Hinweise.',
  },
  datenschutz: {
    path: '/datenschutz',
    title: 'Datenschutzerklärung | Pelaro',
    description: 'Welche Daten Pelaro verarbeitet: Hosting, Besuchsstatistik mit und ohne Einwilligung, YouTube, Affiliate-Links und deine Rechte.',
  },
} satisfies Record<string, PageMeta>

export function tutorialGroupMeta(group: TutorialGroup): PageMeta {
  return {
    path: tutorialGroupPath(group),
    title: `${group.heading} – Anleitung | ${SITE_NAME}`,
    description: group.description,
  }
}

/** Alle Seiten, die in die Sitemap gehören. */
export function allPages(): PageMeta[] {
  return [
    PAGES.home,
    PAGES.configurator,
    PAGES.tutorial,
    ...TUTORIAL.map(tutorialGroupMeta),
    PAGES.shop,
    PAGES.impressum,
    PAGES.datenschutz,
  ]
}
