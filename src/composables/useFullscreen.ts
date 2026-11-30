import { ref, onMounted, onBeforeUnmount, type Ref } from 'vue'

/**
 * Vollbild für die ganze Seite (document.documentElement) über die Fullscreen API.
 *
 * Bewusst die ganze Seite statt eines Containers: Modals rendern per Teleport
 * nach #modal-portal, Toasts und die SSI-Navigation liegen ausserhalb von
 * .app-page. Mit dem Root-Element bleibt alles sichtbar und bedienbar.
 *
 * Nicht verfügbar (Button wird ausgeblendet):
 * - iPhone-Safari (keine Fullscreen API für Elemente)
 * - iframes ohne allow="fullscreen" (fullscreenEnabled === false)
 * - Electron: dort gibt es Vollbild im Fenstermenü (F11), ein zweiter,
 *   abweichender Zustand über die API würde nur verwirren.
 */

interface WebkitDocument {
  webkitFullscreenEnabled?: boolean
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void> | void
}

interface WebkitElement {
  webkitRequestFullscreen?: () => Promise<void> | void
}

export interface UseFullscreen {
  /** API vorhanden und erlaubt (sonst Button ausblenden) */
  isSupported: boolean
  /** Seite ist gerade im Vollbild der Fullscreen API */
  isFullscreen: Readonly<Ref<boolean>>
  /** Vollbild ein/aus. Wirft nicht; liefert false, wenn der Browser ablehnt. */
  toggle: () => Promise<boolean>
}

function getDoc(): Document & WebkitDocument {
  return document as Document & WebkitDocument
}

/** Prüft die Unterstützung (Standard oder Safari-Präfix). Exportiert für Tests. */
export function detectFullscreenSupport(): boolean {
  if (typeof document === 'undefined') return false
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) return false
  const doc = getDoc()
  const root = document.documentElement as HTMLElement & WebkitElement
  if (doc.fullscreenEnabled === true && typeof root.requestFullscreen === 'function') return true
  return doc.webkitFullscreenEnabled === true && typeof root.webkitRequestFullscreen === 'function'
}

function currentFullscreenElement(): Element | null {
  const doc = getDoc()
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null
}

export function useFullscreen(): UseFullscreen {
  const isSupported = detectFullscreenSupport()
  const isFullscreen = ref(false)

  const sync = () => {
    isFullscreen.value = currentFullscreenElement() !== null
  }

  const toggle = async (): Promise<boolean> => {
    if (!isSupported) return false
    const doc = getDoc()
    try {
      if (currentFullscreenElement()) {
        if (typeof doc.exitFullscreen === 'function') await doc.exitFullscreen()
        else await doc.webkitExitFullscreen?.()
      } else {
        const root = document.documentElement as HTMLElement & WebkitElement
        if (typeof root.requestFullscreen === 'function') {
          // Navigationsleiste auf Mobilgeräten ausblenden, wo erlaubt
          await root.requestFullscreen({ navigationUI: 'hide' })
        } else {
          await root.webkitRequestFullscreen?.()
        }
      }
      return true
    } catch (error) {
      // Z. B. fehlende Nutzeraktion oder Richtlinie: Seite bleibt unverändert nutzbar
      console.warn('[Vollbild] Umschalten nicht möglich:', error)
      return false
    } finally {
      sync()
    }
  }

  onMounted(() => {
    if (!isSupported) return
    sync()
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', sync)
    document.removeEventListener('webkitfullscreenchange', sync)
    // Beim Verlassen der Arbeitsfläche (Router) kein Vollbild auf anderen Seiten zurücklassen
    if (currentFullscreenElement()) void toggle()
  })

  return { isSupported, isFullscreen, toggle }
}
