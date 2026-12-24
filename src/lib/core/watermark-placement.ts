// src/lib/core/watermark-placement.ts
// Hält Text-Wasserzeichen an den Eck-Positionen vollständig im Bild bzw. auf
// der PDF-Seite. Die Anker (15 %/85 %) bleiben für kurze Texte unverändert;
// nur was über den Rand ragen würde, wird nach innen verschoben.

/** Mindestabstand zum Rand, Anteil der kürzeren Seite */
const TEXT_MARGIN = 0.03
/** Höhe einer Textzeile im Verhältnis zur Schriftgröße (mit Ober-/Unterlängen) */
const LINE_HEIGHT = 1.2

function clampAxis(center: number, half: number, total: number, margin: number): number {
  const min = margin + half
  const max = total - margin - half
  // Passt der Text nicht zwischen die Ränder, mittig setzen
  if (min > max) return total / 2
  return Math.min(max, Math.max(min, center))
}

/**
 * Verschiebt den Mittelpunkt eines gedrehten Textes so weit nach innen, dass
 * sein umschließendes Rechteck in der Fläche liegt.
 */
export function keepTextInside(
  anchor: { x: number; y: number },
  textWidth: number,
  fontSize: number,
  rotationDeg: number,
  areaWidth: number,
  areaHeight: number
): { x: number; y: number } {
  const rad = (rotationDeg * Math.PI) / 180
  const cos = Math.abs(Math.cos(rad))
  const sin = Math.abs(Math.sin(rad))
  const height = fontSize * LINE_HEIGHT
  const margin = Math.min(areaWidth, areaHeight) * TEXT_MARGIN

  return {
    x: clampAxis(anchor.x, (cos * textWidth + sin * height) / 2, areaWidth, margin),
    y: clampAxis(anchor.y, (sin * textWidth + cos * height) / 2, areaHeight, margin),
  }
}
