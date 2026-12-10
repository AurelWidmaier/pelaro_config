/**
 * Produktfotos, Komplettbike-Bilder und Videovorschauen liegen nicht im App-Bundle,
 * sondern in cdn/ und werden aus dem Cloudflare-R2-Bucket „pelaro-images“
 * ausgeliefert (Upload: scripts/upload-r2.mjs bzw. .github/workflows/r2.yml).
 * Über VITE_ASSET_BASE lässt sich die Basis-URL überschreiben (z. B. /cdn lokal).
 * TODO: auf https://img.pelaro.one umstellen, sobald die Domain bei Cloudflare liegt.
 */
export const ASSET_BASE: string =
  import.meta.env.VITE_ASSET_BASE ?? 'https://pub-0926da993b3347488fedd4904a9d69ab.r2.dev'

/** Frühere Bildadresse (GitHub Pages) – alte Einträge werden auf ASSET_BASE umgebogen. */
export const LEGACY_ASSET_BASE = 'https://aurelwidmaier.github.io/pelaro_config'

export const partImage = (path: string) => `${ASSET_BASE}/parts/${path}`
