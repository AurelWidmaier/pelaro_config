/**
 * Glossar für die „?“-Erklärungen auf der ganzen Website.
 *
 * Jeder Eintrag wird im Fließtext automatisch erkannt (siehe
 * src/utils/glossify.tsx) und bekommt beim ersten Vorkommen ein kleines
 * Fragezeichen mit Erklärung. `match` sind die Schreibweisen, die erkannt
 * werden – exakt, mit Groß-/Kleinschreibung, nur als ganzes Wort.
 * Längere Schreibweisen gewinnen vor kürzeren („Flat-Mount-Scheibenbremse“
 * vor „Flat Mount“).
 */
export interface GlossaryEntry {
  id: string
  /** Überschrift im Tooltip */
  term: string
  match: string[]
  text: string
}

export const GLOSSARY: GlossaryEntry[] = [
  // Geometrie & Passform
  {
    id: 'stack',
    term: 'Stack',
    match: ['Stack'],
    text: 'Senkrechter Abstand vom Tretlager bis zur Oberkante des Steuerrohrs. Mehr Stack = Lenker höher = aufrechtere, bequemere Sitzposition.',
  },
  {
    id: 'reach',
    term: 'Reach',
    match: ['Reach'],
    text: 'Waagerechter Abstand vom Tretlager bis zum Steuerrohr. Mehr Reach = du sitzt gestreckter und sportlicher. Beim Lenker meint Reach, wie weit der Lenker nach vorne ragt.',
  },
  {
    id: 'drop',
    term: 'Drop',
    match: ['Drop'],
    text: 'Höhenunterschied zwischen Oberlenker und Unterlenker eines Rennradlenkers. Weniger Drop = die tiefe Griffposition ist leichter erreichbar.',
  },
  {
    id: 'geometrie',
    term: 'Geometrie',
    match: ['Geometrie'],
    text: 'Die Maße eines Rahmens (Rohrlängen und Winkel). Sie bestimmen, wie du auf dem Rad sitzt und wie es sich lenkt.',
  },
  {
    id: 'schrittlaenge',
    term: 'Schrittlänge',
    match: ['Schrittlänge'],
    text: 'Innenbeinlänge vom Boden bis in den Schritt, barfuß gemessen. Am einfachsten: ein Buch hochkant zwischen die Beine klemmen und bis zur Oberkante messen.',
  },
  {
    id: 'bikefit',
    term: 'Bike-Fit',
    match: ['Bike-Fit', 'Bikefitting', 'Bike-Fitting'],
    text: 'Feineinstellung des Rads auf deinen Körper: Sattelhöhe, Sattelposition, Lenkerhöhe und -abstand, Cleats. Verhindert Schmerzen und spart Kraft.',
  },

  // Rahmen & Material
  {
    id: 'carbon',
    term: 'Carbon',
    match: ['Carbon'],
    text: 'Kohlefaser-Verbundwerkstoff: sehr leicht und steif, dämpft Vibrationen. Empfindlich gegen punktuelle Schläge und zu festes Anziehen – deshalb mit Drehmomentschlüssel arbeiten.',
  },
  {
    id: 't1000',
    term: 'T1000 / T800',
    match: ['Toray T1000', 'Toray-T1000', 'T1000', 'T800'],
    text: 'Faserqualitäten des japanischen Herstellers Toray. Je höher die Zahl, desto fester die Faser – der Rahmen kann bei gleicher Stabilität leichter gebaut werden.',
  },
  {
    id: 'ud',
    term: 'UD Carbon',
    match: ['UD Carbon', 'UD'],
    text: '„Unidirektional“: die oberste Carbonlage ohne Webmuster. Sieht schlicht schwarz-glatt aus und ist die leichteste Oberfläche.',
  },
  {
    id: 'aero',
    term: 'Aero',
    match: ['Aero-Rennradrahmen', 'Aero-Rahmen', 'Aero-Rennrad', 'Aero'],
    text: 'Aerodynamisch geformt: Rohre und Teile sind so gestaltet, dass weniger Luftwiderstand entsteht. Bringt vor allem bei hohem Tempo in der Ebene etwas.',
  },
  {
    id: 'gabelschaft',
    term: 'Gabelschaft',
    match: ['Gabelschaft'],
    text: 'Das Rohr oben an der Gabel, das durch das Steuerrohr des Rahmens läuft. Darauf sitzt der Vorbau.',
  },
  {
    id: 'steuersatz',
    term: 'Steuersatz',
    match: ['Steuersatz'],
    text: 'Die Lager im Steuerrohr, in denen sich die Gabel dreht – damit du lenken kannst.',
  },
  {
    id: 'spacer',
    term: 'Spacer',
    match: ['Spacer'],
    text: 'Distanzringe. Unter dem Vorbau bestimmen sie die Lenkerhöhe, am Freilauf gleichen sie eine schmalere Kassette aus.',
  },
  {
    id: 'klemmkeil',
    term: 'Klemmkeil',
    match: ['Klemmkeil'],
    text: 'Bei Aero-Rahmen wird die Sattelstütze nicht außen mit einer Schelle, sondern innen mit einem Keil geklemmt – unsichtbar und windschnittig.',
  },
  {
    id: 'schaltauge',
    term: 'Schaltauge',
    match: ['UDH-Schaltauge', 'Schaltauge'],
    text: 'Kleines Metallteil am Rahmen, an dem das Schaltwerk hängt. Es verbiegt sich bei einem Sturz, damit der Rahmen heil bleibt, und lässt sich günstig tauschen.',
  },
  {
    id: 'udh',
    term: 'UDH',
    match: ['UDH'],
    text: '„Universal Derailleur Hanger“ – ein einheitliches Schaltauge von SRAM. Ersatz bekommst du fast überall, und moderne Schaltwerke passen direkt.',
  },
  {
    id: 'reifenfreiheit',
    term: 'Reifenfreiheit',
    match: ['Reifenfreiheit'],
    text: 'Wie breit die Reifen höchstens sein dürfen, damit sie noch in Rahmen und Gabel passen, ohne zu schleifen.',
  },
  {
    id: 'innen-verlegt',
    term: 'Innen verlegt',
    match: ['innen verlegt', 'Züge innen verlegt'],
    text: 'Brems- und Schaltleitungen laufen durch Lenker, Vorbau und Rahmen statt außen entlang. Sieht sauber aus und ist aerodynamisch, macht Montage und Lenkerwechsel aber aufwendiger.',
  },
  {
    id: 'hardtail',
    term: 'Hardtail',
    match: ['Hardtail-MTB', 'Hardtail'],
    text: 'Mountainbike mit Federgabel vorne, aber ohne Federung hinten. Leichter, günstiger und wartungsärmer als ein vollgefedertes Rad.',
  },
  {
    id: 'gravel',
    term: 'Gravel',
    match: ['Gravelbike', 'Race-Gravel', 'Gravel'],
    text: 'Rennrad-ähnliches Rad mit breiteren Reifen und entspannterer Geometrie – für Asphalt, Schotter- und Waldwege.',
  },
  {
    id: 'zeitfahren',
    term: 'Zeitfahren / Triathlon',
    match: ['Zeitfahrrahmen', 'Zeitfahren', 'Triathlon'],
    text: 'Rennen allein gegen die Uhr. Die Räder sind auf möglichst wenig Luftwiderstand gebaut: tiefe, liegende Position auf einem Lenkeraufsatz. In Gruppen und im Stadtverkehr ungeeignet.',
  },

  // Cockpit
  {
    id: 'cockpit',
    term: 'Cockpit',
    match: ['Cockpit'],
    text: 'Lenker und Vorbau zusammen – also alles, woran du dich vorne festhältst.',
  },
  {
    id: 'integriert',
    term: 'Integriertes Cockpit',
    match: ['integriertem Cockpit', 'integriertes Cockpit', 'Integriert'],
    text: 'Lenker und Vorbau aus einem Stück, die Leitungen laufen innen. Sieht aufgeräumt aus und ist aerodynamisch, lässt sich aber kaum verstellen – für eine andere Breite oder Länge brauchst du ein neues Teil.',
  },
  {
    id: 'vorbau',
    term: 'Vorbau',
    match: ['Vorbaulänge', 'Vorbau'],
    text: 'Das Verbindungsstück zwischen Gabelschaft und Lenker. Ein längerer Vorbau bringt dich gestreckter, ein kürzerer aufrechter.',
  },
  {
    id: 'flare',
    term: 'Flare',
    match: ['Flare'],
    text: 'Der Unterlenker ist nach außen gespreizt. Gibt mehr Kontrolle im Gelände, typisch für Gravel-Lenker.',
  },
  {
    id: 'aufsatz',
    term: 'Lenkeraufsatz',
    match: ['Triathlon-Lenker', 'TT-Lenker', 'Lenkeraufsatz'],
    text: 'Zwei nach vorne ragende Stangen mit Armauflagen. Du liegst flach und schmal auf dem Rad – das spart viel Luftwiderstand.',
  },
  {
    id: 'lenkerband',
    term: 'Lenkerband',
    match: ['Lenkerband'],
    text: 'Gepolstertes Band, das um den Rennradlenker gewickelt wird – für Grip und Dämpfung.',
  },

  // Antrieb & Schaltung
  {
    id: 'schaltgruppe',
    term: 'Schaltgruppe',
    match: ['Schaltgruppe'],
    text: 'Alle Teile, die zum Schalten und Bremsen gehören: Schalt-/Bremshebel, Schaltwerk, Umwerfer, Kurbel, Kassette, Kette und Bremsen.',
  },
  {
    id: 'einfach-zweifach',
    term: '1x / 2x',
    match: ['1x12', '2x12', '1 × 12-fach', '2 × 12-fach', '1-fach', '2-fach', '1x', '2x'],
    text: 'Anzahl der Kettenblätter vorne. 1x: ein Blatt, kein Umwerfer – simpel und robust. 2x: zwei Blätter mit Umwerfer – feinere Gangabstufung. Die Zahl dahinter (z. B. 12) ist die Zahl der Ritzel hinten.',
  },
  {
    id: 'fach',
    term: '12-fach',
    match: ['10/11/12-fach', '12-fach', '11-fach', '10-fach'],
    text: 'Anzahl der Ritzel an der Kassette hinten. Kette, Kassette und Schaltung müssen dieselbe Fach-Zahl haben.',
  },
  {
    id: 'mechanisch',
    term: 'Mechanisch',
    match: ['mechanisch', 'Mechanisch', 'Mechanische'],
    text: 'Geschaltet wird über einen Stahlzug. Günstig und ohne Akku, muss aber ab und zu nachgestellt werden.',
  },
  {
    id: 'elektronisch',
    term: 'Elektronisch',
    match: ['elektronisch', 'Elektronisch', 'Elektronische', 'elektronische'],
    text: 'Geschaltet wird per Knopfdruck, ein Motor bewegt das Schaltwerk. Schaltet immer präzise und muss kaum eingestellt werden, braucht aber einen Akku.',
  },
  {
    id: 'di2',
    term: 'Di2',
    match: ['Di2'],
    text: 'Die elektronische Schaltung von Shimano. „Di2-kompatibel“ heißt: Der Rahmen hat Platz und Öffnungen für Akku und Kabel.',
  },
  {
    id: 'schaltwerk',
    term: 'Schaltwerk',
    match: ['Clutch-Schaltwerk', 'Schaltwerk'],
    text: 'Hinten am Rahmen: führt die Kette von Ritzel zu Ritzel und hält sie gespannt.',
  },
  {
    id: 'clutch',
    term: 'Clutch',
    match: ['Clutch'],
    text: 'Eine Bremse im Schaltwerk, die das Schlagen der Kette auf holprigem Untergrund dämpft. Die Kette springt seltener ab und ist leiser.',
  },
  {
    id: 'umwerfer',
    term: 'Umwerfer',
    match: ['Umwerfer'],
    text: 'Vorne am Rahmen: wechselt die Kette zwischen den Kettenblättern. Gibt es nur bei 2x-Schaltungen.',
  },
  {
    id: 'kassette',
    term: 'Kassette',
    match: ['Kassette'],
    text: 'Das Ritzelpaket am Hinterrad. Angaben wie 11–34T: kleinstes und größtes Ritzel in Zähnen – je größer die zweite Zahl, desto leichter kommst du bergauf.',
  },
  {
    id: 'kettenblatt',
    term: 'Kettenblatt',
    match: ['Kettenblätter', 'Kettenblatt'],
    text: 'Die Zahnräder vorne an der Kurbel. Angaben wie 50/34T: großes und kleines Blatt in Zähnen – kleinere Zahlen machen es bergauf leichter.',
  },
  {
    id: 'kurbellaenge',
    term: 'Kurbellänge',
    match: ['Kurbellänge'],
    text: 'Abstand von der Tretlagerachse bis zum Pedal. Richtet sich nach deiner Körpergröße: kleinere Fahrer brauchen kürzere Kurbeln.',
  },
  {
    id: 'kettenlinie',
    term: 'Kettenlinie',
    match: ['Kettenlinie'],
    text: 'Abstand von der Rahmenmitte zur Kette. Stimmt er nicht, läuft die Kette schräg, schaltet schlecht und verschleißt schneller.',
  },
  {
    id: 'gangspruenge',
    term: 'Gangsprünge',
    match: ['Gangsprünge'],
    text: 'Wie groß der Unterschied zwischen zwei benachbarten Gängen ist. Kleine Sprünge = du findest immer den passenden Gang.',
  },
  {
    id: 'uebersetzung',
    term: 'Übersetzung',
    match: ['Übersetzung'],
    text: 'Verhältnis von Kettenblatt zu Ritzel. Bestimmt, wie weit du mit einer Kurbelumdrehung kommst und wie schwer es sich tritt.',
  },
  {
    id: 'grx',
    term: 'GRX',
    match: ['GRX-Style', 'GRX'],
    text: 'Shimanos Schaltgruppe speziell für Gravel. „GRX-Style“ heißt: nach diesem Vorbild gebaut, z. B. mit Clutch-Schaltwerk und großer Kassette.',
  },
  {
    id: 'ipx7',
    term: 'IPX7',
    match: ['IPX7'],
    text: 'Schutzklasse gegen Wasser: übersteht sogar kurzes Untertauchen. Regen ist damit kein Problem.',
  },

  // Innenlager
  {
    id: 'innenlager',
    term: 'Innenlager / Tretlager',
    match: ['Innenlager', 'Tretlager'],
    text: 'Das Lager im Rahmen, in dem sich die Kurbel dreht. Es muss zum Rahmen (Gewinde oder Pressfit) und zur Kurbelachse (z. B. 24 mm oder DUB) passen.',
  },
  {
    id: 't47',
    term: 'T47',
    match: ['T47-Gewinde', 'T47'],
    text: 'Innenlager-Standard mit großem Gewinde (47 mm). Verbindet die Vorteile von breitem Lager und Gewinde: steif, leise und leicht zu wechseln.',
  },
  {
    id: 'bsa',
    term: 'BSA',
    match: ['BSA-Gewinde', 'BSA24', 'BSA-24', 'BSA'],
    text: 'Der klassische Innenlager-Standard mit Gewinde (68 mm breit). Robust, knackt selten und ist einfach zu wechseln.',
  },
  {
    id: 'pressfit',
    term: 'Pressfit (BB86, PF30, BB30)',
    match: ['BB86/92', 'BB86', 'PF30', 'BB30', 'Pressfit'],
    text: 'Innenlager ohne Gewinde, die Lager werden in den Rahmen eingepresst. Leichter, braucht aber Spezialwerkzeug und kann mit der Zeit knacken.',
  },
  {
    id: 'dub',
    term: 'DUB',
    match: ['DUB'],
    text: 'Achs-Standard von SRAM mit 28,99 mm Durchmesser. Kurbel und Innenlager müssen beide DUB sein.',
  },

  // Laufräder
  {
    id: 'felgenhoehe',
    term: 'Felgenhöhe',
    match: ['Felgenhöhen', 'Felgenhöhe'],
    text: 'Wie hoch die Felge vom Reifen zur Speiche hin ist. Hohe Felgen sind aerodynamischer, aber schwerer und seitenwindanfälliger.',
  },
  {
    id: 'innenweite',
    term: 'Innenweite',
    match: ['Innenweite', 'Innenbreite'],
    text: 'Innere Breite der Felge zwischen den Felgenhörnern. Breitere Felgen geben dem Reifen mehr Stabilität und eine rundere Form.',
  },
  {
    id: 'erd',
    term: 'ERD',
    match: ['ERD'],
    text: '„Effective Rim Diameter“ – ein Felgenmaß, das man braucht, um die richtige Speichenlänge zu berechnen. Nur wichtig, wenn du selbst einspeichst.',
  },
  {
    id: 'tubeless',
    term: 'Tubeless',
    match: ['Tubeless-ready', 'Tubeless-Carbon-Laufradsatz', 'Tubeless'],
    text: 'Reifen ohne Schlauch, abgedichtet mit Dichtmilch. Kleine Löcher schließen sich von selbst, und du kannst mit weniger Luftdruck fahren. „Tubeless-ready“: geht, muss aber nicht – ein Schlauch passt auch.',
  },
  {
    id: 'tpu',
    term: 'TPU-Schlauch',
    match: ['TPU-Schläuche', 'TPU'],
    text: 'Schlauch aus Kunststoff statt Gummi: deutlich leichter und kleiner zusammenfaltbar als ein normaler Butylschlauch.',
  },
  {
    id: '700c',
    term: '700C',
    match: ['700C'],
    text: 'Die übliche Laufradgröße für Rennrad und Gravel (622 mm Felgendurchmesser, entspricht 28 Zoll). Angaben wie 700 × 32C: Reifenbreite 32 mm.',
  },
  {
    id: 'freilauf',
    term: 'Freilauf',
    match: ['Freilaufkörper', 'Freiläufen', 'Freilauf'],
    text: 'Teil der Hinterradnabe, auf dem die Kassette sitzt. Er sorgt dafür, dass sich das Rad weiterdreht, wenn du nicht trittst. Es gibt verschiedene Standards – er muss zur Kassette passen.',
  },
  {
    id: 'hg',
    term: 'Shimano HG',
    match: ['Shimano HG', 'HG-Aufnahme'],
    text: 'Der verbreitetste Freilauf-Standard von Shimano. Passt für die meisten 10-, 11- und 12-fach-Kassetten.',
  },
  {
    id: 'xdr',
    term: 'SRAM XDR',
    match: ['SRAM XDR', 'XDR'],
    text: 'Freilauf-Standard von SRAM für Rennrad-Kassetten mit 10er-Ritzel.',
  },
  {
    id: 'microspline',
    term: 'Micro Spline',
    match: ['Shimano Micro Spline', 'Micro Spline'],
    text: 'Shimanos Freilauf-Standard für 12-fach-Mountainbike-Kassetten mit 10er-Ritzel.',
  },
  {
    id: 'sperrklinken',
    term: 'Sperrklinken / Zahnscheibe',
    match: ['Sperrklinken', 'Zahnscheibe'],
    text: 'Zwei Bauarten, mit denen der Freilauf greift, wenn du trittst. Eine Zahnscheibe mit vielen Zähnen (z. B. 36T) greift schneller und ist sehr haltbar.',
  },
  {
    id: 'keramiklager',
    term: 'Keramiklager',
    match: ['Keramiklager'],
    text: 'Kugellager mit Keramikkugeln. Rollen minimal leichter und halten länger, kosten aber deutlich mehr als Stahllager.',
  },
  {
    id: 'nabe',
    term: 'Nabe',
    match: ['Nabe'],
    text: 'Das Mittelteil des Laufrads mit Achse und Lagern, in das die Speichen eingehängt sind.',
  },

  // Bremsen & Achsen
  {
    id: 'steckachse',
    term: 'Steckachse',
    match: ['Steckachsen', 'Steckachse'],
    text: 'Dicke Achse (meist 12 mm), die durch Rahmen und Nabe geschraubt wird. Steifer und sicherer als ein Schnellspanner, Standard bei Scheibenbremsen. Angaben wie 12 × 142 mm: Durchmesser × Einbaubreite.',
  },
  {
    id: 'schnellspanner',
    term: 'Schnellspanner',
    match: ['Schnellspanner'],
    text: 'Dünne Achse mit Hebel, mit der sich ein Laufrad ohne Werkzeug ein- und ausbauen lässt. Älterer Standard.',
  },
  {
    id: 'scheibenbremse',
    term: 'Scheibenbremse',
    match: ['Scheibenbremsen', 'Scheibenbremse'],
    text: 'Bremse, die auf eine Metallscheibe an der Nabe greift. Bremst auch bei Nässe zuverlässig und schont die Felge.',
  },
  {
    id: 'felgenbremse',
    term: 'Felgenbremse',
    match: ['Felgenbremse'],
    text: 'Bremse, die direkt auf die Felgenflanke greift. Leichter, bremst bei Nässe aber deutlich schlechter.',
  },
  {
    id: 'hydraulisch',
    term: 'Hydraulisch',
    match: ['Hydraulische', 'hydraulische', 'hydraulischen', 'Hydraulisch', 'hydraulisch'],
    text: 'Die Bremskraft wird über Öl in einer Leitung übertragen. Bremst kräftiger und feiner dosierbar als mit Seilzug und stellt sich selbst nach.',
  },
  {
    id: 'flatmount',
    term: 'Flat Mount',
    match: ['Flat-Mount-Scheibenbremse', 'Flat-Mount', 'Flat Mount'],
    text: 'Befestigungsstandard für Scheibenbremsen am Rennrad und Gravelbike: der Bremssattel sitzt flach auf Rahmen und Gabel. Bremse und Rahmen müssen denselben Standard haben.',
  },
  {
    id: 'postmount',
    term: 'Post Mount',
    match: ['Post Mount', 'Post-Mount'],
    text: 'Befestigungsstandard für Scheibenbremsen, vor allem am Mountainbike. Der Bremssattel wird an zwei abstehenden Gewindeaugen verschraubt.',
  },
  {
    id: 'bremssattel',
    term: 'Bremssattel',
    match: ['Bremssättel', 'Bremssattel'],
    text: 'Der Teil der Scheibenbremse am Rahmen, in dem die Bremsbeläge sitzen und auf die Scheibe drücken.',
  },
  {
    id: 'centerlock',
    term: 'Center Lock',
    match: ['Center-Lock-Bremsscheiben', 'Center Lock', 'Center-Lock'],
    text: 'Befestigung der Bremsscheibe mit einem zentralen Verschlussring statt sechs Schrauben. Schnell montiert, braucht einen Kassetten-Abzieher.',
  },
  {
    id: 'sechsloch',
    term: '6-Loch',
    match: ['6-Loch'],
    text: 'Befestigung der Bremsscheibe mit sechs Torx-Schrauben an der Nabe.',
  },

  // Werkstatt
  {
    id: 'drehmoment',
    term: 'Drehmoment',
    match: ['Drehmomentschlüssel', 'Drehmomente', 'Drehmoment', 'Nm'],
    text: 'Wie fest eine Schraube angezogen wird, angegeben in Newtonmeter (Nm). Bei Carbon wichtig: zu fest kann das Material brechen, zu locker kann etwas verrutschen.',
  },
  {
    id: 'montagepaste',
    term: 'Carbon-Montagepaste',
    match: ['Carbon-Montagepaste', 'Montagepaste'],
    text: 'Paste mit feinen Körnchen für Carbon-Klemmstellen. Sorgt für Halt bei niedrigem Drehmoment, sodass das Carbon nicht gequetscht wird.',
  },
  {
    id: 'cleats',
    term: 'Cleats',
    match: ['Cleats'],
    text: 'Die Platten unter Klickschuhen, die im Pedal einrasten. Ihre Position beeinflusst Knie und Kraftübertragung.',
  },
  {
    id: 'kettenpeitsche',
    term: 'Kettenpeitsche',
    match: ['Kettenpeitsche'],
    text: 'Werkzeug mit einem Stück Kette, das die Kassette festhält, während du den Verschlussring löst.',
  },
]
