import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { detectFullscreenSupport, useFullscreen } from '@/composables/useFullscreen'

type Mutable = Record<string, unknown>
const doc = document as unknown as Mutable
const root = document.documentElement as unknown as Mutable

/** Fullscreen API simulieren; liefert Spione für request/exit. */
function installApi(enabled = true) {
  let current: Element | null = null
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: enabled })
  Object.defineProperty(document, 'fullscreenElement', {
    configurable: true,
    get: () => current,
  })
  const request = vi.fn(async () => {
    current = document.documentElement
    document.dispatchEvent(new Event('fullscreenchange'))
  })
  const exit = vi.fn(async () => {
    current = null
    document.dispatchEvent(new Event('fullscreenchange'))
  })
  root.requestFullscreen = request
  doc.exitFullscreen = exit
  return { request, exit, setCurrent: (el: Element | null) => (current = el) }
}

function mountHarness() {
  let api!: ReturnType<typeof useFullscreen>
  const wrapper = mount(
    defineComponent({
      setup() {
        api = useFullscreen()
        return () => h('div')
      },
    })
  )
  return { wrapper, api: () => api }
}

afterEach(() => {
  delete doc.fullscreenEnabled
  delete doc.fullscreenElement
  delete doc.exitFullscreen
  delete root.requestFullscreen
  delete (window as unknown as Mutable).electronAPI
})

describe('useFullscreen', () => {
  it('erkennt fehlende API (z. B. iPhone-Safari) als nicht unterstützt', () => {
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: undefined })
    delete root.requestFullscreen
    expect(detectFullscreenSupport()).toBe(false)
  })

  it('ist im iframe ohne Erlaubnis (fullscreenEnabled=false) nicht verfügbar', () => {
    installApi(false)
    expect(detectFullscreenSupport()).toBe(false)
  })

  it('ist in Electron ausgeblendet (Vollbild über das Fenstermenü)', () => {
    installApi()
    ;(window as unknown as Mutable).electronAPI = { isElectron: true }
    expect(detectFullscreenSupport()).toBe(false)
  })

  it('nutzt das Safari-Präfix, wenn die Standard-API fehlt', () => {
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: undefined })
    delete root.requestFullscreen
    doc.webkitFullscreenEnabled = true
    root.webkitRequestFullscreen = vi.fn()
    try {
      expect(detectFullscreenSupport()).toBe(true)
    } finally {
      delete doc.webkitFullscreenEnabled
      delete root.webkitRequestFullscreen
    }
  })

  it('schaltet die ganze Seite ein und aus und folgt fullscreenchange', async () => {
    const { request, exit, setCurrent } = installApi()
    const { wrapper, api } = mountHarness()

    expect(api().isSupported).toBe(true)
    expect(await api().toggle()).toBe(true)
    expect(request).toHaveBeenCalledTimes(1)
    expect(api().isFullscreen.value).toBe(true)

    // Verlassen per Esc/Browser: nur das Ereignis kommt an
    setCurrent(null)
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(api().isFullscreen.value).toBe(false)

    await api().toggle()
    await api().toggle()
    expect(exit).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('bleibt bei Ablehnung durch den Browser ohne Fehler im Normalmodus', async () => {
    const { request } = installApi()
    request.mockRejectedValueOnce(new TypeError('not allowed'))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { wrapper, api } = mountHarness()

    expect(await api().toggle()).toBe(false)
    expect(api().isFullscreen.value).toBe(false)
    expect(warn).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('verlässt das Vollbild beim Verlassen der Arbeitsfläche', async () => {
    const { exit } = installApi()
    const { wrapper, api } = mountHarness()
    await api().toggle()
    wrapper.unmount()
    await Promise.resolve()
    expect(exit).toHaveBeenCalledTimes(1)
  })
})
