// src/lib/core/batch-diff.ts
// Hilfen für die Stapelbearbeitung: Nur geänderte Werte auf die Auswahl
// übertragen, damit abweichende Einstellungen einzelner Bilder erhalten bleiben.

/**
 * Schlüssel, deren Wert sich zwischen `previous` und `current` unterscheidet,
 * als Teilobjekt mit den neuen Werten. Leeres Objekt, wenn nichts geändert ist.
 */
export function changedValues<T extends object>(current: T, previous: T): Partial<T> {
  const out: Partial<T> = {}
  for (const key of Object.keys(current) as Array<keyof T>) {
    if (current[key] !== previous[key]) out[key] = current[key]
  }
  return out
}

/**
 * Startwerte des Panels aus dem ersten ausgewählten Bild (Reihenfolge im Raster),
 * ergänzt um Standardwerte für fehlende Felder. Ohne Bild: Standardwerte.
 */
export function initialPanelValues<T extends object>(
  source: Partial<T> | undefined,
  defaults: T
): T {
  return { ...defaults, ...(source ?? {}) }
}
