// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * Etappe 5: Arbeitsfläche im Konsolen-Look (src/assets/styles/kodini-console-stage5.css,
 * Vorbild Bildkonverter). Geprüft werden Einbindung, Geltungsbereich und die Kontraste
 * nach WCAG 2.2 AA: Text >= 4,5:1, Bedienelemente und Fokus >= 3:1.
 */
const read = (rel: string) => readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8')
const css = read('src/assets/styles/kodini-console-stage5.css')
const main = read('src/main.ts')

type Vars = Record<string, string>

/** Deklarationen des ersten Blocks mit genau diesem Selektor. */
function block(selector: string): Vars {
  const start = css.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThan(-1)
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('\n}', start))
  const vars: Vars = {}
  for (const m of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[m[1] ?? ''] = (m[2] ?? '').trim()
  return vars
}

function luminance(hex: string): number {
  const channel = (i: number): number => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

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

/** Alle #rrggbb-Stopps eines Werts (Verlauf oder Einzelfarbe). */
const stops = (value: string | undefined): string[] => value?.match(/#[0-9a-f]{6}\b/gi) ?? []

/** Kleinster Kontrast einer Farbe gegen alle Stopps einer Fläche. */
function worst(foreground: string | undefined, surface: string | undefined): number {
  expect(foreground).toMatch(/^#[0-9a-f]{6}$/i)
  const all = stops(surface)
  expect(all.length).toBeGreaterThan(0)
  return Math.min(...all.map((stop) => contrast(foreground as string, stop)))
}

const VARS = '#app :is(.app-page .workspace, .faq-page, .blog-page, .articles-page)'
const dark = block(VARS)
const light = { ...dark, ...block(`:root[data-theme='light'] ${VARS}`) }

describe('Konsolen-Etappe: Einbindung und Geltungsbereich', () => {
  it('wird nach kodini-buttons.css geladen', () => {
    const buttons = main.indexOf("import './assets/styles/kodini-buttons.css'")
    const stage5 = main.indexOf("import './assets/styles/kodini-console-stage5.css'")
    expect(buttons).toBeGreaterThan(-1)
    expect(stage5).toBeGreaterThan(buttons)
  })

  it('jede Regel gilt nur in der Arbeitsfläche; nur die Variablen auch für die Unterseiten', () => {
    const body = css.replace(/\/\*[\s\S]*?\*\//g, '')
    const groups = [...body.matchAll(/(^|[{}])\s*([^{}@]+?)\s*\{/g)].map((m) => m[2] ?? '')
    expect(groups.length).toBeGreaterThan(30)
    for (const group of groups) {
      for (const selector of splitSelectors(group)) {
        // Regeln nur in der Arbeitsfläche; allein die Variablenblöcke gelten auch für die Unterseiten
        expect(selector.replace(/\s+/g, ' ').trim()).toMatch(
          /^(:root(\[data-theme='light'\]|:not\(\[data-theme='light'\]\)) )?#app (\.app-page \.workspace\b|:is\(\.app-page \.workspace, \.faq-(page|container), \.blog-(page|container), \.articles-(page|container)\)$)/
        )
      }
    }
  })
})

describe.each([
  ['dunkel', dark],
  ['hell', light],
] as const)('Konsolen-Etappe: Kontraste im Theme %s', (_name, vars) => {
  it('Text, gedämpfter Text und Goldtext auf allen Konsolenflächen >= 4,5:1', () => {
    for (const text of ['--eq-console-text', '--eq-console-muted', '--eq-console-gold']) {
      for (const surface of [
        '--eq-console-bg',
        '--eq-screen-bg',
        '--eq-lcd-bg',
        '--eq-console-btn',
      ]) {
        expect(worst(vars[text], vars[surface]), `${text} auf ${surface}`).toBeGreaterThanOrEqual(
          4.5
        )
      }
    }
  })

  it('Schrift auf der Metallplatte >= 4,5:1', () => {
    const plate = (vars['--eq-metal-plate'] ?? '').split('linear-gradient(').at(-1)
    expect(worst(vars['--eq-plate-text'], plate)).toBeGreaterThanOrEqual(4.5)
  })

  it('Fokus und Button-Rahmen >= 3:1 gegen Konsole und Display', () => {
    for (const surface of ['--eq-console-bg', '--eq-lcd-bg', '--eq-screen-bg']) {
      expect(
        worst(vars['--eq-focus'], vars[surface]),
        `Fokus auf ${surface}`
      ).toBeGreaterThanOrEqual(3)
    }
    expect(worst(vars['--eq-console-btn-border'], vars['--eq-console-bg'])).toBeGreaterThanOrEqual(
      3
    )
  })

  it('Gefahr-Farbe auf Konsolen-Buttons >= 4,5:1', () => {
    expect(worst(vars['--eq-danger'], vars['--eq-console-btn'])).toBeGreaterThanOrEqual(4.5)
  })
})

describe('Konsolen-Etappe: Goldknöpfe', () => {
  it('dunkles Theme: dunkle Schrift erreicht in jedem Stopp 4,5:1', () => {
    for (const face of ['--eq-knob-face', '--eq-knob-face-hover']) {
      expect(worst(dark['--eq-on-knob'], dark[face]), face).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('helles Theme: weisse Schrift nur mit dunkler Kontur (Entscheidung Kodini)', () => {
    expect(light['--eq-on-knob']).toBe('#ffffff')
    expect(light['--eq-knob-contour']).toMatch(/#4a2f0a/)
    expect(light['--eq-knob-icon-contour']).toMatch(/#4a2f0a/)
    expect(contrast('#ffffff', '#4a2f0a')).toBeGreaterThanOrEqual(4.5)
  })
})
