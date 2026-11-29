import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useImageStore } from '@/stores/imageStore'
import { defaultResizeSpec } from '@/lib/core/resize-modes'
import { defaultFilters, defaultTransforms, defaultWatermark } from '@/lib/core/types'

async function pngFile(name: string, width: number, height: number): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('kein 2D-Kontext')
  ctx.fillStyle = '#3366cc'
  ctx.fillRect(0, 0, width, height)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png')
  )
  return new File([blob], name, { type: 'image/png' })
}

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('addImages', () => {
  it('meldet Dateien, die nicht dekodiert werden konnten', async () => {
    const store = useImageStore()
    const broken = new File([new Uint8Array([1, 2, 3, 4])], 'kaputt.heic', { type: 'image/heic' })
    const failed = await store.addImages([await pngFile('ok.png', 20, 10), broken])
    expect(failed).toEqual(['kaputt.heic'])
    expect(store.images.map((img) => img.file.name)).toEqual(['ok.png'])
  })
})

describe('resetSelectedImages', () => {
  it('setzt Pixel, Filter, Rahmen und Wasserzeichen zurück, Name und Kommentar bleiben', async () => {
    const store = useImageStore()
    await store.addImages([await pngFile('bild.png', 40, 20)])
    store.selectAllImages()
    const img = store.images[0]
    await store.resizeSelectedImages({ ...defaultResizeSpec, mode: 'percent', percent: 50 })
    store.applyFiltersToSelectedImages({ brightness: 150 })
    store.applyTransformsToSelectedImages({ borderWidth: 10 })
    store.applyWatermarkToSelectedImages({ enabled: true, text: '©' })
    img.outputName = 'neu'
    img.comment = 'Notiz'

    store.resetSelectedImages()

    expect([img.canvas.width, img.canvas.height]).toEqual([40, 20])
    expect(img.filters).toEqual(defaultFilters)
    expect(img.transforms).toEqual(defaultTransforms)
    expect(img.watermark).toEqual(defaultWatermark)
    expect(img.outputName).toBe('neu')
    expect(img.comment).toBe('Notiz')
  })
})
