import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'

/**
 * Einstieg fürs Vorrendern beim Build (scripts/prerender.mjs): rendert eine Seite
 * zu HTML, damit Suchmaschinen und Link-Vorschauen den Inhalt ohne JavaScript sehen.
 */
export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}

export { loadCatalog } from './lib/catalog'
export { allPages, PAGES } from './seo/pages'
