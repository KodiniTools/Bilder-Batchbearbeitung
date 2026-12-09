// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * Gefüllte Gold-Buttons sind helle Goldknöpfe (Vorbild Bildkonverter, Entscheidung
 * Kodini 2026-12-09). Dunkles Theme: dunkle Schrift, jeder Stopp >= 4,5:1.
 * Helles Theme: weisse Schrift mit dunkler Kontur; flache Flächen bleiben dunkelgold.
 */
const read = (rel: string) => readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8')
const mainCss = read('src/assets/styles/main.css')

function luminance(hex: string): number {
  const channel = (i: number): number => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}
const token = (css: string, name: string): string =>
  css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]?.trim() ?? ''
const lightBlock =
  mainCss.match(/:root\[data-theme='light'\] \{[^}]*--batch-action-fill[^}]*\}/)?.[0] ?? ''

describe('Button-Verlauf', () => {
  it.each(['--batch-action-grad', '--batch-action-grad-hover'])(
    '%s: dunkle Schrift erreicht im dunklen Theme in jedem Stopp 4,5:1',
    (name) => {
      const stops = token(mainCss, name).match(/#[0-9a-f]{6}/gi) ?? []
      expect(stops).toHaveLength(4)
      const text = token(mainCss, '--batch-on-action')
      for (const stop of stops) expect(contrast(text, stop)).toBeGreaterThanOrEqual(4.5)
    }
  )

  it('flache Goldflächen: Schrift >= 4,5:1 in beiden Themes', () => {
    expect(
      contrast(token(mainCss, '--batch-on-action'), token(mainCss, '--batch-action-fill'))
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(token(lightBlock, '--batch-on-action'), token(lightBlock, '--batch-action-fill'))
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('helles Theme: weisse Schrift auf dem Goldknopf nur mit dunkler Kontur', () => {
    expect(token(lightBlock, '--batch-on-action')).toBe('#ffffff')
    expect(token(lightBlock, '--batch-action-contour')).toMatch(/#4a2f0a/)
    expect(contrast('#ffffff', '#4a2f0a')).toBeGreaterThanOrEqual(4.5)
    const buttons = read('src/assets/styles/kodini-buttons.css')
    expect(buttons).toContain('text-shadow: var(--batch-action-contour);')
    // Jede Klasse, die den Verlauf als Fläche nutzt, steht in der Kontur-Liste
    for (const cls of [
      '.fullscreen-btn',
      '.btn-primary',
      '.hero-cta',
      '.cta-button',
      '.nav-link.primary',
      '.lang-toggle.active',
      '.upload-btn.pill-btn',
      '.confirm-btn--primary',
      '.export-btn',
    ])
      expect(buttons.slice(buttons.indexOf('Goldknöpfe · alle gefüllten Buttons'))).toContain(cls)
  })

  it('Startbutton, Upload, Export, Primär- und Nebenbuttons sowie die Sprachauswahl nutzen den Verlauf', () => {
    const fill = 'background: var(--batch-action-fill) var(--batch-action-grad);'
    for (const file of [
      'src/assets/styles/kodini-layout-stage1.css',
      'src/assets/styles/kodini-buttons.css',
      'src/assets/styles/kodini-header-stage2.css',
      'src/components/DropZone.vue',
      'src/components/ExportBar.vue',
      'src/components/editor/editor-shared.css',
    ])
      expect(read(file)).toContain(fill)
    expect(mainCss).toContain('background-image: var(--batch-action-grad) !important;')
  })

  it('Abzeichen, Punkte und Fortschritt bleiben flach', () => {
    const flat = 'background: var(--batch-action-fill);'
    expect(read('src/components/LoadingIndicator.vue')).toContain(flat)
    expect(read('src/views/BlogPage.vue')).toMatch(
      /\.section-number \{[^}]*background: var\(--batch-action-fill\);/
    )
    expect(read('src/components/BatchEditPanel.vue')).toMatch(
      /\.panel-tab__badge \{[^}]*background: var\(--batch-action-fill\);/
    )
  })
})
