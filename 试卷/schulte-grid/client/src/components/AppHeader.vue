<script setup>
import { useI18n } from 'vue-i18n'
import { setLocale } from '../i18n'

defineProps({
  user: Object,
  theme: String,
  themes: Array,
})

const emit = defineEmits(['logout', 'openAuth', 'setTheme'])

const { t, locale } = useI18n()

function toggleLang() {
  const next = locale.value === 'zh-CN' ? 'en' : 'zh-CN'
  setLocale(next)
}
</script>

<template>
  <header class="header card">
    <div class="brand">
      <span class="logo">🎯</span>
      <div>
        <h1>{{ t('app.title') }}</h1>
        <p class="sub">{{ t('app.subtitle') }}</p>
      </div>
    </div>
    <div class="actions">
      <select :value="theme" class="select" @change="emit('setTheme', $event.target.value)">
        <option v-for="th in themes" :key="th" :value="th">{{ t(`theme.${th}`) }}</option>
      </select>
      <button type="button" class="btn btn-ghost btn-sm" @click="toggleLang">
        {{ locale === 'zh-CN' ? 'EN' : '中' }}
      </button>
      <template v-if="user">
        <span class="nick">{{ user.nickname }}</span>
        <button type="button" class="btn btn-ghost btn-sm" @click="emit('logout')">
          {{ t('auth.logout') }}
        </button>
      </template>
      <button v-else type="button" class="btn btn-primary btn-sm" @click="emit('openAuth')">
        {{ t('auth.login') }}
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 1rem 1.25rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo {
  font-size: 2rem;
}

h1 {
  font-size: 1.35rem;
  font-weight: 800;
}

.sub {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.select {
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  border: 2px solid var(--accent);
  background: var(--card);
  color: var(--text);
  font-weight: 600;
  font-size: 0.85rem;
}

.nick {
  font-weight: 700;
  color: var(--primary-dark);
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
