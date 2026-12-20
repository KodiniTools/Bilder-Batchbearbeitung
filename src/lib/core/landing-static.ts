/**
 * Statische Fassung des Startseitentexts für Crawler ohne (oder mit verzögertem)
 * JavaScript. Der Build setzt sie in `<div id="app">` der Dateien seo/home.<lang>.html
 * (vite-plugins/localized-html.ts); Vue ersetzt sie beim Start durch LandingPage.vue.
 * Texte und Reihenfolge kommen aus denselben Quellen wie die Seite (landing-content.ts,
 * src/locales/*.json), tests/unit/landing-static.spec.ts vergleicht beide.
 */
import { seoText, type SeoMessages } from './seo-structured-data'
import type { SeoLocale } from './seo-routes'
import {
  LANDING_DETAIL_KEYS,
  LANDING_FAQ_QUESTIONS,
  LANDING_FEATURE_KEYS,
  LANDING_TOOLS,
  landingGuides,
} from './landing-content'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** vue-i18n schreibt wörtliche Klammern als {'{name}'}; im statischen HTML stehen sie unmaskiert. */
function unmaskLiterals(value: string): string {
  return value.replace(/\{'([^']*)'\}/g, '$1')
}

export function landingStaticHtml(messages: SeoMessages, lang: SeoLocale): string {
  const t = (key: string): string => escapeHtml(unmaskLiterals(seoText(messages, key)))
  const out: string[] = []

  out.push(`<p>${t('landing.hero.subtitle')}</p>`, `<p>${t('landing.hero.facts')}</p>`)

  for (const key of LANDING_FEATURE_KEYS) {
    const base = `landing.features.${key}`
    out.push(
      '<section>',
      `<h3>${t(`${base}.title`)}</h3>`,
      `<p>${t(`${base}.description`)}</p>`,
      `<ul>${[1, 2, 3].map((n) => `<li>${t(`${base}.point${n}`)}</li>`).join('')}</ul>`,
      '</section>'
    )
  }

  out.push(
    '<section>',
    `<h2>${t('landing.pdf.title')}</h2>`,
    `<p>${t('landing.pdf.text')}</p>`,
    `<ul>${[1, 2, 3, 4].map((n) => `<li>${t(`landing.pdf.point${n}`)}</li>`).join('')}</ul>`,
    `<p><a href="https://youtu.be/yj1swojHWaY">${t('landing.pdf.videoTitle')}</a></p>`,
    `<h3>${t('landing.pdf.exampleTitle')}</h3>`,
    `<p>${t('landing.pdf.example')}</p>`,
    '</section>'
  )

  out.push('<section>', `<h2>${t('landing.details.title')}</h2>`)
  for (const key of LANDING_DETAIL_KEYS) {
    out.push(
      `<h3>${t(`landing.details.${key}.title`)}</h3>`,
      `<p>${t(`landing.details.${key}.text`)}</p>`
    )
  }
  out.push('</section>')

  out.push('<section>', `<h2>${t('landing.steps.title')}</h2>`, '<ol>')
  for (const n of [1, 2, 3]) {
    out.push(
      `<li><h3>${t(`landing.steps.step${n}.title`)}</h3><p>${t(`landing.steps.step${n}.text`)}</p></li>`
    )
  }
  out.push('</ol>', '</section>')

  out.push('<section>', `<h2>${t('landing.faq.title')}</h2>`)
  for (const n of LANDING_FAQ_QUESTIONS) {
    out.push(`<h3>${t(`faq.q${n}.question`)}</h3>`, `<p>${t(`faq.q${n}.answer`)}</p>`)
  }
  out.push('</section>')

  out.push(
    '<section>',
    `<h2>${t('landing.guides.title')}</h2>`,
    `<p>${t('landing.guides.subtitle')}</p>`,
    '<ul>',
    ...landingGuides(lang).map(
      (guide) => `<li><a href="${escapeHtml(guide.url)}">${escapeHtml(guide.title)}</a></li>`
    ),
    '</ul>',
    '</section>'
  )

  out.push(
    '<section>',
    `<h2>${t('landing.tools.title')}</h2>`,
    `<p>${t('landing.tools.subtitle')}</p>`
  )
  for (const tool of LANDING_TOOLS) {
    const base = `landing.tools.${tool.key}`
    out.push(
      `<a href="${tool.url}"><h3>${t(`${base}.title`)}</h3><p>${t(`${base}.description`)}</p></a>`
    )
  }
  out.push('</section>')

  out.push(
    '<section>',
    `<h2>${t('landing.closing.title')}</h2>`,
    `<p>${t('landing.closing.subtitle')}</p>`,
    '</section>'
  )

  return `<main class="seo-static">${out.join('')}</main>`
}
