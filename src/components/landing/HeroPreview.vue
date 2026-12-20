<script setup lang="ts">
/**
 * Editor-Vorschau im Landingpage-Hero: kurzes Video im Browserfenster (ohne Ton, als Schleife).
 * Bei „Bewegung reduzieren" bleibt das Poster stehen, bis man selbst auf Abspielen klickt.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import videoDe from '@/assets/videos/bilderserie-hero.mp4'
import videoEn from '@/assets/videos/bilderserie-hero-en.mp4'
import posterDe from '@/assets/images/landing/bilderserie-hero-poster.webp'
import posterEn from '@/assets/images/landing/bilderserie-hero-poster-en.webp'

const { t, locale } = useI18n()

// Das Video zeigt die App samt Einblendungen: auf der englischen Seite die englische Fassung
const isEn = computed(() => locale.value.startsWith('en'))
const videoSrc = computed(() => (isEn.value ? videoEn : videoDe))
const posterSrc = computed(() => (isEn.value ? posterEn : posterDe))

const video = ref<HTMLVideoElement | null>(null)
const playing = ref(false)

function play() {
  const el = video.value
  if (!el) return
  // Browser starten nur stumme Videos von selbst; das muted-Attribut allein reicht in Vue nicht
  el.muted = true
  // Verweigert der Browser den Start, bleibt das Poster mit dem Abspielknopf stehen
  el.play()?.catch(() => {})
}

function toggle() {
  if (playing.value) video.value?.pause()
  else play()
}

const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

onMounted(() => {
  if (!reducedMotion()) play()
})

// Sprachwechsel auf der Seite: neues Video laden und, wie beim ersten Start, abspielen
watch(videoSrc, async () => {
  await nextTick()
  video.value?.load()
  if (!reducedMotion()) play()
})
</script>

<template>
  <figure class="hero-preview">
    <div class="hero-preview__window">
      <div class="hero-preview__bar" aria-hidden="true">
        <span class="hero-preview__dot hero-preview__dot--red"></span>
        <span class="hero-preview__dot hero-preview__dot--yellow"></span>
        <span class="hero-preview__dot hero-preview__dot--green"></span>
        <span class="hero-preview__url">
          <i class="fa-solid fa-lock"></i>
          kodinitools.com/bilderseriebearbeiten
        </span>
      </div>
      <div class="hero-preview__stage">
        <video
          ref="video"
          class="hero-preview__video"
          :src="videoSrc"
          :poster="posterSrc"
          :aria-label="t('landing.hero.previewAlt')"
          width="1280"
          height="720"
          muted
          loop
          playsinline
          preload="metadata"
          @play="playing = true"
          @pause="playing = false"
        ></video>
        <button
          type="button"
          class="hero-preview__toggle"
          :aria-label="t(playing ? 'landing.hero.previewPause' : 'landing.hero.previewPlay')"
          :title="t(playing ? 'landing.hero.previewPause' : 'landing.hero.previewPlay')"
          @click="toggle"
        >
          <i :class="['fa-solid', playing ? 'fa-pause' : 'fa-play']" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.hero-preview {
  margin: 0 auto var(--ds-space-8);
  max-width: 1100px;
  container-type: inline-size;
}

.hero-preview__window {
  border: var(--ds-border-width) solid var(--ds-border);
  border-radius: var(--ds-radius-lg);
  overflow: hidden;
  background: var(--ds-surface-0);
  box-shadow: var(--ds-shadow-overlay);
}

.hero-preview__bar {
  display: flex;
  align-items: center;
  gap: 0.5cqw;
  height: 2.75cqw;
  padding: 0 1.1cqw;
  background: var(--ds-surface-2);
  border-bottom: var(--ds-border-width) solid var(--ds-border);
}

.hero-preview__dot {
  width: 0.75cqw;
  height: 0.75cqw;
  border-radius: var(--ds-radius-full);
}

.hero-preview__dot--red {
  background: #ff5f57;
}

.hero-preview__dot--yellow {
  background: #febc2e;
}

.hero-preview__dot--green {
  background: #28c840;
}

.hero-preview__url {
  display: inline-flex;
  align-items: center;
  gap: 0.45cqw;
  width: 33%;
  height: 1.75cqw;
  margin-left: 1.4cqw;
  padding: 0 0.8cqw;
  border: var(--ds-border-width) solid var(--ds-border);
  border-radius: var(--ds-radius-sm);
  background: var(--ds-surface-0);
  color: var(--ds-text-3);
  font-size: 0.9cqw;
  white-space: nowrap;
  overflow: hidden;
}

.hero-preview__stage {
  position: relative;
}

.hero-preview__video {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
}

.hero-preview__toggle {
  position: absolute;
  right: var(--ds-space-2);
  bottom: var(--ds-space-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  border-radius: var(--ds-radius-full);
  background: rgb(16 26 46 / 70%);
  color: #fff;
  font-size: 0.75rem;
  cursor: pointer;
}

.hero-preview__toggle:hover {
  background: rgb(16 26 46 / 90%);
}
</style>
