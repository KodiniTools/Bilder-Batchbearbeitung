import { describe, expect, it } from 'vitest'
import { ImageProcessor } from '@/lib/core/image-processor'
import { defaultWatermark, type WatermarkSettings } from '@/lib/core/types'
import { keepTextInside } from '@/lib/core/watermark-placement'

const W = 830
const H = 623

/** Umschließendes Rechteck aller nicht schwarzen Pixel */
function inkBounds(position: WatermarkSettings['position'], extra: Partial<WatermarkSettings>) {
  const source = document.createElement('canvas')
  source.width = W
  source.height = H
  const sctx = source.getContext('2d')!
  sctx.fillStyle = '#000'
  sctx.fillRect(0, 0, W, H)

  const out = ImageProcessor.getCanvasWithWatermark(source, {
    ...defaultWatermark,
    enabled: true,
    text: 'MEINE MARKE',
    color: '#ffffff',
    opacity: 100,
    rotation: 0,
    fontSize: 70,
    position,
    ...extra,
  })
  const { data } = out.getContext('2d')!.getImageData(0, 0, W, H)
  const box = { left: W, top: H, right: 0, bottom: 0 }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4] > 40) {
        box.left = Math.min(box.left, x)
        box.right = Math.max(box.right, x)
        box.top = Math.min(box.top, y)
        box.bottom = Math.max(box.bottom, y)
      }
    }
  }
  return box
}

describe('Text-Wasserzeichen in den Ecken', () => {
  const corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const

  for (const position of corners) {
    for (const rotation of [0, -30, 90]) {
      it(`${position} bei ${rotation} Grad bleibt vollständig im Bild`, () => {
        const box = inkBounds(position, { rotation })
        expect(box.left).toBeGreaterThan(0)
        expect(box.top).toBeGreaterThan(0)
        expect(box.right).toBeLessThan(W - 1)
        expect(box.bottom).toBeLessThan(H - 1)
      })
    }
  }

  it('lässt kurze Texte am bisherigen Anker', () => {
    const anchor = { x: W * 0.85, y: H * 0.9 }
    expect(keepTextInside(anchor, 100, 30, 0, W, H)).toEqual(anchor)
  })

  it('setzt überbreite Texte mittig', () => {
    expect(keepTextInside({ x: W * 0.15, y: H * 0.1 }, W * 2, 30, 0, W, H).x).toBe(W / 2)
  })
})
