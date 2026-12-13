import type { ShopCategoryId } from '../config/shop'

/** Überschrift und kurze Kaufberatung je Shop-Kategorie (/shop/<kategorie>). */
export interface ShopTips {
  heading: string
  lead: string
  questions: { title: string; text: string }[]
  links: { to: string; label: string }[]
}

export const SHOP_TIPS: Record<ShopCategoryId, ShopTips> = {
  werkzeug: {
    heading: 'Fahrrad-Werkzeug für Aufbau und Wartung',
    lead: 'Sortiert nach „brauchst du“ und „macht es leichter“.',
    questions: [
      {
        title: 'Brauche ich wirklich einen Drehmomentschlüssel?',
        text: 'Bei Carbonteilen ja. Zu fest angezogene Schrauben können Lenker, Sattelstütze oder Rahmen beschädigen, zu lockere rutschen. Das richtige Drehmoment steht meist direkt am Bauteil.',
      },
      {
        title: 'Muss ich alles auf einmal kaufen?',
        text: 'Nein. Das Werkzeug fürs Innenlager und die Kassette hängt von deinen Teilen ab. Der Konfigurator zeigt dir am Ende genau die Liste für dein Bike.',
      },
    ],
    links: [
      { to: '/tutorial/grundlagen', label: 'Werkzeug und Grundlagen erklärt' },
      { to: '/tutorial/nachschlagen', label: 'Drehmoment-Tabelle' },
    ],
  },
  teile: {
    heading: 'Fahrradteile für Rennrad, Gravelbike und MTB',
    lead: 'Vom Rahmen bis zum Sattel.',
    questions: [
      {
        title: 'Passen die Teile zusammen?',
        text: 'Nicht automatisch. Der Freilauf muss zur Kassette passen, das Innenlager zum Rahmen und zur Kurbel, die Bremsscheiben zur Nabe. Der Konfigurator prüft diese Kombinationen für dich.',
      },
      {
        title: 'Welche Felgenhöhe ist die richtige?',
        text: 'Hohe Felgen sind bei Tempo in der Ebene im Vorteil, reagieren aber stärker auf Seitenwind. Flachere Felgen sind leichter und am Berg angenehmer.',
      },
    ],
    links: [
      { to: '/rahmen', label: 'Alle Carbonrahmen im Vergleich' },
      { to: '/rahmengroesse-berechnen', label: 'Rahmengröße berechnen' },
      { to: '/ratgeber/guenstige-schaltgruppen-rennrad', label: 'Günstige Schaltgruppen im Überblick' },
    ],
  },
  elektronik: {
    heading: 'Radcomputer, Powermeter und Rollentrainer',
    lead: 'Für alle, die ihr Training messen oder im Winter drinnen fahren.',
    questions: [
      {
        title: 'Puls oder Leistung: Was brauche ich zuerst?',
        text: 'Für den Einstieg reicht ein Pulsgurt. Ein Powermeter misst direkt, wie viel Watt du trittst, und lohnt sich, wenn du nach Plan trainierst.',
      },
      {
        title: 'Worauf muss ich beim Powermeter achten?',
        text: 'Kurbellänge, Kettenblätter und Innenlager müssen zu deinem Rad passen. Prüf das vor dem Bestellen, ein Umtausch aus dem Ausland ist aufwendig.',
      },
    ],
    links: [{ to: '/konfigurator', label: 'Bike konfigurieren' }],
  },
  unterwegs: {
    heading: 'Fahrrad-Zubehör für unterwegs',
    lead: 'Pannenset, Taschen und Flaschenhalter, die jede Tour entspannter machen.',
    questions: [
      {
        title: 'Was gehört in ein Pannenset?',
        text: 'Ein passender Ersatzschlauch, Reifenheber, ein Multitool und eine Pumpe oder CO2-Kartuschen. Zusammen passt das in eine kleine Satteltasche.',
      },
      {
        title: 'Welcher Ersatzschlauch passt?',
        text: 'Laufradgröße und Reifenbreite müssen zum Schlauch passen. Das Ventil muss lang genug für deine Felge sein, bei hohen Aero-Felgen brauchst du ein längeres.',
      },
      {
        title: 'CO2 oder Pumpe?',
        text: 'CO2 ist am schnellsten, aber jede Kartusche reicht nur einmal. Mit einer Pumpe kannst du beliebig oft nachpumpen.',
      },
    ],
    links: [{ to: '/tutorial/laufraeder-reifen', label: 'Schlauch und Reifen wechseln: Anleitung' }],
  },
  bekleidung: {
    heading: 'Radbekleidung für Damen und Herren',
    lead: 'Trikots, Trägerhosen, Schuhe und alles für den Winter.',
    questions: [
      {
        title: 'Was ziehe ich bei welchem Wetter an?',
        text: 'Im Sommer reichen Kurzarmtrikot und kurze Trägerhose. In der Übergangszeit helfen Beinlinge und eine Windweste, die du unterwegs ausziehen kannst. Im Winter kommen Thermotrikot, Thermohose, Handschuhe und Überschuhe dazu.',
      },
      {
        title: 'Wie soll ein Radtrikot sitzen?',
        text: 'Eng, ohne einzuschnüren. Im Stehen fühlt es sich vorne oft kurz an, auf dem Rad passt es dann. Schau vor dem Bestellen in die Größentabelle beim Händler, denn die Größen fallen je nach Marke unterschiedlich aus.',
      },
      {
        title: 'Welche Schuhe passen zu welchen Pedalen?',
        text: 'SPD-SL ist das übliche System fürs Rennrad. SPD hat kleinere Platten, mit denen du besser laufen kannst, und passt zu Gravel und MTB. Schuhe und Pedale müssen dasselbe System haben.',
      },
    ],
    links: [{ to: '/tutorial/cockpit', label: 'Sitzposition einstellen' }],
  },
}
