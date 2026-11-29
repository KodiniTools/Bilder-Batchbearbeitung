// src/stores/imageStore.ts
import { defineStore } from 'pinia'
import { ref, computed, reactive, watch } from 'vue'
import type {
  ImageObject,
  ImageFilters,
  ImageTransforms,
  WatermarkSettings,
} from '@/lib/core/types'
import { defaultFilters, defaultTransforms, defaultWatermark } from '@/lib/core/types'
import { ImageProcessor } from '@/lib/core/image-processor'
import { computeResizeTarget, type ResizeSpec } from '@/lib/core/resize-modes'
import { buildRenameNames, toRenameItem } from '@/lib/core/rename-pattern'
import { useImageWorker } from '@/composables/useImageWorker'
import { createImageHistory } from './imageHistory'
import { SessionStore, isSessionStorageSupported, loadSession } from '@/lib/core/session-store'
import { parseSearchQuery, matchesSearchTerms } from '@/utils/search'

const { processBatch, processCanvas, supported: workerSupported } = useImageWorker()

export type GridSize = 'small' | 'medium' | 'large'

export const useImageStore = defineStore('images', () => {
  // State
  const images = ref<ImageObject[]>([])
  const currentImageIndex = ref(0)
  const resizeProgress = reactive({ active: false, current: 0, total: 0 })
  const cropProgress = reactive({ active: false, current: 0, total: 0 })

  // Anzeigegröße der Bildkacheln im Grid (klein / mittel / groß), persistiert
  const savedGridSize = (
    typeof localStorage !== 'undefined' ? localStorage.getItem('gridSize') : null
  ) as GridSize | null
  const gridSize = ref<GridSize>(
    savedGridSize === 'small' || savedGridSize === 'medium' || savedGridSize === 'large'
      ? savedGridSize
      : 'medium'
  )
  function setGridSize(size: GridSize) {
    gridSize.value = size
    try {
      localStorage.setItem('gridSize', size)
    } catch {
      /* localStorage nicht verfügbar – Auswahl gilt nur für die Sitzung */
    }
  }

  // Suche im Bildergrid (nur Anzeige-Filter, beeinflusst keine Auswahl)
  const searchQuery = ref('')
  function setSearchQuery(query: string) {
    searchQuery.value = query
  }
  // Ohne Bilder keinen Suchbegriff behalten – sonst wären neu geladene
  // Bilder unerwartet ausgeblendet.
  watch(
    () => images.value.length,
    (count) => {
      if (count === 0) searchQuery.value = ''
    }
  )

  // Globale Undo/Redo-Historie
  const history = createImageHistory(images)

  // ── Sitzung sichern (IndexedDB) ──────────────────────────────────────────
  // Gespeichert wird erst, nachdem restoreSession() gelaufen ist – sonst würde
  // ein früher leerer Stand die gesicherte Serie überschreiben.
  const sessionStore = new SessionStore()
  const SESSION_SAVE_DELAY_MS = 800
  let sessionPersistence = false
  let sessionSaveTimer: ReturnType<typeof setTimeout> | null = null
  /** true, sobald ein Speichern scheiterte (z. B. Speicherkontingent voll) */
  const sessionSaveFailed = ref(false)

  function scheduleSessionSave(): void {
    if (!sessionPersistence) return
    if (sessionSaveTimer) clearTimeout(sessionSaveTimer)
    sessionSaveTimer = setTimeout(() => void flushSessionSave(), SESSION_SAVE_DELAY_MS)
  }

  async function flushSessionSave(): Promise<void> {
    if (sessionSaveTimer) {
      clearTimeout(sessionSaveTimer)
      sessionSaveTimer = null
    }
    if (!sessionPersistence) return
    try {
      if (images.value.length === 0) await sessionStore.clear()
      else await sessionStore.save(images.value)
      sessionSaveFailed.value = false
    } catch (err) {
      console.warn('[Session] Speichern fehlgeschlagen:', err)
      sessionSaveFailed.value = true
    }
  }

  // Jede Änderung am Bildbestand läuft über history.commit/undo/redo/reset;
  // die Auswahl ändert sich ohne Commit und wird separat beobachtet.
  watch(history.version, scheduleSessionSave)
  watch(() => images.value.map((img) => img.selected).join(), scheduleSessionSave)

  function handlePageHide(): void {
    if (sessionSaveTimer) void flushSessionSave()
  }

  /**
   * Stellt eine gesicherte Serie wieder her (vor bereits geladenen Bildern)
   * und aktiviert danach das automatische Sichern. Einmal pro App-Start.
   */
  async function restoreSession(): Promise<{ restored: number; failed: number }> {
    if (sessionPersistence || !isSessionStorageSupported()) return { restored: 0, failed: 0 }
    let result = { restored: 0, failed: 0 }
    try {
      const loaded = await loadSession()
      if (loaded) {
        sessionStore.markSaved(loaded.metas)
        images.value = [...loaded.images, ...images.value]
        history.reset()
        result = { restored: loaded.images.length, failed: loaded.failed }
      }
    } catch (err) {
      console.warn('[Session] Wiederherstellen fehlgeschlagen:', err)
    }
    sessionPersistence = true
    window.addEventListener('pagehide', handlePageHide)
    // Bilder, die während des Ladens hinzukamen, und verworfene Einträge abgleichen
    scheduleSessionSave()
    return result
  }

  // Getters
  const imageCount = computed(() => images.value.length)
  const selectedCount = computed(() => images.value.filter((img) => img.selected).length)
  const selectedImages = computed(() => images.value.filter((img) => img.selected))
  const hasImages = computed(() => images.value.length > 0)
  const hasSelection = computed(() => selectedCount.value > 0)
  const searchTerms = computed(() => parseSearchQuery(searchQuery.value))
  const isSearchActive = computed(() => searchTerms.value.length > 0)
  /** Bilder, deren (umbenannter oder ursprünglicher) Dateiname zur Suche passt. */
  const filteredImages = computed(() => {
    if (!isSearchActive.value) return images.value
    return images.value.filter((img) =>
      matchesSearchTerms(`${img.outputName} ${img.file.name}`, searchTerms.value)
    )
  })

  // Actions
  async function addImage(file: File): Promise<ImageObject | null> {
    try {
      const imageObj = await ImageProcessor.processFile(file)
      if (imageObj) {
        images.value.push(imageObj)
        currentImageIndex.value++
      }
      return imageObj
    } catch (error) {
      console.error('Fehler beim Hinzufügen des Bildes:', error)
      throw error
    }
  }

  /**
   * Lädt mehrere Dateien. Fehler einzelner Dateien brechen den Import nicht ab.
   * @returns Namen der Dateien, die nicht geladen werden konnten (z. B. HEIC
   *   in Browsern ohne Dekoder oder beschädigte Dateien)
   */
  async function addImages(files: File[]): Promise<string[]> {
    const failed: string[] = []
    const promises = files.map((file) =>
      addImage(file).catch((err) => {
        console.error(`Fehler bei Datei ${file.name}:`, err)
        failed.push(file.name)
        return null
      })
    )
    await Promise.all(promises)
    history.commit()
    return failed
  }

  function removeImage(id: string): void {
    const index = images.value.findIndex((img) => img.id === id)
    if (index !== -1) {
      images.value.splice(index, 1)
      history.commit()
    }
  }

  function removeSelectedImages(): void {
    if (!images.value.some((img) => img.selected)) return
    images.value = images.value.filter((img) => !img.selected)
    history.commit()
  }

  function toggleImageSelection(id: string): void {
    const image = images.value.find((img) => img.id === id)
    if (image) {
      image.selected = !image.selected
    }
  }

  function selectAllImages(): void {
    const allSelected = images.value.every((img) => img.selected)
    images.value.forEach((img) => {
      img.selected = !allSelected
    })
  }

  /** Alle aktuellen Suchtreffer zusätzlich zur bestehenden Auswahl auswählen. */
  function selectFilteredImages(): void {
    filteredImages.value.forEach((img) => {
      img.selected = true
    })
  }

  function deselectAllImages(): void {
    images.value.forEach((img) => {
      img.selected = false
    })
  }

  function getImageById(id: string): ImageObject | undefined {
    return images.value.find((img) => img.id === id)
  }

  function updateImageName(id: string, newName: string): void {
    const image = images.value.find((img) => img.id === id)
    if (image) {
      image.outputName = ImageProcessor.safeBaseName(newName)
      history.commit()
    }
  }

  function updateImage(updatedImage: ImageObject): void {
    const index = images.value.findIndex((img) => img.id === updatedImage.id)
    if (index > -1) {
      // Version erhöhen, damit Canvas-Änderungen (z.B. aus dem Editor) für Vue
      // und für die Undo/Redo-Historie eindeutig als Änderung erkennbar sind.
      updatedImage.version = (updatedImage.version ?? 0) + 1
      // Trigger reactivity by replacing the array element
      // This ensures Vue detects the change
      images.value.splice(index, 1, updatedImage)
      history.commit()
    }
  }

  function clearAllImages(): void {
    if (images.value.length === 0) return
    images.value = []
    currentImageIndex.value = 0
    history.commit()
  }

  // Drag & Drop: Bild von einem Index zu einem anderen verschieben
  function moveImage(fromIndex: number, toIndex: number): void {
    if (fromIndex < 0 || fromIndex >= images.value.length) return
    if (toIndex < 0 || toIndex >= images.value.length) return
    if (fromIndex === toIndex) return

    const [movedImage] = images.value.splice(fromIndex, 1)
    images.value.splice(toIndex, 0, movedImage)
    history.commit()
  }

  // Triggert Vue-Reaktivität für betroffene Bilder nach Worker-Update.
  // Nötig weil HTMLCanvasElement kein reaktives Objekt ist — putImageData() ist
  // für Vue unsichtbar. Ein splice() mit demselben Objekt löst den Re-Render aus.
  function notifyImagesUpdated(ids: Set<string>): void {
    images.value.forEach((img, i) => {
      if (ids.has(img.id)) {
        img.version = (img.version ?? 0) + 1
        images.value.splice(i, 1, img)
      }
    })
  }

  // Batch-Rotation für alle ausgewählten Bilder
  async function rotateSelectedImages(degrees: number): Promise<void> {
    const selected = images.value.filter((img) => img.selected)
    const ids = new Set(selected.map((img) => img.id))
    const workerOk =
      workerSupported &&
      (await processBatch(
        selected.map((img) => img.canvas),
        'rotate',
        {
          degrees: degrees as 90 | -90 | 180,
        }
      ))
    if (!workerOk) {
      selected.forEach((img) => ImageProcessor.rotateImage(img, degrees))
    }
    notifyImagesUpdated(ids)
    history.commit()
  }

  // Batch-Flip für alle ausgewählten Bilder
  async function flipSelectedImages(direction: 'horizontal' | 'vertical'): Promise<void> {
    const selected = images.value.filter((img) => img.selected)
    const ids = new Set(selected.map((img) => img.id))
    const workerOk =
      workerSupported &&
      (await processBatch(
        selected.map((img) => img.canvas),
        'flip',
        { direction }
      ))
    if (!workerOk) {
      selected.forEach((img) => ImageProcessor.flipImage(img, direction))
    }
    notifyImagesUpdated(ids)
    history.commit()
  }

  // Batch-Zuschneiden auf Seitenverhältnis für alle ausgewählten Bilder
  async function cropSelectedImagesToAspectRatio(aspectRatio: number): Promise<void> {
    const selected = images.value.filter((img) => img.selected)
    const ids = new Set(selected.map((img) => img.id))
    let workerOk = false

    cropProgress.active = true
    cropProgress.current = 0
    cropProgress.total = selected.length

    if (workerSupported) {
      const results = await Promise.all(
        selected.map(async (img) => {
          const result = await processCanvas(img.canvas, 'crop', { aspectRatio })
          cropProgress.current++
          return result
        })
      )
      workerOk = results.every(Boolean)
    }

    if (!workerOk) {
      cropProgress.current = 0
      for (const img of selected) {
        ImageProcessor.cropToAspectRatio(img, aspectRatio)
        cropProgress.current++
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
    }

    notifyImagesUpdated(ids)
    cropProgress.active = false
    history.commit()
  }

  // Alle Bearbeitungen der ausgewählten Bilder rückgängig machen
  function resetSelectedImages(): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      ImageProcessor.resetToOriginal(img)
      // „Alle Bearbeitungen": auch Filter, Rahmen/Schatten und Wasserzeichen.
      // Name und Kommentar bleiben erhalten.
      img.filters = { ...defaultFilters }
      img.transforms = { ...defaultTransforms }
      img.watermark = { ...defaultWatermark }
    })
    // Canvas wurde destruktiv zurückgesetzt → version erhöhen, damit die
    // Historie die Pixel-Änderung erfasst und die Vorschau neu rendert.
    notifyImagesUpdated(new Set(selected.map((img) => img.id)))
    history.commit()
  }

  // Batch-Filter für alle ausgewählten Bilder anwenden
  function applyFiltersToSelectedImages(filters: Partial<ImageFilters>): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      if (!img.filters) {
        img.filters = { ...defaultFilters }
      }
      img.filters = { ...img.filters, ...filters }
    })
    // Slider-Bewegungen zu einem Undo-Schritt zusammenfassen.
    history.commit('filters')
  }

  // Filter für alle ausgewählten Bilder zurücksetzen
  function resetFiltersForSelectedImages(): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      img.filters = { ...defaultFilters }
    })
    // Panel-„Zurücksetzen" ruft Filter/Transforms/Wasserzeichen nacheinander
    // auf → über gemeinsamen Key zu einem Undo-Schritt zusammenfassen.
    history.commit('panel-reset')
  }

  // Batch-Transforms für alle ausgewählten Bilder anwenden
  function applyTransformsToSelectedImages(transforms: Partial<ImageTransforms>): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      if (!img.transforms) {
        img.transforms = { ...defaultTransforms }
      }
      img.transforms = { ...img.transforms, ...transforms }
    })
    history.commit('transforms')
  }

  // Transforms für alle ausgewählten Bilder zurücksetzen
  function resetTransformsForSelectedImages(): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      img.transforms = { ...defaultTransforms }
    })
    history.commit('panel-reset')
  }

  /**
   * Batch-Umbenennung für alle ausgewählten Bilder (Reihenfolge wie im Grid).
   * `baseName` ist ein Basisname (→ Name-1, Name-2 …) oder ein Muster mit
   * Platzhaltern wie {name}_{n:000}_{date}; `exifDates` liefert die
   * Aufnahmedaten für {date} (sonst Dateidatum).
   */
  function batchRenameSelectedImages(
    baseName: string,
    startNumber: number = 1,
    separator: string = '_',
    lowercase: boolean = false,
    exifDates?: ReadonlyMap<string, Date | null>
  ): number {
    const selectedInOrder = images.value.filter((img) => img.selected)

    if (selectedInOrder.length === 0) return 0

    const names = buildRenameNames(
      baseName,
      selectedInOrder.map((img) => toRenameItem(img, exifDates?.get(img.id))),
      { startNumber, separator, lowercase }
    )
    selectedInOrder.forEach((img, index) => {
      img.outputName = names[index]
    })

    history.commit()
    return selectedInOrder.length
  }

  /**
   * Batch-Größenänderung für alle ausgewählten Bilder.
   * Bilder, die der Modus unverändert lässt (z. B. „nicht vergrößern“),
   * werden übersprungen; ohne Änderung entsteht kein Historienschritt.
   */
  async function resizeSelectedImages(
    spec: ResizeSpec
  ): Promise<{ resized: number; skipped: number }> {
    const selected = images.value.filter((img) => img.selected)
    const jobs = selected.flatMap((img) => {
      const target = computeResizeTarget(
        { width: img.canvas.width, height: img.canvas.height },
        spec,
        img.originalWidth / img.originalHeight
      )
      return target ? [{ img, target }] : []
    })
    const skipped = selected.length - jobs.length
    if (jobs.length === 0) return { resized: 0, skipped }

    const ids = new Set(jobs.map((job) => job.img.id))
    let workerOk = false

    resizeProgress.active = true
    resizeProgress.current = 0
    resizeProgress.total = jobs.length

    try {
      if (workerSupported) {
        const results = await Promise.all(
          jobs.map(async ({ img, target }) => {
            const result = await processCanvas(img.canvas, 'resize', target)
            resizeProgress.current++
            return result
          })
        )
        workerOk = results.every(Boolean)
      }

      if (!workerOk) {
        resizeProgress.current = 0
        for (const { img, target } of jobs) {
          // Bilder, die der Worker schon verkleinert hat, nicht doppelt skalieren
          if (img.canvas.width !== target.width || img.canvas.height !== target.height) {
            ImageProcessor.resizeImage(img, target.width, target.height, false)
          }
          resizeProgress.current++
          await new Promise((resolve) => setTimeout(resolve, 0))
        }
      }
    } finally {
      notifyImagesUpdated(ids)
      resizeProgress.active = false
      history.commit()
    }
    return { resized: jobs.length, skipped }
  }

  // Batch-Wasserzeichen für alle ausgewählten Bilder anwenden
  function applyWatermarkToSelectedImages(watermark: Partial<WatermarkSettings>): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      if (!img.watermark) {
        img.watermark = { ...defaultWatermark }
      }
      img.watermark = { ...img.watermark, ...watermark }
    })
    history.commit('watermark')
  }

  // Wasserzeichen für alle ausgewählten Bilder zurücksetzen
  function resetWatermarkForSelectedImages(): void {
    const selected = images.value.filter((img) => img.selected)
    if (selected.length === 0) return
    selected.forEach((img) => {
      img.watermark = { ...defaultWatermark }
    })
    history.commit('panel-reset')
  }

  // Reset store
  function $reset(): void {
    images.value = []
    currentImageIndex.value = 0
    searchQuery.value = ''
    history.reset()
  }

  // ── Undo/Redo ────────────────────────────────────────────────────────────
  function undo(): void {
    history.undo()
  }

  function redo(): void {
    history.redo()
  }

  return {
    // State
    images,
    currentImageIndex,
    resizeProgress,
    cropProgress,
    gridSize,
    searchQuery,

    // Getters
    imageCount,
    selectedCount,
    selectedImages,
    hasImages,
    hasSelection,
    isSearchActive,
    filteredImages,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    historyVersion: history.version,
    sessionSaveFailed,

    // Actions
    addImage,
    addImages,
    removeImage,
    removeSelectedImages,
    toggleImageSelection,
    selectAllImages,
    selectFilteredImages,
    deselectAllImages,
    getImageById,
    updateImageName,
    updateImage,
    clearAllImages,
    moveImage,
    setGridSize,
    setSearchQuery,
    rotateSelectedImages,
    flipSelectedImages,
    cropSelectedImagesToAspectRatio,
    resetSelectedImages,
    applyFiltersToSelectedImages,
    resetFiltersForSelectedImages,
    applyTransformsToSelectedImages,
    resetTransformsForSelectedImages,
    batchRenameSelectedImages,
    resizeSelectedImages,
    applyWatermarkToSelectedImages,
    resetWatermarkForSelectedImages,
    undo,
    redo,
    restoreSession,
    flushSessionSave,
    $reset,
  }
})
