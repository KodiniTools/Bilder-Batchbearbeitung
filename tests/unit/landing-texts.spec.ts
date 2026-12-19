import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import de from '@/locales/de.json'
import en from '@/locales/en.json'
import LandingPage from '@/views/LandingPage.vue'
import { FAQ_QUESTION_COUNT } from '@/lib/core/seo-structured-data'

type Tree = { [key: string]: string | string[] | Tree }

/** Alle Texte eines Teilbaums als flache Liste „pfad: text“ */
function flatten(node: string | string[] | Tree, path: string, out: string[] = []): string[] {
  if (typeof node === 'string') out.push(`${path}: ${node}`)
  else if (Array.isArray(node)) node.forEach((v, i) => flatten(v, `${path}[${i}]`, out))
  else for (const [k, v] of Object.entries(node)) flatten(v, path ? `${path}.${k}` : k, out)
  return out
}

function keys(node: Tree): string[] {
  return flatten(node, '').map((line) => line.slice(0, line.indexOf(': ')))
}

async function mountLanding(locale: 'de' | 'en' = 'de') {
  const i18n = createI18n({ legacy: false, locale, messages: { de, en } })
  const stub = { template: '<div />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/', '/app', '/faq', '/blog', '/artikel'].map((path) => ({ path, component: stub })),
  })
  await router.push('/')
  await router.isReady()
  return mount(LandingPage, {
    global: { plugins: [i18n, router], stubs: { HeroPreview: true } },
  })
}

describe('Startseite: Texte', () => {
  it('zeigt 3 Schritte, 12 Funktionskarten und 5 Fragen', async () => {
    const wrapper = await mountLanding()
    expect(wrapper.findAll('.steps-list > li')).toHaveLength(3)
    const details = wrapper.findAll('.detail-item h3').map((h) => h.text())
    expect(details).toHaveLength(12)
    expect(details).toEqual(
      expect.arrayContaining([
        de.landing.details.convert.title,
        de.landing.details.compress.title,
        de.landing.details.watermark.title,
        de.landing.details.rename.title,
        de.landing.details.recipes.title,
      ])
    )
    const questions = wrapper.findAll('.landing-faq-item h3').map((h) => h.text())
    expect(questions).toEqual([
      de.faq.q9.question,
      de.faq.q10.question,
      de.faq.q11.question,
      de.faq.q12.question,
      de.faq.q7.question,
    ])
    expect(wrapper.get('.landing-faq-more a').attributes('href')).toBe('/faq')
    // aufklappbar: natives details/summary, anfangs geschlossen
    const items = wrapper.findAll('details.landing-faq-item')
    expect(items).toHaveLength(5)
    for (const item of items) {
      expect(item.attributes('open')).toBeUndefined()
      expect(item.find('summary h3').exists()).toBe(true)
    }
    wrapper.unmount()
  })

  it('nennt die Tools wie das Hauptmenü', async () => {
    const deNames = (await mountLanding('de')).findAll('.tool-card h3').map((h) => h.text())
    expect(deNames).toEqual(['Bildkonverter', 'Fotocollage', 'Kodini Farbextraktor'])
    const enNames = (await mountLanding('en')).findAll('.tool-card h3').map((h) => h.text())
    expect(enNames).toEqual(['Image Converter', 'Photo Collage', 'Kodini Color Extractor'])
  })

  it('die Startseiten-Fragen enthalten kein HTML (werden als Text ausgegeben)', () => {
    for (const messages of [de, en]) {
      for (const q of [
        messages.faq.q7,
        messages.faq.q9,
        messages.faq.q10,
        messages.faq.q11,
        messages.faq.q12,
      ]) {
        expect(q.answer).not.toMatch(/[<>]/)
      }
    }
  })
})

describe('Sprachdateien', () => {
  it('DE und EN haben dieselben Schlüssel', () => {
    expect(keys(de as Tree).sort()).toEqual(keys(en as Tree).sort())
  })

  it('jede FAQ-Frage hat Frage und Antwort in beiden Sprachen', () => {
    for (const messages of [de, en] as Tree[]) {
      const faq = messages.faq as Tree
      for (let i = 1; i <= FAQ_QUESTION_COUNT; i++) {
        const q = faq[`q${i}`] as Tree
        expect(q?.question, `q${i}`).toBeTruthy()
        expect(q?.answer, `q${i}`).toBeTruthy()
      }
    }
  })

  it('deutsche Texte duzen durchgängig', () => {
    // „Sie“ als Pronomen für eine Sache (die Serie, die Verschlüsselung) bleibt erlaubt
    const allowed = ['faq.q7.answer', 'exportModal.pdf.password.hint']
    const formal = flatten(de as Tree, '')
      .filter((line) => /\b(Sie|Ihr|Ihre[mnrs]?)\b/.test(line))
      .filter((line) => !allowed.some((path) => line.startsWith(`${path}: `)))
    expect(formal).toEqual([])
  })

  it('deutsche Texte enthalten keine ASCII-Ersatzschreibweisen für Umlaute', () => {
    const ersatz = flatten(de as Tree, '').filter((line) =>
      /\b(fuer|oeffnen|ueber|koennen|waehlen|aendern|groesse)\b|ruenden/i.test(
        line.slice(line.indexOf(': '))
      )
    )
    expect(ersatz).toEqual([])
  })

  it('behauptet nirgends „kein Upload“, ohne den SVG-Export auszunehmen', () => {
    for (const messages of [de, en]) {
      const claims = [
        messages.landing.features.privacy.point2,
        messages.landing.hero.facts,
        messages.faq.privacy.text,
        messages.faq.q12.answer,
        messages.blog.intro.p2,
        messages.blog.sections.privacy.local.text,
      ]
      for (const text of claims) expect(text).toContain('SVG')
    }
  })
})
