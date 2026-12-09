// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * Etappe 6: Unterseiten (Funktionen, FAQ, Artikel) im Konsolen-Look
 * (src/assets/styles/kodini-console-pages-stage6.css). Geprüft werden Einbindung
 * und Geltungsbereich; die Kontraste der Konsolen-Variablen prüft console-stage.spec.ts.
 */
const read = (rel: string) => readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8')
const css = read('src/assets/styles/kodini-console-pages-stage6.css')
const stage5 = read('src/assets/styles/kodini-console-stage5.css')
const main = read('src/main.ts')

/** Selektorliste an Kommas auf oberster Ebene trennen (nicht in :is(...) / :not(...)). */
function splitSelectors(group: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const ch of group) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(current)
      current = ''
    } else current += ch
  }
  return [...parts, current]
}

describe('Konsolen-Etappe 6: Unterseiten', () => {
  it('wird nach Etappe 5 geladen', () => {
    const five = main.indexOf("import './assets/styles/kodini-console-stage5.css'")
    const six = main.indexOf("import './assets/styles/kodini-console-pages-stage6.css'")
    expect(five).toBeGreaterThan(-1)
    expect(six).toBeGreaterThan(five)
  })

  it('die Konsolen-Variablen aus Etappe 5 gelten für alle drei Seiten', () => {
    expect(stage5).toContain(
      '#app :is(.app-page .workspace, .faq-page, .blog-page, .articles-page) {'
    )
  })

  it('jede Regel gilt nur auf FAQ, Funktionen und Artikel', () => {
    const body = css.replace(/\/\*[\s\S]*?\*\//g, '')
    const groups = [...body.matchAll(/(^|[{}])\s*([^{}@]+?)\s*\{/g)].map((m) => m[2] ?? '')
    expect(groups.length).toBeGreaterThan(25)
    for (const group of groups) {
      for (const selector of splitSelectors(group)) {
        const flat = selector.replace(/\s+/g, ' ').trim()
        expect(flat).toMatch(/^(:root\[data-theme='light'\] )?#app /)
        // Erstes Glied nach #app nennt nur Klassen dieser drei Seiten
        const first = flat.replace(/^(:root\[data-theme='light'\] )?#app /, '')
        expect(first).toMatch(/^(:is\( ?)?\.(faq|blog|articles)-(page|container)\b/)
        expect(flat).not.toMatch(/\.(app-page|landing-page|workspace)\b|#modal-portal/)
      }
    }
  })

  it('bringt Fokus, Metallplatte und schmale Ansicht mit', () => {
    expect(css).toContain(':focus-visible')
    expect(css).toContain('var(--eq-metal-plate)')
    expect(css).toContain('@media (max-width: 560px)')
  })
})
