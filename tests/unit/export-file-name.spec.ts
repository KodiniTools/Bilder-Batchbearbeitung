import { describe, it, expect } from 'vitest'
import {
  exportFileName,
  isIgnorableFile,
  summarizeFileNames,
  uniqueFileName,
} from '@/lib/core/image-types'

describe('exportFileName', () => {
  it('hängt die Endung an, Punkte im Namen bleiben erhalten', () => {
    expect(exportFileName('urlaub.2024', 'png')).toBe('urlaub.2024.png')
    expect(exportFileName('v1.2-final', 'webp')).toBe('v1.2-final.webp')
    expect(exportFileName('bild', 'jpg')).toBe('bild.jpg')
  })

  it('ersetzt nur eine vorhandene Bildendung', () => {
    expect(exportFileName('foto.png', 'jpg')).toBe('foto.jpg')
    expect(exportFileName('scan.2024.JPEG', 'webp')).toBe('scan.2024.webp')
  })
})

describe('uniqueFileName', () => {
  it('nummeriert doppelte Namen fortlaufend', () => {
    const used = new Set<string>()
    expect(uniqueFileName('bild.png', used)).toBe('bild.png')
    expect(uniqueFileName('bild.png', used)).toBe('bild-2.png')
    expect(uniqueFileName('bild.png', used)).toBe('bild-3.png')
    expect(uniqueFileName('bild-2.png', used)).toBe('bild-2-2.png')
    expect(uniqueFileName('ohne', used)).toBe('ohne')
    expect(uniqueFileName('ohne', used)).toBe('ohne-2')
  })
})

describe('isIgnorableFile', () => {
  it('übergeht versteckte und Systemdateien', () => {
    expect(isIgnorableFile('.DS_Store')).toBe(true)
    expect(isIgnorableFile('Thumbs.db')).toBe(true)
    expect(isIgnorableFile('fotos/desktop.ini')).toBe(true)
    expect(isIgnorableFile('IMG_0001.HEIC')).toBe(false)
    expect(isIgnorableFile('scan.tiff')).toBe(false)
  })
})

describe('summarizeFileNames', () => {
  it('zeigt höchstens drei Namen', () => {
    expect(summarizeFileNames(['a.heic'])).toBe('a.heic')
    expect(summarizeFileNames(['a', 'b', 'c'])).toBe('a, b, c')
    expect(summarizeFileNames(['a', 'b', 'c', 'd'])).toBe('a, b, c …')
  })
})
