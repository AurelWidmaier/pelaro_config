import { Link } from 'react-router-dom'
import { Hero3DPlaceholder } from '../components/Hero3DPlaceholder'
import { LamedaBanner, VelobuildBanner } from '../components/LamedaBanner'
import { RevealOnScroll } from '../components/RevealOnScroll'
import { VideoCard } from './tutorial/TutorialParts'
import { trackOutbound } from '../lib/analytics'
import { Seo } from '../components/Seo'
import { PAGES, SITE_NAME } from '../seo/pages'
import { organizationLd, siteUrl } from '../seo/url'
import styles from './Home.module.css'

const YOUTUBE_CHANNEL = 'https://www.youtube.com/@aurel.widmaier'

/** Eigene Videos auf der Startseite (Zwei-Klick-Player, Vorschaubild aus cdn/videos/<id>.webp) */
const HOME_VIDEOS = [
  {
    youtubeId: 'WEus0laBMYI',
    title: 'China-Carbon-Rennradrahmen: Schrott oder Schnäppchen?',
    description: 'Der **Velobuild VB-R-268** im Test – was der günstige Carbon-Rahmen wirklich kann.',
    group: 'home',
  },
  {
    youtubeId: 'HK81XFrPVi4',
    title: 'LAMEDA-Radbekleidung im Test – lohnt sich das?',
    description: 'Günstige Radbekleidung von **LAMEDA** ausprobiert: Passform, Qualität, Preis.',
    group: 'home',
    language: 'Englisch' as const,
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Bike-Typ wählen',
    text: 'Rennrad, Gravel/Race-Gravel oder Hardtail-MTB – du entscheidest, wofür dein Bike gebaut wird.',
  },
  {
    n: '02',
    title: 'Budget setzen',
    text: 'Sag uns, wie viel du ausgeben willst – der Regler zeigt dir, was mit unseren Teilen möglich ist.',
  },
  {
    n: '03',
    title: 'Teile wählen',
    text: 'Passende Rahmen, Schaltung und Laufräder für dein Budget – jeweils kurz erklärt.',
  },
  {
    n: '04',
    title: 'Bike sehen',
    text: 'Dein Bike wird live zusammengesetzt, inklusive Teileliste und Preis.',
  },
]

/** Schnellüberblick direkt unter dem Hero: was es auf Pelaro gibt */
const SECTIONS = [
  {
    to: '/konfigurator',
    title: 'Konfigurator',
    text: 'Bike nach Budget zusammenstellen',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="6" cy="16" r="4" />
        <circle cx="18" cy="16" r="4" />
        <path d="M6 16l4-8h6l2 8M10 8l2 8h-6M9 5h3" />
      </svg>
    ),
  },
  {
    to: '/tutorial',
    title: 'Tutorials',
    text: 'Aufbauen & warten, Schritt für Schritt',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.5 5.5a4 4 0 0 0-5 5L4 16v4h4l5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z" />
      </svg>
    ),
  },
  {
    to: '/shop',
    title: 'Shop',
    text: 'Teile, Werkzeug & Zubehör',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 8h14l-1.2 11H6.2zM9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    ),
  },
  {
    to: '/fragen',
    title: 'Frag mich',
    text: 'Persönliche Antwort per E-Mail',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 5h16v11H9l-5 4z" />
        <path d="M10 9a2 2 0 1 1 3 1.7c-.6.4-1 .8-1 1.3M12 14h.01" />
      </svg>
    ),
  },
]

const FEATURES = [
  {
    title: 'Für jeden Bike-Typ',
    text: 'Rennrad, Gravel/Race-Gravel oder Hardtail-MTB – der Konfigurator passt sich deinem Einsatzzweck an.',
  },
  {
    title: 'Transparente Preise',
    text: 'Jede Option zeigt sofort, was sie kostet. Keine versteckten Aufschläge am Ende.',
  },
  {
    title: 'Kein Fachwissen nötig',
    text: 'Jede Auswahl wird in einfachen Worten erklärt – perfekt für den ersten Bike-Kauf.',
  },
]

/** Strukturierte Daten (schema.org WebSite und Organization) */
function homeLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: siteUrl('/'),
      description: PAGES.home.description,
      inLanguage: 'de-DE',
      publisher: organizationLd(),
    },
    { '@context': 'https://schema.org', ...organizationLd() },
  ]
}

export function Home() {
  return (
    <div>
      <Seo meta={PAGES.home} jsonLd={homeLd()} />
      <section className={styles.hero}>
        <div className={`${styles.heroInner} container`}>
          <div className={styles.heroText}>
            <span className="eyebrow">Rennrad &amp; Gravel Konfigurator</span>
            <h1 className={styles.title}>
              Bau dir dein Bike.
              <br />
              Passend zu deinem Budget.
            </h1>
            <p className={styles.subtitle}>
              In drei einfachen Schritten zum eigenen Rennrad oder Gravelbike – verständlich
              erklärt, visuell zusammengesetzt, ganz ohne Vorwissen.
            </p>
            <Link to="/konfigurator" className="btn btn-primary" style={{ width: 'fit-content' }}>
              Bike konfigurieren
            </Link>
          </div>

          <div className={styles.heroVisual}>
            <Hero3DPlaceholder />
          </div>
        </div>
      </section>

      <nav className={`${styles.quick} container`} aria-label="Was es auf Pelaro gibt">
        {SECTIONS.map((section) => (
          <Link key={section.to} to={section.to} className={styles.quickCard}>
            <span className={styles.quickIcon}>{section.icon}</span>
            <span className={styles.quickTitle}>{section.title}</span>
            <span className={styles.quickText}>{section.text}</span>
          </Link>
        ))}
      </nav>

      <div className={`${styles.promo} container`}>
        <RevealOnScroll>
          <LamedaBanner source="home" />
        </RevealOnScroll>
        <RevealOnScroll>
          <VelobuildBanner source="home" />
        </RevealOnScroll>
      </div>

      <section className={`${styles.steps} container`}>
        <RevealOnScroll>
          <h2 className={styles.sectionTitle}>So funktioniert's</h2>
        </RevealOnScroll>
        <div className={styles.stepsGrid}>
          {STEPS.map((step, i) => (
            <RevealOnScroll key={step.n} delay={i * 0.08}>
              <div className={styles.stepCard}>
                <span className={styles.stepNumber}>{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <section className={`${styles.videos} container`}>
        <RevealOnScroll>
          <h2 className={styles.sectionTitle}>Videos</h2>
        </RevealOnScroll>
        <div className={styles.videoGrid}>
          {HOME_VIDEOS.map((video) => (
            <VideoCard key={video.youtubeId} video={video} source="home" />
          ))}
        </div>
        <p className={styles.videoFollow}>
          Folge gerne auch dem{' '}
          <a
            href={YOUTUBE_CHANNEL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackOutbound('youtube-channel', 'YouTube-Kanal', 'home', YOUTUBE_CHANNEL)}
          >
            YouTube-Kanal
          </a>{' '}
          – dort kommen regelmäßig neue Videos zu Builds, Teilen und Tests.
        </p>
      </section>

      <section className={styles.featureSection}>
        <div className="container">
          <div className={styles.featureGrid}>
            {FEATURES.map((f, i) => (
              <RevealOnScroll key={f.title} delay={i * 0.08}>
                <div className={styles.featureCard}>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={`${styles.ctaInner} container`}>
          <RevealOnScroll>
            <h2 className={styles.ctaTitle}>Bereit für dein Bike?</h2>
            <p className={styles.ctaText}>Der Konfigurator dauert nur ein paar Minuten.</p>
            <Link to="/konfigurator" className="btn btn-primary">
              Jetzt starten
            </Link>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  )
}
