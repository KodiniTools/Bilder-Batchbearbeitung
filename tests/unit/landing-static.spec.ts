import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import de from '@/locales/de.json'
import en from '@/locales/en.json'
import LandingPage from '@/views/LandingPage.vue'
import { landingStaticHtml } from '@/lib/core/landing-static'
import { landingGuides, LANDING_DETAIL_KEYS } from '@/lib/core/landing-content'

type Lang = 'de' | 'en'
const messages = { de, en }

/** Sichtbarer Text einer HTML-Zeichenkette: Tags entfernen, Entitäten auflösen, Leerraum glätten */
function textOf(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

async function mountLanding(lang: Lang) {
  const i18n = createI18n({ legacy: false, locale: lang, messages })
  const stub = { template: '<div />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/', '/app', '/faq', '/blog', '/artikel'].map((path) => ({ path, component: stub })),
  })
  await router.push('/')
  await router.isReady()
  return mount(LandingPage, { global: { plugins: [i18n, router], stubs: { HeroPreview: true } } })
}

describe.each(['de', 'en'] as const)('statischer Startseitentext (%s)', (lang) => {
  const html = landingStaticHtml(messages[lang], lang)
  const text = textOf(html)

  it('enthält jede Überschrift, jeden Absatz und jeden Listenpunkt der Seite', async () => {
    const wrapper = await mountLanding(lang)
    const elements = wrapper.findAll('h2, h3, p, li, .tool-link').filter((el) => {
      // Listenpunkte mit Unterelementen (Schritte, Anleitungen) werden über ihre Kinder geprüft
      return !(el.element.tagName === 'LI' && el.element.children.length > 0)
    })
    expect(elements.length).toBeGreaterThan(40)
    const missing = elements
      .map((el) => el.text().replace(/\s+/g, ' ').trim())
      .filter((value) => value && !value.endsWith('→') && !text.includes(value))
    expect(missing).toEqual([])
    wrapper.unmount()
  })

  it('verlinkt die Anleitungen und Werkzeuge wie die Seite', () => {
    for (const guide of landingGuides(lang)) {
      expect(html).toContain(`<a href="${guide.url}">${guide.title.replace(/&/g, '&amp;')}</a>`)
    }
    expect(html).toContain('href="https://kodinitools.com/bildkonverter/"')
  })

  it('maskierte Klammern aus vue-i18n stehen unmaskiert im HTML', () => {
    expect(html).not.toContain("{'")
    expect(html).toContain('{name}')
  })

  it('enthält die Aufgaben-Stichwörter', () => {
    const terms =
      lang === 'de'
        ? ['verkleinern', 'umwandeln', 'komprimieren', 'zuschneiden', 'Wasserzeichen', 'online']
        : ['resize', 'convert', 'compress', 'crop', 'watermark', 'online']
    for (const term of terms) expect(text.toLowerCase(), term).toContain(term.toLowerCase())
  })

  it('hat keine H1 und kein Skript (die H1 setzt der Build davor)', () => {
    expect(html).not.toContain('<h1')
    expect(html).not.toContain('<script')
  })
})

describe('Startseiten-Inhalte', () => {
  it('jede Detailkarte hat Titel und Text in beiden Sprachen', () => {
    for (const lang of ['de', 'en'] as const) {
      const details = messages[lang].landing.details as Record<
        string,
        { title?: string; text?: string }
      >
      for (const key of LANDING_DETAIL_KEYS) {
        expect(details[key]?.title, `${lang}.${key}.title`).toBeTruthy()
        expect(details[key]?.text, `${lang}.${key}.text`).toBeTruthy()
      }
    }
  })

  it('Anleitungen: alle Schlüssel gefunden, URLs je Sprache', () => {
    expect(landingGuides('de')).toHaveLength(4)
    expect(landingGuides('en').every((g) => g.url.includes('/en/blog/'))).toBe(true)
  })
})
