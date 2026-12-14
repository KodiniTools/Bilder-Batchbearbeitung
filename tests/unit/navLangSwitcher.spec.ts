/**
 * Der Sprachumschalter der globalen Navigation (.global-nav-lang-*) wird nur zentral im
 * SSI-Partial gestylt (KodiniTools/Kodinitools-Home: src/styles/nav-lang-switcher.css,
 * Hellgold hell/dunkel). Das Tool darf ihn nicht überschreiben, sonst weicht er nach dem
 * nächsten Deploy wieder ab. Erlaubt bleiben Ausnahmen wie `:not(.global-nav-lang-btn)`.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = resolve('.')
const SCAN = ['src', 'index.html', 'public']
const SKIP = new Set(['node_modules', 'dist', '.git', 'tests', '__tests__', 'e2e', 'coverage'])
const STYLE_EXT = new Set(['.css', '.scss', '.sass', '.less'])
const MARKUP_EXT = new Set(['.vue', '.html', '.astro'])

function walk(path: string): string[] {
  let st
  try {
    st = statSync(path)
  } catch {
    return []
  }
  if (st.isFile()) return [path]
  return readdirSync(path)
    .filter((name) => !SKIP.has(name))
    .flatMap((name) => walk(join(path, name)))
}

function styleOf(file: string): string {
  const text = readFileSync(file, 'utf-8')
  const ext = extname(file)
  if (STYLE_EXT.has(ext)) return text
  if (MARKUP_EXT.has(ext))
    return [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')
  return ''
}

describe('Sprachumschalter der globalen Navigation', () => {
  it('wird im Tool nicht gestylt (zentrale Regeln im Home-Partial)', () => {
    const offenders: string[] = []
    for (const file of SCAN.flatMap((p) => walk(resolve(ROOT, p)))) {
      const css = styleOf(file)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/:not\(\s*\.global-nav-lang-[\w-]+\s*\)/g, '')
      if (/\.global-nav-lang-|\[class[*^~|$]?=['"]?[^\]]*lang-(btn|switcher)/.test(css)) {
        offenders.push(relative(ROOT, file))
      }
    }
    expect(offenders).toEqual([])
  })
})
