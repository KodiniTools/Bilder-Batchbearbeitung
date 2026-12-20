<script setup lang="ts">
/**
 * Video-Vorschau mit Link zu YouTube. Ein eingebetteter Player ist hier nicht möglich:
 * kodinitools.com sendet Cross-Origin-Embedder-Policy, YouTube-Frames werden dadurch
 * blockiert. Deshalb öffnet ein Klick das Video in einem neuen Tab.
 */
defineProps<{
  href: string
  title: string
  poster: string
  playLabel: string
  note?: string
}>()
</script>

<template>
  <figure class="yt-embed">
    <a
      class="yt-embed__stage yt-embed__poster"
      :href="href"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="`${playLabel}: ${title}`"
    >
      <img :src="poster" :alt="title" width="1280" height="720" loading="lazy" decoding="async" />
      <span class="yt-embed__play" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
    </a>
    <figcaption v-if="note" class="yt-embed__note">{{ note }}</figcaption>
  </figure>
</template>

<style scoped>
.yt-embed {
  margin: 0;
}

.yt-embed__stage {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--ds-radius-lg, var(--radius-2xl));
  border: 1px solid var(--ds-border, var(--glass-border));
  background: #0f172a;
  box-shadow: var(--shadow-lg, 0 18px 40px rgba(15, 23, 42, 0.18));
}

.yt-embed__poster img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.yt-embed__poster {
  display: block;
  cursor: pointer;
}

.yt-embed__poster img {
  object-fit: cover;
  transition: transform 0.4s ease;
}

.yt-embed__poster:hover img,
.yt-embed__poster:focus-visible img {
  transform: scale(1.03);
}

.yt-embed__poster:focus-visible {
  outline: 3px solid #d4a017;
  outline-offset: -3px;
}

.yt-embed__play {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 76px;
  height: 76px;
  margin: -38px 0 0 -38px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.82);
  border: 3px solid #d4a017;
  color: #fff;
  font-size: 1.6rem;
  padding-left: 5px;
  transition: transform 0.2s ease, background 0.2s ease;
}

.yt-embed__poster:hover .yt-embed__play,
.yt-embed__poster:focus-visible .yt-embed__play {
  transform: scale(1.08);
  background: #d4a017;
  color: #0f172a;
}

.yt-embed__note {
  margin-top: var(--space-2);
  font-size: 0.85rem;
  color: var(--muted);
}

@media (prefers-reduced-motion: reduce) {
  .yt-embed__poster img,
  .yt-embed__play {
    transition: none;
  }
}
</style>
