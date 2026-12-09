import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import de from '@/locales/de.json'
import SliderRow from '@/components/SliderRow.vue'
import BatchEditPanel from '@/components/BatchEditPanel.vue'
import StatusBar from '@/components/StatusBar.vue'
import { useImageStore } from '@/stores/imageStore'
import type { ImageObject } from '@/lib/core/types'

/**
 * Etappe 5 (Konsolen-Look): Barrierefreiheit der Arbeitsfläche.
 * Reiter nach WAI-ARIA, Namen der Icon-Werkzeuge, Füllung der Reglerspur.
 */
const i18n = createI18n({ legacy: false, locale: 'de', messages: { de } })

describe('SliderRow: Füllung der Spur', () => {
  type Props = { modelValue: number; min: number; max: number; default?: number }
  const fill = (props: Props) => {
    const input = mount(SliderRow, { props: { label: 'X', ...props } }).find('input[type=range]')
    const style = input.attributes('style') ?? ''
    return [
      style.match(/--slider-fill-start:\s*([\d.]+)%/)?.[1],
      style.match(/--slider-fill-end:\s*([\d.]+)%/)?.[1],
    ].map(Number)
  }

  it('füllt vom Standardwert bis zum Wert', () => {
    expect(fill({ modelValue: 120, min: 0, max: 200, default: 100 })).toEqual([50, 60])
    expect(fill({ modelValue: 80, min: 0, max: 200, default: 100 })).toEqual([40, 50])
  })

  it('füllt bei Bereichen um null ohne Standardwert ab null', () => {
    expect(fill({ modelValue: -50, min: -100, max: 100 })).toEqual([25, 50])
  })

  it('bleibt leer, wenn der Wert dem Standardwert entspricht', () => {
    const [start, end] = fill({ modelValue: 0, min: 0, max: 100, default: 0 })
    expect(start).toBe(end)
  })
})

describe('BatchEditPanel: Reiter per Tastatur', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('Pfeiltasten, Pos1 und Ende wechseln den Reiter; nur der aktive ist fokussierbar', async () => {
    const wrapper = mount(BatchEditPanel, {
      props: { isOpen: true },
      attachTo: document.body,
      global: { plugins: [i18n], stubs: { transition: false } },
    })
    const tabs = () => wrapper.findAll('[role=tab]')
    const selected = () => tabs().findIndex((t) => t.attributes('aria-selected') === 'true')

    expect(wrapper.find('[role=tablist]').attributes('aria-label')).toBe('Stapelbearbeitung')
    expect(tabs().map((t) => t.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])

    await tabs()[0]?.trigger('keydown', { key: 'ArrowRight' })
    expect(selected()).toBe(1)
    expect(document.activeElement?.id).toBe('batch-tab-transforms')

    await tabs()[1]?.trigger('keydown', { key: 'End' })
    expect(selected()).toBe(3)

    await tabs()[3]?.trigger('keydown', { key: 'ArrowRight' })
    expect(selected()).toBe(0)

    await tabs()[0]?.trigger('keydown', { key: 'ArrowLeft' })
    expect(selected()).toBe(3)
    expect(tabs().map((t) => t.attributes('tabindex'))).toEqual(['-1', '-1', '-1', '0'])
    wrapper.unmount()
  })
})

describe('StatusBar: Icon-Werkzeuge haben einen Namen', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    useImageStore().images = [{ id: 'a', selected: true } as unknown as ImageObject]
  })

  it('jeder Werkzeug-Button trägt ein aria-label', () => {
    const wrapper = mount(StatusBar, { global: { plugins: [i18n] } })
    const buttons = wrapper.findAll('button.tool-btn')
    expect(buttons.length).toBeGreaterThan(10)
    for (const button of buttons) expect(button.attributes('aria-label')).toBeTruthy()
  })
})
