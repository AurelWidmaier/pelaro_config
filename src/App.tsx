import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { ConsentBanner } from './components/ConsentBanner'
import { Footer } from './components/Footer'
import { CatalogGate } from './components/CatalogGate'
import { Home } from './pages/Home'
import { TutorialOverview } from './pages/tutorial/TutorialOverview'
import { TutorialTopic } from './pages/tutorial/TutorialTopic'
import { Shop } from './pages/Shop'
import { Fragen } from './pages/Fragen'
import { Newsletter } from './pages/Newsletter'
import { NewsletterPopup } from './components/NewsletterPopup'
import { Impressum } from './pages/legal/Impressum'
import { Datenschutz } from './pages/legal/Datenschutz'
import { ConfiguratorPage } from './pages/Configurator/ConfiguratorPage'
import { NotFound } from './pages/NotFound'
import { RatgeberOverview } from './pages/ratgeber/RatgeberOverview'
import { Rennrad1000 } from './pages/ratgeber/Rennrad1000'
import { GravelTeileliste } from './pages/ratgeber/GravelTeileliste'
import { Schaltgruppen } from './pages/ratgeber/Schaltgruppen'
import { RahmenOverview } from './pages/rahmen/RahmenOverview'
import { RahmenPage } from './pages/rahmen/RahmenPage'
import { Rahmengroesse } from './pages/rahmen/Rahmengroesse'
import { PAGES, RATGEBER } from './seo/pages'
import { ConfiguratorProvider } from './context/ConfiguratorContext'
import { trackPageView } from './lib/analytics'

// Der Admin-Bereich wird nur geladen, wenn jemand /admin aufruft.
const AdminApp = lazy(() => import('./admin/AdminApp'))

function App() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  useEffect(() => {
    trackPageView(pathname)
  }, [pathname])

  // Neue Seite beginnt oben – außer ein #Abschnitt soll angesprungen werden (nur beim Seitenwechsel)
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  if (isAdmin) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    )
  }

  return (
    <>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tutorial" element={<TutorialOverview />} />
          <Route path="/tutorial/:groupId" element={<TutorialTopic />} />
          <Route path="/ratgeber" element={<RatgeberOverview />} />
          <Route path={RATGEBER.rennrad1000.path} element={<Rennrad1000 />} />
          <Route path={RATGEBER.gravelTeileliste.path} element={<GravelTeileliste />} />
          <Route path={RATGEBER.schaltgruppen.path} element={<Schaltgruppen />} />
          <Route path={PAGES.rahmen.path} element={<RahmenOverview />} />
          <Route path="/rahmen/:slug" element={<RahmenPage />} />
          <Route path={PAGES.groesse.path} element={<Rahmengroesse />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:kategorie" element={<Shop />} />
          <Route path="/fragen" element={<Fragen />} />
          <Route path="/newsletter" element={<Newsletter />} />
          <Route path="/impressum" element={<Impressum />} />
          <Route path="/datenschutz" element={<Datenschutz />} />
          <Route
            path="/konfigurator"
            element={
              <CatalogGate>
                <ConfiguratorProvider>
                  <ConfiguratorPage />
                </ConfiguratorProvider>
              </CatalogGate>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ConsentBanner />
      <NewsletterPopup />
    </>
  )
}

export default App
