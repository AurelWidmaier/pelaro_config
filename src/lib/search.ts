/**
 * Kleine Volltextsuche für Shop und Tutorials – läuft komplett im Browser.
 * Versteht Umlaute (entlüften = entlueften = entluften), Tippfehler
 * (Drehmonent → Drehmoment), Wortanfänge (bremsl → Bremsleitung) und
 * gängige Synonyme (Inbus = Innensechskant). Alle Suchwörter müssen vorkommen.
 */

/** Ein durchsuchbares Feld mit Gewicht – Titel zählen mehr als Fließtext. */
export interface SearchField {
  text: string
  weight: number
}

export interface SearchDoc<T> {
  item: T
  fields: SearchField[]
}

interface IndexedField {
  norm: string
  words: string[]
  weight: number
}

interface IndexedDoc<T> {
  item: T
  fields: IndexedField[]
}

export interface SearchIndex<T> {
  docs: IndexedDoc<T>[]
}

export interface SearchHit<T> {
  item: T
  score: number
  /** Normalisierte Suchbegriffe (inkl. gefundener Tippfehler-Varianten) zum Hervorheben */
  terms: string[]
}

/** Gleichwertige Begriffe – jeweils in normalisierter Form. */
const SYNONYMS: string[][] = [
  // Deutsch untereinander + Englisch, Französisch, Spanisch, Italienisch, Niederländisch –
  // die Seite ist deutsch, die Suche versteht aber auch Begriffe aus anderen Sprachen.
  // Jedes Wort nur in einer Gruppe (sonst überschreibt die spätere die frühere).
  ['inbus', 'innensechskant', 'imbus', 'sechskant', 'allen', 'hex', 'inbussleutel'],
  ['tretlager', 'innenlager', 'bottom bracket', 'bottombracket', 'bb', 'boitier', 'pedalier', 'movimiento central', 'movimento centrale', 'trapas'],
  ['tubeless', 'schlauchlos'],
  ['drehmoment', 'nm', 'anzugsmoment', 'torque', 'drehmomentschlussel', 'dynamometrique', 'dinamometrica', 'momentsleutel'],
  ['kettennieter', 'kettenwerkzeug', 'kettenniet', 'chain tool', 'chaintool', 'derive chaine', 'tronchacadenas', 'smagliacatena', 'kettingpons'],
  ['entluften', 'entlueftung', 'bleed', 'bleeding', 'purge', 'sangrado', 'spurgo', 'ontluchten'],
  ['mineralol', 'bremsflussigkeit', 'bremsol', 'brake fluid', 'mineral oil', 'liquide de frein', 'olio freni', 'remolie'],
  ['schaltwerk', 'derailleur', 'rear derailleur', 'cambio', 'desviador', 'achterderailleur'],
  ['umwerfer', 'frontschaltwerk', 'front derailleur', 'deragliatore', 'voorderailleur'],
  ['montagestander', 'reparaturstander', 'radstander', 'repair stand', 'workstand', 'pied datelier', 'soporte', 'cavalletto', 'montagestandaard'],
  ['reifenheber', 'reifenhebel', 'tire lever', 'tyre lever', 'demonte pneu', 'desmontable', 'leva gomme', 'bandenlichter'],
  ['standpumpe', 'pumpe', 'luftpumpe', 'pump', 'floor pump', 'pompe', 'bomba', 'pompa', 'fietspomp'],
  ['expander', 'kralle', 'compression'],
  ['innenverlegung', 'innenverlegt', 'intern', 'kabelverlegung', 'internal routing'],
  ['kassette', 'ritzelpaket', 'ritzel', 'cassette', 'cassetta', 'casete', 'cog', 'sprocket'],
  ['bremsbelage', 'belage', 'bremsbelag', 'brake pads', 'pads', 'plaquettes', 'pastillas', 'pastiglie', 'remblokken'],
  ['zentrieren', 'achter', 'seitenschlag', 'truing', 'true', 'dévoiler', 'centrare', 'richten'],
  ['montagepaste', 'carbonpaste', 'carbon-paste', 'carbon paste', 'assembly paste', 'friction paste'],
  ['reifen', 'mantel', 'tire', 'tires', 'tyre', 'tyres', 'pneu', 'pneus', 'neumatico', 'cubierta', 'copertone', 'gomme', 'buitenband'],
  ['schlauch', 'schlauche', 'tube', 'inner tube', 'innertube', 'chambre', 'camara', 'camera daria', 'binnenband'],
  ['laufrad', 'laufrader', 'laufradsatz', 'wheel', 'wheels', 'wheelset', 'roue', 'roues', 'rueda', 'ruedas', 'ruota', 'ruote', 'wiel', 'wielen', 'wielset'],
  ['rahmen', 'rahmenset', 'frame', 'frameset', 'cadre', 'cuadro', 'telaio', 'kader'],
  ['schaltung', 'schaltgruppe', 'groupset', 'group set', 'drivetrain', 'shifting', 'groupe', 'transmission', 'grupo', 'gruppo', 'groep', 'shifter'],
  ['kurbel', 'kurbeln', 'kurbelgarnitur', 'crank', 'crankset', 'cranks', 'manivelle', 'biela', 'bielas', 'guarnitura', 'crankstel', 'crankset'],
  ['bremse', 'bremsen', 'scheibenbremse', 'brake', 'brakes', 'disc brake', 'frein', 'freins', 'freno', 'frenos', 'freni', 'remmen'],
  ['bremsscheibe', 'bremsscheiben', 'rotor', 'rotors', 'disque', 'disco', 'remschijf'],
  ['pedale', 'pedal', 'pedals', 'klickpedale', 'clipless', 'pedales', 'pedali', 'pedalen', 'flat pedals', 'flatpedale'],
  ['cleats', 'cleat', 'schuhplatten', 'platten', 'cales', 'calas', 'tacchette', 'schoenplaatjes'],
  ['sattel', 'saddle', 'selle', 'sillin', 'sella', 'zadel'],
  ['sattelstutze', 'seatpost', 'seat post', 'tige de selle', 'tija', 'reggisella', 'zadelpen'],
  ['lenker', 'integrallenker', 'handlebar', 'handlebars', 'cockpit', 'cintre', 'manillar', 'manubrio', 'stuur'],
  ['vorbau', 'stem', 'potence', 'potencia', 'attacco', 'stuurpen'],
  ['griffe', 'griff', 'grips', 'grip', 'poignees', 'punos', 'manopole', 'handvatten'],
  ['lenkerband', 'bar tape', 'bartape', 'handlebar tape', 'guidoline', 'cinta manillar', 'nastro manubrio', 'stuurlint'],
  ['gabel', 'federgabel', 'fork', 'suspension fork', 'fourche', 'horquilla', 'forcella', 'voorvork'],
  ['kette', 'chain', 'chaine', 'cadena', 'catena', 'ketting'],
  ['helm', 'helmet', 'casque', 'casco'],
  ['schuhe', 'radschuhe', 'shoes', 'shoe', 'cycling shoes', 'chaussures', 'zapatillas', 'scarpe', 'schoenen'],
  ['trikot', 'jersey', 'maillot', 'maglia', 'fietsshirt'],
  ['hose', 'tragerhose', 'radhose', 'shorts', 'bib', 'bibshorts', 'bib shorts', 'tights', 'cuissard', 'culotte', 'culotte', 'pantaloncini', 'fietsbroek'],
  ['jacke', 'windjacke', 'regenjacke', 'jacket', 'veste', 'chaqueta', 'giacca', 'fietsjas'],
  ['weste', 'gilet', 'vest', 'chaleco'],
  ['handschuhe', 'gloves', 'gants', 'guantes', 'guanti', 'handschoenen'],
  ['socken', 'socks', 'chaussettes', 'calcetines', 'calze', 'sokken'],
  ['unterhemd', 'baselayer', 'base layer', 'sous-vetement', 'camiseta interior', 'maglia intima', 'ondershirt'],
  ['sonnenbrille', 'brille', 'radbrille', 'glasses', 'sunglasses', 'eyewear', 'lunettes', 'gafas', 'occhiali', 'fietsbril'],
  ['radcomputer', 'fahrradcomputer', 'tacho', 'computer', 'cycle computer', 'bike computer', 'gps', 'compteur', 'ciclocomputador', 'ciclocomputer', 'fietscomputer'],
  ['pulsgurt', 'herzfrequenz', 'puls', 'heart rate', 'heartrate', 'chest strap', 'hrm', 'cardio', 'pulsometro', 'cardiofrequenzimetro', 'hartslagmeter'],
  ['sensor', 'sensoren', 'trittfrequenz', 'cadence', 'speed sensor', 'cadencia', 'cadenza'],
  ['rollentrainer', 'indoor', 'smarttrainer', 'smart trainer', 'trainer', 'turbo trainer', 'home trainer', 'hometrainer', 'rodillo', 'rullo', 'fietstrainer'],
  ['werkzeug', 'werkzeuge', 'tool', 'tools', 'outil', 'outils', 'herramienta', 'herramientas', 'attrezzi', 'attrezzo', 'gereedschap'],
  ['multitool', 'multi tool', 'minitool', 'multi-outil', 'multiherramienta', 'multiattrezzo'],
  ['tasche', 'satteltasche', 'rahmentasche', 'bag', 'saddle bag', 'saddlebag', 'frame bag', 'sacoche', 'bolsa', 'borsa', 'fietstas'],
  ['flaschenhalter', 'bottle cage', 'cage', 'porte-bidon', 'porte bidon', 'portabidon', 'portabidones', 'portaborraccia', 'bidonhouder'],
  ['trinkflasche', 'flasche', 'bottle', 'water bottle', 'bidon', 'borraccia', 'drinkfles'],
  ['licht', 'beleuchtung', 'lampe', 'rucklicht', 'frontlicht', 'light', 'lights', 'lamp', 'eclairage', 'luz', 'luce', 'verlichting', 'fietslamp'],
  ['dichtmilch', 'sealant', 'tubeless sealant', 'preventif', 'sellante', 'liquido antiforatura', 'lattice'],
  ['flickzeug', 'flicken', 'patch', 'patches', 'repair kit', 'rustines', 'parches', 'toppe', 'bandenplakker'],
  ['co2', 'kartusche', 'cartridge', 'cartouche', 'cartucho', 'cartuccia'],
  ['schlussel', 'maulschlussel', 'wrench', 'spanner', 'clé', 'llave', 'chiave', 'sleutel'],
  ['adapter', 'bremsadapter', 'mount', 'adaptateur', 'adaptador', 'adattatore'],
  ['winter', 'hiver', 'invierno', 'inverno'],
  ['regen', 'rain', 'pluie', 'lluvia', 'pioggia'],
  ['mtb', 'mountainbike', 'mountain bike', 'hardtail', 'vtt', 'btt'],
  ['rennrad', 'road', 'roadbike', 'road bike', 'route', 'carretera', 'strada', 'racefiets'],
  ['zeitfahren', 'zeitfahrrad', 'triathlon', 'time trial', 'tt', 'contre-la-montre', 'crono', 'tijdrit'],
  ['aufsatzlenker', 'aero bars', 'aerobars', 'clip-on', 'clip on', 'prolongateur', 'acoples', 'appendici'],
  ['montage', 'aufbau', 'build', 'assembly', 'installation', 'montaje', 'montaggio'],
  ['anleitung', 'tutorial', 'guide', 'how to', 'howto', 'tuto', 'guia', 'guida', 'handleiding'],
]

/** Kleinschreibung, Umlaute vereinheitlichen, Sonderzeichen raus. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\*\*|\[\[[\w-]+\||\]\]/g, '')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const SYNONYM_MAP = new Map<string, string[]>()
/** Mehrwort-Begriffe („bottom bracket“) → erstes Wort der Gruppe, längste zuerst. */
const PHRASES: [string, string][] = []
for (const group of SYNONYMS) {
  const norm = group.map(normalize)
  const words = norm.filter((w) => !w.includes(' '))
  for (const word of words) SYNONYM_MAP.set(word, words)
  for (const phrase of norm) if (phrase.includes(' ')) PHRASES.push([phrase, words[0]])
}
PHRASES.sort((a, b) => b[0].length - a[0].length)

/** Ersetzt bekannte Mehrwort-Begriffe in der normalisierten Suche durch ein Einzelwort. */
function collapsePhrases(norm: string): string {
  let q = ` ${norm} `
  for (const [phrase, word] of PHRASES) q = q.split(` ${phrase} `).join(` ${word} `)
  return q.trim()
}

export function buildIndex<T>(docs: SearchDoc<T>[]): SearchIndex<T> {
  return {
    docs: docs.map((doc) => ({
      item: doc.item,
      fields: doc.fields.map((f) => {
        const norm = normalize(f.text)
        return { norm, words: norm.split(' ').filter(Boolean), weight: f.weight }
      }),
    })),
  }
}

/** Levenshtein-Distanz, bricht ab sobald sie über `max` liegt. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      rowMin = Math.min(rowMin, cur[j])
    }
    if (rowMin > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

/** Erlaubte Tippfehler je Wortlänge. */
function typoBudget(term: string): number {
  if (term.length >= 8) return 2
  if (term.length >= 5) return 1
  return 0
}

/** Punkte für einen Suchbegriff in einem Feld (0 = nicht gefunden) und die Wortform, die getroffen hat. */
function matchTerm(term: string, field: IndexedField, fuzzy: boolean): { score: number; hit?: string } {
  let best = 0
  let hit: string | undefined
  for (const word of field.words) {
    let s = 0
    if (word === term) s = 3
    else if (word.startsWith(term)) s = 2
    else if (term.length >= 3 && word.includes(term)) s = 1.2
    else if (fuzzy) {
      const budget = typoBudget(term)
      // Tippfehler: gegen das ganze Wort und gegen den gleich langen Wortanfang prüfen
      if (budget > 0 && (distance(term, word, budget) <= budget || distance(term, word.slice(0, term.length), budget) <= budget)) {
        s = 0.8
      }
    }
    if (s > best) {
      best = s
      hit = s === 0.8 ? word : term
    }
  }
  return { score: best * field.weight, hit }
}

/**
 * Sucht erst genau (Wort, Wortanfang, Teilwort). Nur wenn das nichts findet,
 * werden Tippfehler toleriert – so bleiben die Treffer bei richtiger Schreibweise präzise.
 */
export function search<T>(index: SearchIndex<T>, query: string, limit = 50): SearchHit<T>[] {
  const terms = collapsePhrases(normalize(query)).split(' ').filter(Boolean)
  if (terms.length === 0) return []
  const exact = run(index, terms, false)
  return (exact.length > 0 ? exact : run(index, terms, true)).slice(0, limit)
}

function run<T>(index: SearchIndex<T>, terms: string[], fuzzy: boolean): SearchHit<T>[] {
  const hits: SearchHit<T>[] = []
  for (const doc of index.docs) {
    let total = 0
    const found: string[] = []
    let all = true
    for (const term of terms) {
      const variants = [term, ...(SYNONYM_MAP.get(term) ?? []).filter((s) => s !== term)]
      let termBest = 0
      for (const variant of variants) {
        const factor = variant === term ? 1 : 0.8
        for (const field of doc.fields) {
          const { score, hit } = matchTerm(variant, field, fuzzy)
          if (score > 0) {
            termBest = Math.max(termBest, score * factor)
            if (hit && !found.includes(hit)) found.push(hit)
          }
        }
      }
      if (termBest === 0) {
        all = false
        break
      }
      total += termBest
    }
    if (!all) continue
    // Ganze Suchphrase am Stück im Titel → nach oben
    const phrase = terms.join(' ')
    if (terms.length > 1 && doc.fields[0]?.norm.includes(phrase)) total *= 1.5
    hits.push({ item: doc.item, score: total, terms: found })
  }
  return hits.sort((a, b) => b.score - a.score)
}

/** Teilt Originaltext in Stücke, markiert die Stellen, deren normalisierte Form einen Suchbegriff enthält. */
export function highlight(text: string, terms: string[]): { text: string; mark: boolean }[] {
  if (terms.length === 0) return [{ text, mark: false }]
  return text.split(/(\s+)/).map((token) => {
    const norm = normalize(token)
    const mark = norm.length > 0 && terms.some((t) => norm.includes(t) || (t.length >= 4 && norm.startsWith(t.slice(0, -1))))
    return { text: token, mark }
  })
}

/** Ausschnitt rund um den ersten Treffer im Text, ca. `length` Zeichen. */
export function snippet(text: string, terms: string[], length = 150): string {
  const clean = text.replace(/\*\*|\[\[[\w-]+\||\]\]/g, '').replace(/\s+/g, ' ').trim()
  const words = clean.split(' ')
  const index = words.findIndex((w) => {
    const norm = normalize(w)
    return norm && terms.some((t) => norm.includes(t))
  })
  if (index < 0) return clean.length > length ? clean.slice(0, length).replace(/\s\S*$/, '') + ' …' : clean
  let start = index
  let size = words[index].length
  while (start > 0 && size < length / 3) size += words[--start].length + 1
  let end = index
  while (end < words.length - 1 && size < length) size += words[++end].length + 1
  return (start > 0 ? '… ' : '') + words.slice(start, end + 1).join(' ') + (end < words.length - 1 ? ' …' : '')
}
