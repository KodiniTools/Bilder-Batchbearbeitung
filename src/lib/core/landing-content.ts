/**
 * Inhalte der Startseite, die LandingPage.vue und der Build (statisches HTML für
 * Crawler, src/lib/core/landing-static.ts) gemeinsam nutzen. Schlüssel und Reihenfolge
 * stehen nur hier, damit Seite und statisches HTML nicht auseinanderlaufen.
 * Bewusst ohne DOM-/Vue-Abhängigkeiten, damit es auch in Node läuft.
 */
import { blogArticles, type ArticleLocale } from '../../data/blogArticles'

/** YouTube-Video des PDF-Designers (Einbettung auf der Seite und Link im statischen HTML) */
export const PDF_VIDEO_ID = '462aLhEXXsw'

/** Karten unter „Alle Funktionen im Überblick" (Schlüssel in landing.details) */
export const LANDING_DETAIL_KEYS = [
  'resize',
  'convert',
  'compress',
  'crop',
  'watermark',
  'rename',
  'filters',
  'transform',
  'recipes',
  'pdf',
  'save',
  'svg',
] as const

/** Drei Karten im Hero (Schlüssel in landing.features) */
export const LANDING_FEATURE_KEYS = ['privacy', 'batch', 'export'] as const

/** Fragen aus faq.q*, die auch auf der Startseite stehen (reiner Text, kein HTML) */
export const LANDING_FAQ_QUESTIONS = [9, 10, 11, 12, 7] as const

/** Anleitungen aus dem KodiniTools-Blog (Schlüssel = id in src/data/blogArticles.ts) */
export const LANDING_GUIDE_IDS = [
  'batch-resize-images',
  'watermark-multiple-images',
  'create-pdf-from-images',
  'single-image-editor',
] as const

/** Weitere Werkzeuge (Schlüssel in landing.tools) */
export const LANDING_TOOLS = [
  { key: 'converter', url: 'https://kodinitools.com/bildkonverter/' },
  { key: 'collage', url: 'https://kodinitools.com/collagemaker/' },
  { key: 'colorExtractor', url: 'https://kodinitools.com/kodini-color-extractor/' },
] as const

export interface LandingGuide {
  id: string
  url: string
  title: string
}

/** Anleitungen in der Reihenfolge von LANDING_GUIDE_IDS, Titel und URL je Sprache */
export function landingGuides(lang: ArticleLocale): LandingGuide[] {
  return LANDING_GUIDE_IDS.flatMap((id) => {
    const article = blogArticles.find((a) => a.id === id)
    return article ? [{ id, url: article.url[lang], title: article.title[lang] }] : []
  })
}
