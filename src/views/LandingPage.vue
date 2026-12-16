<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { readStoredTheme, applyTheme } from '@/utils/theme'
import HeroPreview from '@/components/landing/HeroPreview.vue'

const { locale, t } = useI18n()
const router = useRouter()

const theme = ref<'light' | 'dark'>('light')

/** Karten unter „Alle Funktionen im Überblick" (landing.details.*) */
const DETAIL_KEYS = [
  'crop',
  'filters',
  'transform',
  'watermark',
  'rename',
  'recipes',
  'pdf',
  'svg',
  'i18n',
] as const

const STEP_KEYS = ['step1', 'step2', 'step3'] as const

/** Fragen aus faq.q*, die auch auf der Startseite stehen (reiner Text, kein HTML) */
const LANDING_FAQ_QUESTIONS = [9, 10, 11, 12] as const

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

    <!-- 3-Schritte-Anleitung -->
    <section class="steps-section" aria-labelledby="landing-steps-title">
      <div class="details-container">
        <h2 id="landing-steps-title" class="section-title">{{ t('landing.steps.title') }}</h2>

        <ol class="steps-list">
          <li v-for="(key, index) in STEP_KEYS" :key="key" class="step-item">
            <span class="step-number" aria-hidden="true">{{ index + 1 }}</span>
            <h3>{{ t(`landing.steps.${key}.title`) }}</h3>
            <p>{{ t(`landing.steps.${key}.text`) }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- Features Detail Section -->
    <section class="details-section">
      <div class="details-container">
        <h2 class="section-title">{{ t('landing.details.title') }}</h2>

        <div class="details-grid">
          <div v-for="key in DETAIL_KEYS" :key="key" class="detail-item">
            <h3>{{ t(`landing.details.${key}.title`) }}</h3>
            <p>{{ t(`landing.details.${key}.text`) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ: Auszug, alle Fragen stehen auf /faq -->
    <section class="landing-faq-section" aria-labelledby="landing-faq-title">
      <div class="details-container">
        <h2 id="landing-faq-title" class="section-title">{{ t('landing.faq.title') }}</h2>

        <div class="landing-faq-list">
          <details v-for="i in LANDING_FAQ_QUESTIONS" :key="i" class="landing-faq-item">
            <summary>
              <h3>{{ t(`faq.q${i}.question`) }}</h3>
            </summary>
            <p>{{ t(`faq.q${i}.answer`) }}</p>
          </details>
        </div>

        <p class="landing-faq-more">
          <RouterLink to="/faq">{{ t('landing.faq.more') }} &rarr;</RouterLink>
        </p>
      </div>
    </section>

    <!-- Related Tools Section -->
    <section class="tools-section">
      <div class="tools-container">
        <h2 class="section-title">{{ t('landing.tools.title') }}</h2>
        <p class="tools-subtitle">{{ t('landing.tools.subtitle') }}</p>

        <div class="tools-grid">
          <!-- Bildkonverter -->
          <a href="https://kodinitools.com/bildkonverter/" class="tool-card" rel="noopener">
            <h3>{{ t('landing.tools.converter.title') }}</h3>
            <p>{{ t('landing.tools.converter.description') }}</p>
            <span class="tool-link">{{ t('landing.tools.cta') }} &rarr;</span>
          </a>

          <!-- Fotocollage -->
          <a href="https://kodinitools.com/collagemaker/" class="tool-card" rel="noopener">
            <h3>{{ t('landing.tools.collage.title') }}</h3>
            <p>{{ t('landing.tools.collage.description') }}</p>
            <span class="tool-link">{{ t('landing.tools.cta') }} &rarr;</span>
          </a>

          <!-- Kodini Farbextraktor -->
          <a
            href="https://kodinitools.com/kodini-color-extractor/"
            class="tool-card"
            rel="noopener"
          >
            <h3>{{ t('landing.tools.colorExtractor.title') }}</h3>
            <p>{{ t('landing.tools.colorExtractor.description') }}</p>
            <span class="tool-link">{{ t('landing.tools.cta') }} &rarr;</span>
          </a>
        </div>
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
  max-width: 760px;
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

/* 3-Schritte-Anleitung */
.steps-section {
  padding: var(--space-5) 0 var(--space-6);
}

.steps-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

.step-item {
  padding: var(--space-5);
  border-radius: var(--radius-2xl);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  text-align: center;
}

.step-number {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: var(--space-3);
  border-radius: 50%;
  border: 1px solid var(--batch-action-border, transparent);
  background: var(--batch-action-fill) var(--batch-action-grad);
  color: var(--batch-on-action);
  text-shadow: var(--batch-action-contour, none);
  font-size: 1.1rem;
}

.step-item h3,
.landing-faq-item h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 var(--space-2);
  color: var(--text);
}

.step-item p,
.landing-faq-item p {
  font-size: 0.95rem;
  color: var(--muted);
  margin: 0;
  line-height: 1.6;
}

/* FAQ-Auszug */
.landing-faq-section {
  padding: var(--space-6) 0 var(--space-5);
}

.landing-faq-list {
  display: grid;
  gap: var(--space-3);
  max-width: 860px;
  margin-inline: auto;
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
  border-radius: inherit;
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
  padding: 0 var(--space-5) var(--space-5);
}

.landing-faq-more {
  margin: var(--space-5) 0 0;
  text-align: center;
}

.landing-faq-more a {
  color: var(--text);
  font-weight: 600;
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

  .tools-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .steps-list {
    grid-template-columns: 1fr;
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

  .tools-container {
    padding: 0 var(--space-3);
  }

  .tool-card {
    padding: var(--space-3);
  }
}
</style>
