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
  /** Open-Graph-Typ, Standard „website“. */
  type?: 'website' | 'article'
  /** Vorschaubild (Pfad), Standard OG_IMAGE. */
  image?: string
}

/** Vorschaubild für Social Media und Messenger (liegt in public/). */
export const OG_IMAGE = { path: '/og-image.png', width: 1200, height: 630, alt: 'Pelaro – Rennrad & Gravelbike selbst konfigurieren' }

/** Ratgeber-Artikel: Reihenfolge = Reihenfolge auf der Übersicht. */
export const RATGEBER = {
  rennrad1000: {
    path: '/ratgeber/rennrad-selber-bauen-bis-1000-euro',
    title: 'Rennrad selber bauen bis 1.000 Euro: Was geht wirklich? | Pelaro',
    description:
      'Was kostet ein selbst gebautes Rennrad mit Carbonrahmen? Die günstigsten Kombinationen aus unserem Teilekatalog – mit allen Teilen, Preisen und worauf du achten musst.',
    type: 'article',
  },
  gravelTeileliste: {
    path: '/ratgeber/gravelbike-teileliste-einsteiger',
    title: 'Gravelbike selbst aufbauen: Teileliste für Einsteiger | Pelaro',
    description:
      'Welche Teile brauchst du für ein Gravelbike? Komplette Teileliste vom Rahmen bis zum Schlauch – mit den Teilen aus unserem Katalog und was beim Kauf zu beachten ist.',
    type: 'article',
  },
  schaltgruppen: {
    path: '/ratgeber/guenstige-schaltgruppen-rennrad',
    title: 'Günstige Schaltgruppen fürs Rennrad im Überblick | Pelaro',
    description:
      'Mechanisch oder elektronisch, 2×11 oder 2×12? Die günstigen Schaltgruppen aus unserem Katalog im Vergleich – Lieferumfang, Gewicht und Preis.',
    type: 'article',
  },
} satisfies Record<string, PageMeta>

export type RatgeberId = keyof typeof RATGEBER

export interface FramePageMeta extends PageMeta {
  frameId: string
  name: string
}

function framePage(slug: string, name: string, kind: string): FramePageMeta {
  return {
    frameId: `frame-${slug}`,
    name,
    path: `/rahmen/${slug}`,
    title: `${name}: Größen, Gewicht & Preis mit Zoll | Pelaro`,
    description: `${kind}: ${name} mit Größentabelle, Geometrie, Gewicht und Endpreis inklusive Versand und Zoll. Dazu ein kompletter Aufbau mit Teileliste.`,
  }
}

/** Eine Seite je Rahmen (Inhalt kommt aus dem Katalog). Neuer Rahmen = hier eine Zeile ergänzen. */
export const RAHMEN: FramePageMeta[] = [
  framePage('velobuild-vb-r-268', 'Velobuild VB-R-268', 'Aero-Rennradrahmen aus Carbon'),
  framePage('velobuild-vb-r-368', 'Velobuild VB-R-368 Pro AeroTrace', 'Aero-Rennradrahmen aus Carbon'),
  framePage('velobuild-vb-r-177', 'Velobuild VB-R-177', 'Leichter Carbon-Rennradrahmen'),
  framePage('velobuild-vb-r-066', 'Velobuild VB-R-066', 'Endurance-Rennradrahmen aus Carbon'),
  framePage('bxt-pro-145', 'BXT Pro-145 Aero', 'Aero-Rennradrahmen aus Carbon'),
  framePage('spcycle-r088', 'Spcycle R088', 'Carbon-Rennradrahmen'),
  framePage('bxt-gravel-135', 'BXT Gravel-135', 'Carbon-Gravelrahmen'),
  framePage('velobuild-gf-003', 'Velobuild GF-003', 'Carbon-Gravelrahmen'),
  framePage('velobuild-impulse', 'Velobuild Impulse (GF006)', 'Carbon-Gravelrahmen'),
  framePage('bxt-tt-219', 'BXT Triathlon-219', 'Zeitfahr- und Triathlonrahmen aus Carbon'),
  framePage('velobuild-vb-tt-023', 'Velobuild VB-TT-023', 'Zeitfahr- und Triathlonrahmen aus Carbon'),
  framePage('velobuild-vb-m-097', 'Velobuild VB-M-097', '29er-Hardtail-Rahmen aus Carbon'),
]

/** Eine Seite je Shop-Kategorie. Schlüssel = ShopCategoryId (config/shop.ts). */
export const SHOP_PAGES = {
  werkzeug: {
    path: '/shop/werkzeug',
    title: 'Fahrrad-Werkzeug: Was du für den Aufbau wirklich brauchst | Pelaro',
    description:
      'Werkzeug für Rennrad, Gravelbike und MTB: was beim Aufbau unverzichtbar ist und was es nur leichter macht – mit Preisen und passenden Anleitungen.',
  },
  teile: {
    path: '/shop/teile',
    title: 'Fahrradteile: Schaltung, Laufräder, Reifen & Lenker | Pelaro',
    description:
      'Ausgesuchte Teile für Rennrad, Gravelbike und MTB: Carbonrahmen, Schaltgruppen, Laufräder, Reifen, Lenker und Sättel – kurz erklärt und mit Preis.',
  },
  elektronik: {
    path: '/shop/elektronik',
    title: 'Günstige Radcomputer, Powermeter & Rollentrainer | Pelaro',
    description:
      'Radcomputer mit GPS, Pulsgurt, Powermeter und Rollentrainer: was die Geräte können, für wen sie sich lohnen und was sie kosten.',
  },
  unterwegs: {
    path: '/shop/unterwegs',
    title: 'Fahrrad-Zubehör: Pannenset, Satteltasche & Flaschenhalter | Pelaro',
    description:
      'Das gehört bei jeder Tour ans Rad: Ersatzschlauch, Multitool, Pumpe, Taschen und Flaschenhalter – leicht, günstig und kurz erklärt.',
  },
  bekleidung: {
    path: '/shop/bekleidung',
    title: 'Radbekleidung: Trikots, Trägerhosen & Wintersachen | Pelaro',
    description:
      'Radtrikots, Trägerhosen, Schuhe und Winterbekleidung für Damen und Herren, nach Jahreszeit sortiert – LAMEDA mit 15 % Rabattcode.',
  },
} satisfies Record<string, PageMeta>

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
    title: 'Fahrradzubehör, Teile & Werkzeug: unsere Empfehlungen | Pelaro Shop',
    description:
      'Rahmen, Laufräder, Werkzeug, Radcomputer, Taschen und Bekleidung – unsere Empfehlungen für Aufbau, Training und Tour, passend zum Pelaro-Konfigurator.',
  },
  configurator: {
    path: '/konfigurator',
    title: 'Bike-Konfigurator: Rennrad & Gravelbike zusammenstellen | Pelaro',
    description:
      'Rahmen, Schaltung, Laufräder und Cockpit auswählen und sehen, wie dein Bike aussieht – mit Gesamtpreis, Gewicht, Teileliste und Werkzeugliste.',
  },
  rahmen: {
    path: '/rahmen',
    title: 'Carbonrahmen im Vergleich: Rennrad, Gravel, Triathlon & MTB | Pelaro',
    description:
      'Günstige Carbonrahmen von Velobuild, BXT und Spcycle im Vergleich: Gewicht, Reifenfreiheit, Größen und der Preis mit Versand und Zoll.',
  },
  groesse: {
    path: '/rahmengroesse-berechnen',
    title: 'Rahmengröße berechnen: Rennrad, Gravel & MTB | Pelaro',
    description:
      'Rahmengröße aus Körpergröße und Schrittlänge berechnen – mit Tabellen für Rennrad, Gravel und MTB und der passenden Größe für jeden Rahmen.',
  },
  fragen: {
    path: '/fragen',
    title: 'Fragen zum Rennrad- und Gravelbike-Aufbau stellen | Pelaro',
    description:
      'Du hängst beim Aufbau, bei der Schaltung oder bei der Teilewahl fest? Stell deine Frage – die Antwort kommt per E-Mail, als Text oder kurzes Video.',
  },
  newsletter: {
    path: '/newsletter',
    title: 'Newsletter: neue Bike-Teile und Rahmen nicht verpassen | Pelaro',
    description:
      'Neue Rahmen, Komponenten und Bike-Typen im Konfigurator, Aufbau-Tipps und Rabattaktionen – ein- bis zweimal im Monat per E-Mail, jederzeit abbestellbar.',
  },
  impressum: {
    path: '/impressum',
    title: 'Impressum | Pelaro',
    description: 'Impressum von Pelaro – Anbieter, Kontakt und rechtliche Hinweise.',
  },
  ratgeber: {
    path: '/ratgeber',
    title: 'Ratgeber: Rennrad & Gravelbike selbst aufbauen | Pelaro',
    description:
      'Teilelisten, Budgets und Schaltgruppen im Überblick: Ratgeber zum Selbstaufbau von Rennrad und Gravelbike – mit den Teilen aus dem Pelaro-Konfigurator.',
  },
  notFound: {
    path: '/404',
    title: 'Seite nicht gefunden | Pelaro',
    description: 'Diese Seite gibt es nicht (mehr). Zum Konfigurator, zu den Tutorials oder zum Ratgeber geht es hier weiter.',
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
    PAGES.ratgeber,
    ...Object.values(RATGEBER),
    PAGES.rahmen,
    ...RAHMEN,
    PAGES.groesse,
    PAGES.shop,
    ...Object.values(SHOP_PAGES),
    PAGES.fragen,
    PAGES.newsletter,
    PAGES.impressum,
    PAGES.datenschutz,
  ]
}
