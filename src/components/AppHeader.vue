<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { readStoredTheme, applyTheme } from '@/utils/theme'
import { useFullscreen } from '@/composables/useFullscreen'

const router = useRouter()
const { locale, t } = useI18n()

const isElectron = !!window.electronAPI?.isElectron
const theme = ref<'light' | 'dark'>('light')
const fullscreen = useFullscreen()

const goHome = () => {
  router.push('/')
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
})
</script>

<template>
  <header class="app-header">
    <div class="app-header__limiter">
      <div class="app-header__leading">
        <button
          v-if="!isElectron"
          class="home-btn"
          :title="t('landing.nav.home')"
          :aria-label="t('landing.nav.home')"
          @click="goHome"
        >
          <i class="fa-solid fa-house"></i>
        </button>
      </div>

      <div class="app-header__title-container">
        <h1 class="app-title">{{ t('header.title') }}</h1>
      </div>

      <div class="app-header__trailing">
        <div class="header-actions local-header-preferences">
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
        <!-- Ausserhalb von .local-header-preferences: bleibt auch neben der SSI-Navigation sichtbar -->
        <button
          v-if="fullscreen.isSupported"
          type="button"
          class="fullscreen-btn"
          :title="
            fullscreen.isFullscreen.value ? t('header.fullscreenExit') : t('header.fullscreenEnter')
          "
          :aria-label="
            fullscreen.isFullscreen.value ? t('header.fullscreenExit') : t('header.fullscreenEnter')
          "
          :aria-pressed="fullscreen.isFullscreen.value"
          @click="fullscreen.toggle()"
        >
          <i
            class="fa-solid"
            :class="fullscreen.isFullscreen.value ? 'fa-compress' : 'fa-expand'"
            aria-hidden="true"
          ></i>
          <span class="fullscreen-btn__label">
            {{
              fullscreen.isFullscreen.value ? t('header.fullscreenExit') : t('header.fullscreen')
            }}
          </span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: var(--space-3) var(--space-5);
  background: var(--header-bg);
  border-bottom: 1px solid var(--header-border);
  box-shadow: var(--header-shadow);
  transition: all 0.3s var(--ease-smooth);
}

.app-header__limiter {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
}

.app-header__leading {
  flex: 1 1 0%;
  display: flex;
  align-items: center;
}

.home-btn {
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

.home-btn:hover {
  color: var(--accent);
  border-color: var(--header-btn-hover-border);
  background: var(--header-btn-hover-bg);
}

.app-header__title-container {
  flex: 0 1 auto;
  min-width: 0;
  text-align: center;
}

.app-title {
  font-weight: 700;
  font-size: 1.2rem;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--ds-text);
}

.app-header__trailing {
  flex: 1 1 0%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.header-actions {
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

/* Vollbild: dunkelgold mit weisser Schrift (Vorgabe für alle beschrifteten Buttons) */
.fullscreen-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-width: var(--batch-touch-target);
  min-height: var(--batch-touch-target);
  padding-inline: var(--space-3);
  border: 1px solid var(--batch-action-fill);
  border-radius: var(--ds-radius-md);
  background: var(--batch-action-fill) var(--batch-action-grad);
  color: var(--batch-on-action);
  font: inherit;
  font-weight: var(--ds-weight-regular);
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.2s var(--ease-smooth),
    border-color 0.2s var(--ease-smooth);
}

.fullscreen-btn:hover {
  background: var(--batch-action-hover) var(--batch-action-grad-hover);
  border-color: var(--batch-action-hover);
  color: var(--batch-on-action);
}

.fullscreen-btn:focus-visible {
  outline: var(--batch-focus-outline);
  outline-offset: var(--batch-focus-offset);
}

.lang-toggle.active {
  background: var(--batch-action-fill) var(--batch-action-grad);
  color: var(--batch-on-action);
}

@media (max-width: 768px) {
  .app-header__limiter {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .app-header__leading {
    flex: 0 0 auto;
  }

  .app-header__title-container {
    flex-basis: 100%;
    order: -1;
    text-align: center;
    margin-bottom: var(--space-3);
  }

  .app-title {
    white-space: normal;
  }

  .app-header__trailing:empty {
    display: none;
  }

  /* Schmal: nur Icon, Beschriftung bleibt über aria-label/title erhalten */
  .fullscreen-btn {
    padding-inline: 0;
  }

  .fullscreen-btn__label {
    display: none;
  }
}

@media (max-width: 480px) {
  .app-title {
    font-size: 1rem;
  }
}
</style>
