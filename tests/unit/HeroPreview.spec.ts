import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import de from '@/locales/de.json'
import en from '@/locales/en.json'
import HeroPreview from '@/components/landing/HeroPreview.vue'

function mountPreview(locale: 'de' | 'en' = 'de') {
  const i18n = createI18n({ legacy: false, locale, messages: { de, en } })
  return mount(HeroPreview, { global: { plugins: [i18n] } })
}

describe('HeroPreview', () => {
  let play: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('zeigt das Video stumm, als Schleife und mit Poster im Browserfenster', () => {
    const wrapper = mountPreview()
    const video = wrapper.get('video')
    expect(video.attributes('src')).toMatch(/bilderserie-hero.*\.mp4/)
    expect(video.attributes('poster')).toMatch(/bilderserie-hero-poster.*\.webp/)
    expect(video.attributes()).toHaveProperty('loop')
    expect(video.attributes()).toHaveProperty('playsinline')
    expect(video.element.muted).toBe(true)
    expect(play).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('nimmt auf der englischen Seite die englische Videofassung', () => {
    const wrapper = mountPreview('en')
    const video = wrapper.get('video')
    expect(video.attributes('src')).toMatch(/bilderserie-hero-en.*\.mp4/)
    expect(video.attributes('poster')).toMatch(/bilderserie-hero-poster-en.*\.webp/)
    wrapper.unmount()
  })

  it('startet bei reduzierter Bewegung nicht von selbst', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = mountPreview()
    expect(play).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('hält das Video über den Knopf an und startet es wieder', async () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const wrapper = mountPreview()
    const button = wrapper.get('button')
    await wrapper.get('video').trigger('play')
    expect(button.attributes('aria-label')).toBe(de.landing.hero.previewPause)
    await button.trigger('click')
    expect(pause).toHaveBeenCalledOnce()
    await wrapper.get('video').trigger('pause')
    await button.trigger('click')
    expect(play).toHaveBeenCalledTimes(2)
    wrapper.unmount()
  })

  it('beschriftet das Video in der gewählten Sprache', () => {
    const wrapper = mountPreview('en')
    expect(wrapper.get('video').attributes('aria-label')).toBe(en.landing.hero.previewAlt)
    wrapper.unmount()
  })
})
