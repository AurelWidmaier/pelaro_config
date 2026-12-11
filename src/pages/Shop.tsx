import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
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
import { PAGES, tutorialGroupPath } from '../seo/pages'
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

const SUGGESTIONS = ['Drehmoment', 'Laufräder', 'Radcomputer', 'Satteltasche', 'Schlauch', 'Winter']

export function Shop() {
  const [params, setParams] = useSearchParams()
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const category = SHOP_CATEGORIES.find((c) => c.id === params.get('kategorie')) ?? SHOP_CATEGORIES[0]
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

  const groups: ItemGroup[] = hits
    ? [{ id: 'treffer', title: hits.length === 1 ? '1 Treffer im ganzen Shop' : `${hits.length} Treffer im ganzen Shop`, items: hits.map((h) => h.item) }]
    : (GROUPS.get(category.id) ?? [])
  const visibleGroups = groups.filter((group) => group.items.length > 0)

  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.shop} />
      <header className={styles.header}>
        <h1 className={styles.title}>Shop</h1>
        <p className={styles.intro}>
          Ausgesucht passend zum Konfigurator. Alle Links sind <a href="#affiliate">Affiliate-Links</a>.
        </p>
      </header>

      <DealsNotice place="shop" />

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist" aria-label="Kategorien">
          {SHOP_CATEGORIES.map((c) => {
            const active = !hits && c.id === category.id
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.tab} ${active ? styles.tabActive : ''}`}
                onClick={() => setParams({ kategorie: c.id })}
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
              </button>
            )
          })}
        </div>
        <SearchField value={query} onChange={setQuery} placeholder="Suchen, z. B. „Laufräder“" label="Shop durchsuchen" />
      </div>

      {!hits && (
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

      {!hits && category.promo === 'lameda' && <LamedaBanner source="shop" compact />}
      {!hits && category.promo === 'velobuild' && <VelobuildBanner source="shop" compact />}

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
        </section>
      ))}

      <p id="affiliate" className={styles.disclosure}>
        <strong>Affiliate-Links:</strong> Pelaro verkauft selbst nichts. Kaufst du über einen Link ein, bekommen wir eine
        kleine Provision – für dich ändert sich der Preis nicht. Preise Stand Dezember 2026; sie ändern sich beim
        Händler laufend. {SHIPPING_NOTE}
      </p>
    </div>
  )
}
