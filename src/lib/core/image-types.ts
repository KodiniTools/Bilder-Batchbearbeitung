// src/lib/core/image-types.ts
// Gemeinsame Typerkennung für importierte Bilddateien (Dateiauswahl, Drag & Drop, ZIP).

/** Unterstützte Bildendungen → MIME-Typ (Formate, die der Canvas-Import lädt). */
export const IMAGE_EXTENSION_TYPES: Readonly<Record<string, string>> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  avif: 'image/avif',
}

/**
 * accept-Wert für Bild-Dateiauswahlen. `.avif` steht zusätzlich zu `image/*`,
 * weil Windows ohne AV1-Erweiterung AVIF-Dateien nicht zu `image/*` zählt und
 * der Dateidialog sie sonst ausblendet.
 */
export const IMAGE_ACCEPT = 'image/*,.avif'

/** MIME-Typ anhand der Dateiendung oder null. */
export function imageTypeFromName(name: string): string | null {
  const dot = name.lastIndexOf('.')
  if (dot <= 0) return null
  return IMAGE_EXTENSION_TYPES[name.slice(dot + 1).toLowerCase()] ?? null
}

/**
 * MIME-Typ einer Bilddatei: der gemeldete Typ, sonst die Endung.
 * Manche Systeme melden für AVIF einen leeren oder generischen Typ.
 */
export function resolveImageType(file: Pick<File, 'name' | 'type'>): string | null {
  if (file.type.startsWith('image/')) return file.type
  return imageTypeFromName(file.name)
}

/** Liefert die Datei mit korrektem MIME-Typ (unverändert, wenn er bereits stimmt) oder null. */
export function normalizeImageFile(file: File): File | null {
  const type = resolveImageType(file)
  if (!type) return null
  if (type === file.type) return file
  return new File([file], file.name, { type, lastModified: file.lastModified })
}

/** Systemdateien aus Ordnern (macOS, Windows), die beim Import still übergangen werden. */
const IGNORED_FILE_NAMES = new Set(['thumbs.db', 'desktop.ini', 'ehthumbs.db'])

/** true für versteckte Dateien und Systemdateien, die keine Meldung verdienen. */
export function isIgnorableFile(name: string): boolean {
  const base = name.split(/[\\/]/).pop() ?? name
  return base.startsWith('.') || IGNORED_FILE_NAMES.has(base.toLowerCase())
}

/** Kurze Namensliste für Meldungen: höchstens `max` Namen, danach „…“. */
export function summarizeFileNames(names: readonly string[], max = 3): string {
  const shown = names.slice(0, max).join(', ')
  return names.length > max ? `${shown} …` : shown
}

/**
 * Dateiname für den Export: hängt die Endung des Zielformats an den Basisnamen.
 * Nur eine bereits vorhandene Bildendung (z. B. „foto.png“) wird ersetzt;
 * Punkte im Namen („urlaub.2024“, „v1.2“) bleiben erhalten.
 */
export function exportFileName(baseName: string, format: string): string {
  const stem = imageTypeFromName(baseName) ? baseName.slice(0, baseName.lastIndexOf('.')) : baseName
  return `${stem}.${format}`
}

/** Freier Dateiname in einem Archiv: bei Gleichstand „name-2.ext“, „name-3.ext“ … */
export function uniqueFileName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name)
    return name
  }
  const dot = name.lastIndexOf('.')
  const stem = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot) : ''
  for (let n = 2; ; n++) {
    const candidate = `${stem}-${n}${ext}`
    if (!used.has(candidate)) {
      used.add(candidate)
      return candidate
    }
  }
}
