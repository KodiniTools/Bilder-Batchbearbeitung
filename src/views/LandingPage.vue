<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { readStoredTheme, applyTheme } from '@/utils/theme'
import HeroPreview from '@/components/landing/HeroPreview.vue'
import YoutubeEmbed from '@/components/landing/YoutubeEmbed.vue'
import pdfVideoPoster from '@/assets/images/landing/pdf-designer-thumbnail.webp'

const PDF_VIDEO_ID = 'yj1swojHWaY'
import { toArticleLocale } from '@/data/blogArticles'
import {
  LANDING_DETAIL_KEYS,
  LANDING_FAQ_QUESTIONS,
  LANDING_TOOLS,
  landingGuides,
} from '@/lib/core/landing-content'

const { locale, t } = useI18n()
const router = useRouter()

const theme = ref<'light' | 'dark'>('light')

const guides = computed(() => landingGuides(toArticleLocale(locale.value)))

const goToApp = () => {
  router.push('/app')
}

const goToFaq = () => {
  router.push('/faq')
}

const goToBlog = () => {
  router.push('/blog')
}

/** Interne Artikel-Übersicht mit Beiträgen aus kodinitools.com/blog */
const goToArticles = () => {
  router.push('/artikel')
}

const setLanguage = (lang: string) => {
  locale.value = lang
  localStorage.setItem('locale', lang)
}

const toggleTheme = () => {
  const newTheme = theme.value === 'dark' ? 'light' : 'dark'
  theme.value = newTheme
  applyTheme(newTheme)
  localStorage.setItem('theme', newTheme)
}

onMounted(() => {
  theme.value = readStoredTheme()

  if (!document.documentElement.getAttribute('data-theme')) {
    applyTheme(theme.value)
    localStorage.setItem('theme', theme.value)
  }

  const savedLang = localStorage.getItem('locale')
  if (savedLang) {
    locale.value = savedLang
  }
})
</script>

<template>
  <div class="landing-page">
    <!-- Navigation -->
    <nav class="landing-nav">
      <div class="nav-container">
        <div class="nav-links">
          <button class="nav-link" @click="goToApp">{{ t('landing.nav.app') }}</button>
          <button class="nav-link" @click="goToBlog">{{ t('landing.nav.blog') }}</button>
          <button class="nav-link" @click="goToFaq">{{ t('landing.nav.faq') }}</button>
          <button class="nav-link" @click="goToArticles">{{ t('landing.nav.articles') }}</button>
        </div>
        <!-- Lokale Umschalter für Electron und Instanzen ohne SSI-Navigation -->
        <div class="nav-actions local-header-preferences">
          <button
            class="lang-toggle"
            :class="{ active: locale === 'de' }"
            :aria-pressed="locale === 'de'"
            title="Deutsch"
            @click="setLanguage('de')"
          >
            DE
          </button>
          <button
            class="lang-toggle"
            :class="{ active: locale === 'en' }"
            :aria-pressed="locale === 'en'"
            title="English"
            @click="setLanguage('en')"
          >
            EN
          </button>
          <button
            class="theme-toggle"
            :title="t('header.themeToggle')"
            :aria-label="t('header.themeToggle')"
            :aria-pressed="theme === 'dark'"
            @click="toggleTheme"
          >
            {{ theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF13' }}
          </button>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-container">
        <div class="hero-content">
          <h1 class="hero-title">
            <span class="hero-title__lead">{{ t('landing.hero.titleLead') }}</span>
            {{ ' ' }}
            <span class="hero-title__accent">{{ t('landing.hero.titleAccent') }}</span>
          </h1>
          <p class="hero-subtitle">{{ t('landing.hero.subtitle') }}</p>
          <p class="hero-facts">{{ t('landing.hero.facts') }}</p>
          <button class="hero-cta" @click="goToApp">{{ t('landing.hero.cta') }}</button>
        </div>

        <!-- Vorschau des Editors -->
        <HeroPreview />

        <!-- Feature Cards Grid -->
        <div class="feature-grid">
          <!-- Card 1: Privacy -->
          <div class="feature-card">
            <h3 class="feature-title">{{ t('landing.features.privacy.title') }}</h3>
            <p class="feature-description">{{ t('landing.features.privacy.description') }}</p>
            <ul class="feature-list">
              <li>{{ t('landing.features.privacy.point1') }}</li>
              <li>{{ t('landing.features.privacy.point2') }}</li>
              <li>{{ t('landing.features.privacy.point3') }}</li>
            </ul>
          </div>

          <!-- Card 2: Batch Operations -->
          <div class="feature-card">
            <h3 class="feature-title">{{ t('landing.features.batch.title') }}</h3>
            <p class="feature-description">{{ t('landing.features.batch.description') }}</p>
            <ul class="feature-list">
              <li>{{ t('landing.features.batch.point1') }}</li>
              <li>{{ t('landing.features.batch.point2') }}</li>
              <li>{{ t('landing.features.batch.point3') }}</li>
            </ul>
          </div>

          <!-- Card 3: Export Formats -->
          <div class="feature-card">
            <h3 class="feature-title">{{ t('landing.features.export.title') }}</h3>
            <p class="feature-description">{{ t('landing.features.export.description') }}</p>
            <ul class="feature-list">
              <li>{{ t('landing.features.export.point1') }}</li>
              <li>{{ t('landing.features.export.point2') }}</li>
              <li>{{ t('landing.features.export.point3') }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- PDF-Designer als Highlight -->
    <section class="pdf-section" aria-labelledby="landing-pdf-title">
      <div class="pdf-container">
        <div class="pdf-copy">
          <h2 id="landing-pdf-title" class="section-title pdf-title">
            {{ t('landing.pdf.title') }}
          </h2>
          <p class="pdf-text">{{ t('landing.pdf.text') }}</p>
          <ul class="feature-list pdf-list">
            <li v-for="n in 4" :key="n">{{ t(`landing.pdf.point${n}`) }}</li>
          </ul>
        </div>
        <div class="pdf-media">
          <YoutubeEmbed
            :video-id="PDF_VIDEO_ID"
            :title="t('landing.pdf.videoTitle')"
            :poster="pdfVideoPoster"
            :play-label="t('landing.pdf.videoPlay')"
          />
        </div>
        <p class="pdf-video-note">{{ t('landing.pdf.videoNote') }}</p>
      </div>
    </section>

    <!-- Features Detail Section -->
    <section class="details-section">
      <div class="details-container">
        <h2 class="section-title">{{ t('landing.details.title') }}</h2>

        <div class="details-grid">
          <div v-for="key in LANDING_DETAIL_KEYS" :key="key" class="detail-item">
            <h3>{{ t(`landing.details.${key}.title`) }}</h3>
            <p>{{ t(`landing.details.${key}.text`) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Schritt-für-Schritt-Anleitung -->
    <section class="steps-section" aria-labelledby="landing-steps-title">
      <div class="steps-container">
        <h2 id="landing-steps-title" class="section-title">{{ t('landing.steps.title') }}</h2>
        <ol class="steps-list">
          <li v-for="n in 3" :key="n" class="step-item">
            <span class="step-number" aria-hidden="true">{{ n }}</span>
            <h3>{{ t(`landing.steps.step${n}.title`) }}</h3>
            <p>{{ t(`landing.steps.step${n}.text`) }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="faq-section" aria-labelledby="landing-faq-title">
      <div class="faq-container">
        <h2 id="landing-faq-title" class="section-title">{{ t('landing.faq.title') }}</h2>
        <div class="landing-faq-list">
          <details v-for="i in LANDING_FAQ_QUESTIONS" :key="i" class="landing-faq-item">
            <summary>
              <h3>{{ t(`faq.q${i}.question`) }}</h3>
            </summary>
            <p>{{ t(`faq.q${i}.answer`) }}</p>
          </details>
        </div>
        <p class="faq-more landing-faq-more">
          <RouterLink to="/faq" class="faq-more__link">
            {{ t('landing.faq.more') }} &rarr;
          </RouterLink>
        </p>
      </div>
    </section>

    <!-- Anleitungen aus dem Blog -->
    <section class="guides-section" aria-labelledby="landing-guides-title">
      <div class="details-container">
        <h2 id="landing-guides-title" class="section-title">{{ t('landing.guides.title') }}</h2>
        <p class="tools-subtitle">{{ t('landing.guides.subtitle') }}</p>
        <ul class="guides-list">
          <li v-for="guide in guides" :key="guide.id" class="guide-item">
            <a :href="guide.url" class="guide-link">{{ guide.title }}</a>
          </li>
        </ul>
      </div>
    </section>

    <!-- Related Tools Section -->
    <section class="tools-section">
      <div class="tools-container">
        <h2 class="section-title">{{ t('landing.tools.title') }}</h2>
        <p class="tools-subtitle">{{ t('landing.tools.subtitle') }}</p>

        <div class="tools-grid">
          <a
            v-for="tool in LANDING_TOOLS"
            :key="tool.key"
            :href="tool.url"
            class="tool-card"
            rel="noopener"
          >
            <h3>{{ t(`landing.tools.${tool.key}.title`) }}</h3>
            <p>{{ t(`landing.tools.${tool.key}.description`) }}</p>
            <span class="tool-link">{{ t('landing.tools.cta') }} &rarr;</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Abschluss mit zweitem Startlink -->
    <section class="closing-section">
      <div class="closing-container">
        <h2 class="section-title closing-title">{{ t('landing.closing.title') }}</h2>
        <p class="closing-text">{{ t('landing.closing.subtitle') }}</p>
        <button class="hero-cta" @click="goToApp">{{ t('landing.closing.cta') }}</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--body-gradient);
  background-attachment: fixed;
}

/* Navigation */
.landing-nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--header-bg);
  border-bottom: 1px solid var(--header-border);
  box-shadow: var(--subnav-shadow);
  transition: all 0.3s var(--ease-smooth);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-3) var(--space-5);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-4);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s var(--ease-spring);
}

.nav-link:hover {
  background: var(--header-btn-hover-bg);
  border-color: var(--header-btn-hover-border);
  color: var(--header-btn-hover-color);
}

/* <a>-Variante optisch identisch zum <button> */
a.nav-link {
  text-decoration: none;
  font-family: inherit;
  line-height: normal;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.theme-toggle,
.lang-toggle {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  font-size: 1rem;
  transition: all 0.3s var(--ease-spring);
  cursor: pointer;
}

.theme-toggle:hover,
.lang-toggle:hover {
  color: var(--header-btn-hover-color);
  border-color: var(--header-btn-hover-border);
  background: var(--header-btn-hover-bg);
}

.lang-toggle.active {
  background: var(--batch-action-fill) var(--batch-action-grad);
  color: var(--batch-on-action);
}

/* Hero Section */
.hero-section {
  padding-top: var(--space-5);
  padding-bottom: var(--space-5);
}

.hero-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-5);
}

.hero-content {
  text-align: center;
  margin-bottom: var(--space-5);
}

.hero-title {
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 800;
  line-height: 1.1;
  margin: 0 0 var(--space-4);
  color: var(--ds-text);
}

.hero-subtitle {
  font-size: clamp(1rem, 2vw, 1.25rem);
  color: var(--muted);
  max-width: 600px;
  margin: 0 auto var(--space-5);
  line-height: 1.6;
}

.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-6);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--batch-on-action);
  background: var(--batch-action-fill) var(--batch-action-grad);
  border: none;
  border-radius: var(--radius-xl);
  cursor: pointer;
  transition: all 0.3s var(--ease-spring);
}

.hero-cta:hover {
  box-shadow:
    0 8px 24px color-mix(in oklab, var(--accent) 40%, transparent),
    inset 0 1px 0 color-mix(in oklab, white 20%, transparent);
}

.hero-cta:active {
  transform: translateY(-1px);
}

/* Feature Cards Grid */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-5);
  margin-top: var(--space-4);
}

.feature-card {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  transition: all 0.4s var(--ease-spring);
  position: relative;
  overflow: hidden;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--batch-action-fill);
  opacity: 0;
  transition: opacity 0.3s var(--ease-smooth);
}

.feature-card:hover {
  box-shadow: var(--surface-hover);
  border-color: color-mix(in oklab, var(--accent) 30%, var(--glass-border));
}

.feature-card:hover::before {
  opacity: 1;
}

.feature-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 var(--space-3);
  color: var(--text);
}

.feature-description {
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 var(--space-4);
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-list li {
  padding: var(--space-2) 0;
  font-size: 0.9rem;
  color: var(--text);
  border-top: 1px solid color-mix(in oklab, var(--border-color) 30%, transparent);
}

.feature-list li:first-child {
  border-top: none;
}

/* Details Section */
.details-section {
  padding: var(--space-5) 0;
  background: var(--panel);
  border-top: 1px solid var(--glass-border);
  border-bottom: 1px solid var(--glass-border);
}

.details-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-5);
}

.section-title {
  text-align: center;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 700;
  margin: 0 0 var(--space-6);
  color: var(--ds-text);
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

.detail-item {
  text-align: center;
  padding: var(--space-4);
  border-radius: var(--radius-xl);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  transition: all 0.3s var(--ease-smooth);
}

.detail-item:hover {
  box-shadow: var(--surface-elevation);
  border-color: color-mix(in oklab, var(--accent) 25%, var(--glass-border));
}

.detail-item h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 var(--space-2);
  color: var(--text);
}

.detail-item p {
  font-size: 0.9rem;
  color: var(--muted);
  margin: 0;
  line-height: 1.5;
}

/* Faktenzeile unter dem Einstiegstext */
.hero-facts {
  margin: calc(-1 * var(--space-3)) 0 var(--space-5);
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--muted);
}

/* Neue Abschnitte: gleiche Breite wie die übrigen Container */
.pdf-container,
.steps-container,
.faq-container,
.closing-container {
  max-width: var(--batch-page-width, 1200px);
  margin: 0 auto;
  padding: 0 var(--batch-page-gutter, var(--space-5));
}

/* PDF-Designer */
.pdf-section,
.steps-section,
.faq-section,
.closing-section {
  padding: var(--batch-section-space, var(--space-5)) 0;
}

.pdf-container {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4, 1rem);
}

.pdf-video-note {
  margin: 0;
  font-size: 0.85rem;
  color: var(--muted);
}

/* Ab 1200 px: Text und Video-Fenster gleich hoch (Titel oben bündig, letzte Zeile unten bündig) */
@media (min-width: 1200px) {
  .pdf-container {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: var(--space-2, 0.5rem) var(--space-6, 3rem);
    align-items: stretch;
  }

  .pdf-copy {
    grid-row: 1;
    display: flex;
    flex-direction: column;
  }

  .pdf-media {
    grid-row: 1;
  }

  .pdf-media :deep(.yt-embed),
  .pdf-media :deep(.yt-embed__stage) {
    height: 100%;
  }

  .pdf-media :deep(.yt-embed__stage) {
    aspect-ratio: auto;
    min-height: 240px;
  }

  .pdf-media :deep(.yt-embed__poster img) {
    object-position: left center;
  }

  .pdf-list {
    margin-top: auto;
  }

  .pdf-video-note {
    grid-column: 2;
  }
}

.pdf-title {
  text-align: start;
  margin-bottom: var(--space-4);
}

.pdf-text {
  color: var(--muted);
  line-height: 1.6;
  margin: 0 0 var(--space-4);
}

/* Schritt-für-Schritt */
.steps-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
}

.step-item {
  padding: var(--space-5);
  border: 1px solid var(--ds-border, var(--glass-border));
  border-radius: var(--ds-radius-lg, var(--radius-xl));
  background: var(--batch-card-gradient, var(--glass-bg));
}

.step-number {
  display: inline-grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  margin-bottom: var(--space-3);
  border-radius: 50%;
  background: var(--batch-action-fill) var(--batch-action-grad);
  color: var(--batch-on-action);
  font-size: 0.95rem;
}

.step-item h3 {
  font-size: 1.1rem;
  margin: 0 0 var(--space-2);
  color: var(--text);
}

.step-item p {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--muted);
}

/* FAQ */
.faq-section {
  background: var(--batch-details-bg, var(--panel));
  border-top: 1px solid var(--ds-border, var(--glass-border));
  border-bottom: 1px solid var(--ds-border, var(--glass-border));
}

.landing-faq-list {
  display: grid;
  gap: var(--space-3);
}

.landing-faq-item {
  border-radius: var(--radius-xl);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
}

.landing-faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: 44px;
  padding: var(--space-4) var(--space-5);
  cursor: pointer;
  list-style: none;
}

/* Fokusring folgt der abgerundeten Karte statt als Rechteck über die Ecken zu ragen */
.landing-faq-item summary:focus-visible {
  outline: none;
  box-shadow: none;
}

.landing-faq-item:has(> summary:focus-visible) {
  outline: var(--batch-focus-outline);
  outline-offset: 2px;
}

.landing-faq-item summary::-webkit-details-marker {
  display: none;
}

.landing-faq-item summary h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text);
}

/* Pfeil: zeigt nach unten, geöffnet nach oben */
.landing-faq-item summary::after {
  content: '';
  flex: none;
  width: 10px;
  height: 10px;
  margin-right: 4px;
  border-right: 2px solid var(--text);
  border-bottom: 2px solid var(--text);
  transform: translateY(-3px) rotate(45deg);
}

.landing-faq-item[open] summary::after {
  transform: translateY(2px) rotate(-135deg);
}

.landing-faq-item summary:hover h3 {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.landing-faq-item > p {
  margin: 0;
  padding: 0 var(--space-5) var(--space-5);
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--muted);
}

.faq-more {
  max-width: 820px;
  margin: var(--space-5) auto 0;
}

.faq-more__link {
  color: var(--text);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Abschluss */
.closing-container {
  text-align: center;
}

.closing-title {
  margin-bottom: var(--space-3);
}

.closing-text {
  color: var(--muted);
  margin: 0 0 var(--space-5);
  line-height: 1.6;
}

/* Anleitungen */
.guides-section {
  padding: var(--space-5) 0;
}

.guides-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.guide-item {
  border-radius: var(--radius-xl);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
}

.guide-link {
  display: block;
  padding: var(--space-4) var(--space-5);
  border-radius: inherit;
  font-weight: 600;
  line-height: 1.5;
  color: var(--text);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Related Tools Section */
.tools-section {
  padding: var(--space-5) 0;
}

.tools-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-5);
}

.tools-subtitle {
  text-align: center;
  color: var(--muted);
  font-size: 1.05rem;
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto var(--space-6);
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

.tool-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-5);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-2xl);
  text-decoration: none;
  color: inherit;
  transition: all 0.4s var(--ease-spring);
  position: relative;
  overflow: hidden;
}

.tool-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--batch-action-fill);
  opacity: 0;
  transition: opacity 0.3s var(--ease-smooth);
}

.tool-card:hover {
  box-shadow: var(--surface-hover);
  border-color: color-mix(in oklab, var(--accent) 30%, var(--glass-border));
}

.tool-card:hover::before {
  opacity: 1;
}

.tool-card h3 {
  font-size: 1.15rem;
  font-weight: 700;
  margin: 0 0 var(--space-2);
  color: var(--text);
}

.tool-card p {
  font-size: 0.9rem;
  color: var(--muted);
  line-height: 1.6;
  margin: 0 0 var(--space-4);
  flex: 1;
}

.tool-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--accent);
  transition: gap 0.2s var(--ease-smooth);
}

.tool-card:hover .tool-link {
  gap: var(--space-2);
}

/* Responsive */
@media (max-width: 768px) {
  .hero-section {
    padding-top: var(--space-6);
  }

  .nav-container {
    flex-wrap: wrap;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: center;
    margin-top: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px solid var(--glass-border);
  }

  .feature-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .feature-card {
    padding: var(--space-5);
  }

  .details-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .pdf-container,
  .steps-list,
  .guides-list {
    grid-template-columns: 1fr;
  }

  .tools-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .tool-card {
    padding: var(--space-4);
  }

  .nav-brand span {
    display: none;
  }
}

@media (max-width: 480px) {
  .hero-section {
    padding-top: var(--space-5);
  }

  .hero-container {
    padding: 0 var(--space-3);
  }

  .hero-cta {
    width: 100%;
    justify-content: center;
    padding: var(--space-3) var(--space-5);
  }

  .nav-container {
    padding: var(--space-2) var(--space-3);
  }

  .nav-link {
    padding: var(--space-2) var(--space-3);
    font-size: 0.85rem;
  }

  .feature-card {
    padding: var(--space-4);
  }

  .details-container {
    padding: 0 var(--space-3);
  }

  .details-grid {
    grid-template-columns: 1fr;
  }

  .details-section {
    padding: var(--space-6) 0;
  }

  .tools-container,
  .pdf-container,
  .steps-container,
  .faq-container,
  .closing-container {
    padding: 0 var(--space-3);
  }

  .tool-card {
    padding: var(--space-3);
  }
}
</style>
