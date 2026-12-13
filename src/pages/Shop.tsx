import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { TOOLS, toolImage, type Tool } from '../config/tools'
import {
  BADGE_LABEL,
  LAMEDA_PROMO,
  VELOBUILD_PROMO,
  VELOBUILD_PROMO_TEXT,
  SHOP_CATEGORIES,
  isLameda,
  isVelobuild,
  lamedaCodePrice,
  velobuildCodePrice,
  shopImage,
  type ProductBadge,
  type ShopCategoryId,
} from '../config/shop'
import { TUTORIAL, type TutorialGroup, type TutorialSection } from '../content/tutorial'
import { formatPrice, SHIPPING_NOTE } from '../utils/format'
import { buildIndex, highlight, search } from '../lib/search'
import { Highlighted, SearchField } from '../components/SearchField'
import { LamedaBanner, VelobuildBanner } from '../components/LamedaBanner'
import { DealsNotice } from '../components/DealsNotice'
import { Seo } from '../components/Seo'
import { PAGES, SHOP_PAGES, tutorialGroupPath } from '../seo/pages'
import { breadcrumbLd, organizationLd, siteUrl } from '../seo/url'
import { SHOP_TIPS } from '../content/shopTips'
import { NotFound } from './NotFound'
import { trackOutbound } from '../lib/analytics'
import styles from './Shop.module.css'

/** Eine Produktkarte – Werkzeug und übriges Sortiment sehen gleich aus. */
interface ShopItem {
  id: string
  name: string
  description: string
  image: string
  url?: string
  price?: number
  variant?: string
  tags?: string
  badge?: ProductBadge
  category: ShopCategoryId
  /** Abschnitt innerhalb der Kategorie, für die Suche */
  section: string
  guides: { group: TutorialGroup; section: TutorialSection }[]
}

interface ItemGroup {
  id: string
  title: string
  intro?: string
  items: ShopItem[]
}

/** Anleitungen, in denen ein Werkzeug verlinkt ist ([[werkzeug-id|…]] im Text). */
function guidesFor(tool: Tool): { group: TutorialGroup; section: TutorialSection }[] {
  const marker = `[[${tool.id}|`
  return TUTORIAL.flatMap((group) =>
    group.sections.filter((section) => JSON.stringify(section.blocks).includes(marker)).map((section) => ({ group, section })),
  )
}

function toolItem(tool: Tool, section: string): ShopItem {
  return {
    ...tool,
    name: tool.shortName ?? tool.name,
    tags: tool.shortName ? tool.name : undefined,
    image: toolImage(tool),
    category: 'werkzeug',
    section,
    guides: guidesFor(tool),
  }
}

const TOOL_GROUPS: ItemGroup[] = [
  { id: 'essential', title: 'Das brauchst du', items: TOOLS.filter((t) => t.essential).map((t) => toolItem(t, 'Das brauchst du')) },
  { id: 'optional', title: 'Macht es leichter', items: TOOLS.filter((t) => !t.essential).map((t) => toolItem(t, 'Macht es leichter')) },
]

const GROUPS = new Map<ShopCategoryId, ItemGroup[]>(
  SHOP_CATEGORIES.map((category) => [
    category.id,
    category.id === 'werkzeug'
      ? TOOL_GROUPS
      : category.sections.map((section) => ({
          id: section.id,
          title: section.title,
          intro: section.intro,
          items: section.products.map((p) => ({
            ...p,
            image: shopImage(p),
            category: category.id,
            section: section.title,
            guides: [],
          })),
        })),
  ]),
)

const ALL_ITEMS = [...GROUPS.values()].flat().flatMap((g) => g.items)
const CATEGORY_LABEL = new Map(SHOP_CATEGORIES.map((c) => [c.id, c.label]))
const CATEGORY_COUNT = new Map(SHOP_CATEGORIES.map((c) => [c.id, (GROUPS.get(c.id) ?? []).reduce((n, g) => n + g.items.length, 0)]))

const INDEX = buildIndex(
  ALL_ITEMS.map((item) => ({
    item,
    fields: [
      { text: item.name, weight: 10 },
      { text: item.section, weight: 5 },
      { text: item.description, weight: 4 },
      { text: item.guides.map((g) => g.section.title).join(' '), weight: 3 },
      { text: item.tags ?? '', weight: 3 },
      { text: `${CATEGORY_LABEL.get(item.category)} ${item.variant ?? ''}`, weight: 1 },
    ],
  })),
)

/** Übersicht (/shop): je Kategorie die Empfehlungen, Zubehör zuerst – Teile findet man über den Konfigurator. */
const OVERVIEW_ORDER: ShopCategoryId[] = ['unterwegs', 'bekleidung', 'elektronik', 'werkzeug', 'teile']
const OVERVIEW_SIZE = 5
const OVERVIEW_PICKS: Partial<Record<ShopCategoryId, string[]>> = {
  unterwegs: ['tpu-schlauch', 'multitool-rockbros', 'satteltasche-mini', 'flaschenhalter-16g', 'elektrische-minipumpe'],
  bekleidung: ['lameda-thermotrikot', 'lameda-slumber-langarm-damen', 'lameda-thermo-traegerhose', 'lameda-handschuhe', 'rennradschuhe-spd-sl'],
  elektronik: ['geoid-cc700', 'coospo-h808s', 'magene-c606', 'magene-p515-powermeter', 'thinkrider-x2max'],
}
const OVERVIEW: ItemGroup[] = OVERVIEW_ORDER.map((id) => {
  const items = ALL_ITEMS.filter((i) => i.category === id)
  const picks = OVERVIEW_PICKS[id]
  return {
    id,
    title: CATEGORY_LABEL.get(id) ?? id,
    items: picks ? picks.flatMap((p) => items.find((i) => i.id === p) ?? []) : items.slice(0, OVERVIEW_SIZE),
  }
})

const SUGGESTIONS = ['Drehmoment', 'Laufräder', 'Radcomputer', 'Satteltasche', 'Schlauch', 'Winter']

export function Shop() {
  const [params, setParams] = useSearchParams()
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const { kategorie } = useParams()
  const { hash } = useLocation()
  // Ohne Kategorie in der Adresse: Übersicht über alle Bereiche
  const category = SHOP_CATEGORIES.find((c) => c.id === kategorie)
  const query = params.get('q') ?? ''
  const hits = useMemo(() => (query.trim() ? search(INDEX, query) : null), [query])
  const terms = hits?.flatMap((h) => h.terms) ?? []

  function setQuery(value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Frühere Adressen: /shop?kategorie=werkzeug → /shop/werkzeug
  const legacy = SHOP_CATEGORIES.find((c) => c.id === params.get('kategorie'))
  if (legacy) {
    const rest = new URLSearchParams(params)
    rest.delete('kategorie')
    const search = rest.toString()
    return <Navigate replace to={{ pathname: SHOP_PAGES[legacy.id].path, search: search && `?${search}`, hash }} />
  }
  if (kategorie && !category) return <NotFound />

  const meta = category ? SHOP_PAGES[category.id] : PAGES.shop
  const tips = category && SHOP_TIPS[category.id]
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: tips?.heading ?? 'Shop',
      description: meta.description,
      url: siteUrl(meta.path),
      inLanguage: 'de-DE',
      publisher: organizationLd(),
    },
    breadcrumbLd([
      { name: 'Startseite', path: '/' },
      { name: 'Shop', path: PAGES.shop.path },
      ...(category ? [{ name: category.label, path: meta.path }] : []),
    ]),
  ]

  const groups: ItemGroup[] = hits
    ? [{ id: 'treffer', title: hits.length === 1 ? '1 Treffer im ganzen Shop' : `${hits.length} Treffer im ganzen Shop`, items: hits.map((h) => h.item) }]
    : category
      ? (GROUPS.get(category.id) ?? [])
      : OVERVIEW
  const visibleGroups = groups.filter((group) => group.items.length > 0)

  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={meta} jsonLd={jsonLd} />
      <header className={styles.header}>
        <h1 className={styles.title}>{tips?.heading ?? 'Shop: Zubehör, Teile und Werkzeug'}</h1>
        <p className={styles.intro}>
          {tips?.lead ?? 'Ausgesucht passend zum Konfigurator.'} Alle Links sind <a href="#affiliate">Affiliate-Links</a>.
        </p>
      </header>

      <DealsNotice place="shop" />

      <div className={styles.toolbar}>
        <nav className={styles.tabs} aria-label="Kategorien">
          <Link to={PAGES.shop.path} aria-current={!hits && !category ? 'page' : undefined} className={`${styles.tab} ${!hits && !category ? styles.tabActive : ''}`}>
            Übersicht
          </Link>
          {SHOP_CATEGORIES.map((c) => {
            const active = !hits && c.id === category?.id
            return (
              <Link
                key={c.id}
                to={SHOP_PAGES[c.id].path}
                aria-current={active ? 'page' : undefined}
                className={`${styles.tab} ${active ? styles.tabActive : ''}`}
              >
                {c.label}
                {c.promo && (
                  <span className={styles.tabDeal} title="Mit Partner-Rabatt" aria-label="mit Partner-Rabatt">
                    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true">
                      <path d="M13 3 3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      <circle cx="4.5" cy="4.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                      <circle cx="11.5" cy="11.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                  </span>
                )}
                <span className={styles.tabCount}>{CATEGORY_COUNT.get(c.id)}</span>
              </Link>
            )
          })}
        </nav>
        <SearchField value={query} onChange={setQuery} placeholder="Suchen, z. B. „Laufräder“" label="Shop durchsuchen" />
      </div>

      {!hits && category && (
        <div className={styles.subnav}>
          <span className={styles.categoryIntro}>{category.intro}</span>
          {visibleGroups.length > 1 && (
            <nav className={styles.jump} aria-label="Abschnitte">
              {visibleGroups.map((g) => (
                <a key={g.id} href={`#${g.id}`} className={styles.jumpLink}>
                  {g.title}
                </a>
              ))}
            </nav>
          )}
        </div>
      )}

      {!hits && (!category || category.promo === 'lameda') && <LamedaBanner source="shop" compact />}
      {!hits && category?.promo === 'velobuild' && <VelobuildBanner source="shop" compact />}

      {hits?.length === 0 && (
        <div className={styles.noHits} role="status">
          <p>
            Nichts zu „{query.trim()}“ gefunden.{' '}
            <Link to={`/tutorial?q=${encodeURIComponent(query.trim())}`}>In den Anleitungen suchen →</Link>
          </p>
          <div className={styles.suggestions}>
            <span>Probier zum Beispiel:</span>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className={styles.suggestion} onClick={() => setQuery(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {visibleGroups.map((group) => (
        <section key={group.id} id={group.id} className={styles.section}>
          <h2 className={styles.sectionTitle} role={hits ? 'status' : undefined}>
            {group.title}
          </h2>
          {group.intro && <p className={styles.sectionIntro}>{group.intro}</p>}
          <div className={styles.grid}>
            {group.items.map((item) => {
              const open = expanded.has(item.id)
              const hasMore = item.description.length > 70 || item.guides.length > 0
              return (
                <article key={item.id} className={`${styles.card} ${open ? styles.cardOpen : ''}`}>
                  <div className={styles.imageWrap}>
                    {item.badge && (
                      <span className={`${styles.badge} ${styles[`badge_${item.badge}`]}`}>{BADGE_LABEL[item.badge]}</span>
                    )}
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => e.currentTarget.classList.add(styles.imageMissing)}
                    />
                  </div>
                  <div className={styles.body}>
                    {hits && <span className={styles.itemCategory}>{CATEGORY_LABEL.get(item.category)}</span>}
                    <h3 className={styles.name}>
                      <Highlighted parts={highlight(item.name, terms)} />
                    </h3>
                    <p className={styles.description}>
                      <Highlighted parts={highlight(item.description, terms)} />
                    </p>
                    {isVelobuild(`${item.name} ${item.tags ?? ''}`) && <p className={styles.promo}>{VELOBUILD_PROMO_TEXT}</p>}
                    {open && item.guides.length > 0 && (
                      <p className={styles.guides}>
                        Anleitung:{' '}
                        {item.guides.slice(0, 2).map(({ group: g, section }, i) => (
                          <span key={section.id}>
                            {i > 0 && ' · '}
                            <Link to={`${tutorialGroupPath(g)}#${section.id}`}>{section.title}</Link>
                          </span>
                        ))}
                      </p>
                    )}
                    {hasMore && (
                      <button type="button" className={styles.more} onClick={() => toggle(item.id)} aria-expanded={open}>
                        {open ? 'Weniger' : 'Mehr'}
                      </button>
                    )}
                    {item.variant && (
                      <p className={styles.variant} title={`Beim Händler wählen: ${item.variant}`}>
                        Version: <strong>{item.variant}</strong>
                      </p>
                    )}
                    <div className={styles.footer}>
                      {item.price !== undefined &&
                        (() => {
                          const promo = isLameda(item.url)
                            ? { price: lamedaCodePrice(item.price), code: LAMEDA_PROMO.code }
                            : isVelobuild(`${item.name} ${item.tags ?? ''}`)
                              ? { price: velobuildCodePrice(item.price), code: VELOBUILD_PROMO.code }
                              : null
                          if (!promo) return <span className={styles.price}>{formatPrice(item.price)}</span>
                          return (
                            <span className={styles.priceBlock}>
                              <span className={styles.priceRow}>
                                <s className={styles.priceOld} aria-label={`statt ${formatPrice(item.price)}`}>
                                  {formatPrice(item.price)}
                                </s>
                                <span className={styles.price}>{formatPrice(promo.price)}</span>
                              </span>
                              <span className={styles.priceCode}>mit Code {promo.code}</span>
                            </span>
                          )
                        })()}
                      {item.url ? (
                        <a
                          className={styles.cta}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          title={`${item.name} beim Händler ansehen (Affiliate-Link)`}
                          onClick={() => trackOutbound(item.id, item.name, 'shop', item.url)}
                        >
                          Ansehen <span aria-hidden="true">→</span>
                        </a>
                      ) : (
                        <span className={styles.soon}>Link folgt</span>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          {!hits && !category && (
            <Link to={SHOP_PAGES[group.id as ShopCategoryId].path} className={styles.all}>
              Alles aus {group.title} ansehen ({CATEGORY_COUNT.get(group.id as ShopCategoryId)}) →
            </Link>
          )}
        </section>
      ))}

      {!hits && tips && (
        <section className={styles.tips}>
          <h2 className={styles.sectionTitle}>Worauf du achten solltest</h2>
          {tips.questions.map((q) => (
            <div key={q.title}>
              <h3>{q.title}</h3>
              <p>{q.text}</p>
            </div>
          ))}
          <p className={styles.tipLinks}>
            {tips.links.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </p>
        </section>
      )}

      <p id="affiliate" className={styles.disclosure}>
        <strong>Affiliate-Links:</strong> Pelaro verkauft selbst nichts. Kaufst du über einen Link ein, bekommen wir eine
        kleine Provision – für dich ändert sich der Preis nicht. Preise Stand Dezember 2026; sie ändern sich beim
        Händler laufend. {SHIPPING_NOTE}
      </p>
    </div>
  )
}
