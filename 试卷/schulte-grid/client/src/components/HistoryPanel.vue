<script setup>
import { ref, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../api'
import { formatTime } from '../composables/useGame'

const props = defineProps({
  user: Object,
  refreshKey: Number,
})

const { t } = useI18n()
const runs = ref([])
const personalBests = ref([])
const loading = ref(false)

async function load() {
  if (!props.user) return
  loading.value = true
  try {
    const data = await api.myRuns()
    runs.value = data.runs || []
    personalBests.value = data.personalBests || []
  } catch {
    runs.value = []
    personalBests.value = []
  } finally {
    loading.value = false
  }
}

watch(() => props.user, load, { immediate: true })
watch(() => props.refreshKey, load)
onMounted(load)
</script>

<template>
  <section class="history card">
    <header>
      <h2>{{ t('history.title') }}</h2>
      <p class="sub">{{ t('history.subtitle') }}</p>
    </header>

    <template v-if="!user">
      <p class="empty">{{ t('auth.guestHint') }}</p>
    </template>
    <template v-else>
      <div v-if="personalBests.length" class="pbs">
        <h3>{{ t('history.pb') }}</h3>
        <ul>
          <li v-for="pb in personalBests" :key="pb.grid_size">
            <span>{{ pb.grid_size }}×{{ pb.grid_size }}</span>
            <strong>{{ formatTime(pb.time_ms) }}</strong>
          </li>
        </ul>
      </div>
      <p v-else class="muted">{{ t('history.noPb') }}</p>

      <h3 class="runs-title">{{ t('history.recent') }}</h3>
      <p v-if="loading" class="empty">{{ t('leaderboard.loading') }}</p>
      <p v-else-if="!runs.length" class="empty">{{ t('history.noRuns') }}</p>
      <ul v-else class="run-list">
        <li v-for="(run, i) in runs" :key="i">
          <span class="size">{{ run.grid_size }}×{{ run.grid_size }}</span>
          <span class="time">{{ formatTime(run.time_ms) }}</span>
          <span class="tag" :class="{ ok: run.mistakes === 0 }">
            {{ run.mistakes === 0 ? t('history.perfect') : t('history.mistakes', { n: run.mistakes }) }}
          </span>
          <span class="date">{{ run.created_at?.slice(0, 16) }}</span>
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
.history h2 {
  font-size: 1.2rem;
  font-weight: 800;
}

.sub {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin: 0.25rem 0 1rem;
}

.pbs h3,
.runs-title {
  font-size: 0.95rem;
  margin: 1rem 0 0.5rem;
  color: var(--text-muted);
}

.pbs ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.pbs li {
  background: var(--accent);
  padding: 0.4rem 0.75rem;
  border-radius: var(--radius-sm);
  display: flex;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.run-list {
  list-style: none;
}

.run-list li {
  display: grid;
  grid-template-columns: 4rem 4rem 1fr auto;
  gap: 0.5rem;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--accent);
  font-size: 0.9rem;
}

.tag {
  font-size: 0.8rem;
  color: #c0392b;
  font-weight: 600;
}

.tag.ok {
  color: #27ae60;
}

.date {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.empty,
.muted {
  text-align: center;
  color: var(--text-muted);
  padding: 1rem 0;
}

@media (max-width: 480px) {
  .run-list li {
    grid-template-columns: 1fr 1fr;
  }
  .date {
    grid-column: 1 / -1;
  }
}
</style>
