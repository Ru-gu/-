<script setup>
import { ref, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../api'
import { formatTime } from '../composables/useGame'

const props = defineProps({ refreshKey: Number })

const { t } = useI18n()
const sizes = [3, 4, 5, 6]
const gridSize = ref(5)
const period = ref('all')
const entries = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    const data = await api.leaderboard(gridSize.value, period.value)
    entries.value = data.entries || []
  } catch {
    entries.value = []
  } finally {
    loading.value = false
  }
}

function displayTime(ms) {
  return formatTime(ms)
}

watch([gridSize, period], load)
watch(() => props.refreshKey, load)
onMounted(load)
</script>

<template>
  <section class="lb card">
    <header>
      <h2>{{ t('leaderboard.title') }}</h2>
      <p class="sub">{{ t('leaderboard.subtitle') }}</p>
    </header>

    <div class="filters">
      <div class="chips">
        <button
          v-for="s in sizes"
          :key="s"
          type="button"
          class="chip"
          :class="{ active: gridSize === s }"
          @click="gridSize = s"
        >
          {{ s }}×{{ s }}
        </button>
      </div>
      <div class="tabs">
        <button type="button" class="tab" :class="{ active: period === 'all' }" @click="period = 'all'">
          {{ t('leaderboard.all') }}
        </button>
        <button type="button" class="tab" :class="{ active: period === 'week' }" @click="period = 'week'">
          {{ t('leaderboard.week') }}
        </button>
      </div>
    </div>

    <p v-if="loading" class="empty">{{ t('leaderboard.loading') }}</p>
    <p v-else-if="!entries.length" class="empty">{{ t('leaderboard.empty') }}</p>

    <table v-else class="table">
      <thead>
        <tr>
          <th>{{ t('leaderboard.rank') }}</th>
          <th>{{ t('leaderboard.player') }}</th>
          <th>{{ t('leaderboard.time') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in entries" :key="row.user_id + '-' + row.rank">
          <td class="rank">#{{ row.rank }}</td>
          <td>{{ row.nickname }}</td>
          <td class="time">{{ displayTime(row.time_ms) }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.lb h2 {
  font-size: 1.2rem;
  font-weight: 800;
}

.sub {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin: 0.25rem 0 1rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.chips {
  display: flex;
  gap: 0.35rem;
}

.chip {
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  background: var(--accent);
  font-weight: 700;
  font-size: 0.8rem;
  color: var(--text);
}

.chip.active {
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
}

.tabs {
  display: flex;
  gap: 0.25rem;
}

.tab {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.85rem;
}

.tab.active {
  background: var(--accent);
  color: var(--text);
}

.table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.55rem 0.5rem;
  text-align: left;
  border-bottom: 1px solid var(--accent);
}

th {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 600;
}

.rank {
  font-weight: 800;
  color: var(--primary-dark);
  width: 3rem;
}

.time {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.empty {
  text-align: center;
  color: var(--text-muted);
  padding: 2rem 0;
}
</style>
