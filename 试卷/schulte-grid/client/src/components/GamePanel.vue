<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGame, formatTime } from '../composables/useGame'
import { api, getGuestId } from '../api'

const props = defineProps({
  user: Object,
})

const emit = defineEmits(['finished', 'openAuth'])

const { t } = useI18n()
const sizes = [3, 4, 5, 6]

const {
  gridSize,
  cells,
  expected,
  mistakes,
  status,
  elapsedMs,
  sessionId,
  shakeId,
  popId,
  notEligibleYet,
  setSize,
  reset,
  beginPlay,
  onCellClick,
} = useGame()

const starting = ref(false)
const submitMsg = ref(null)
const submitted = ref(false)

async function start() {
  starting.value = true
  submitMsg.value = null
  try {
    const { sessionId: sid } = await api.startSession(gridSize.value)
    beginPlay(sid)
  } catch {
    submitMsg.value = t('game.sessionError')
    beginPlay(null)
  } finally {
    starting.value = false
  }
}

async function onFinish() {
  const body = {
    sessionId: sessionId.value,
    gridSize: gridSize.value,
    timeMs: Math.round(elapsedMs.value),
    mistakes: mistakes.value,
    guestId: getGuestId(),
  }
  try {
    const res = await api.submitScore(body)
    submitMsg.value = buildMessage(res)
    emit('finished')
  } catch {
    submitMsg.value = t('game.sessionError')
  }
}

function buildMessage(res) {
  if (mistakes.value > 0) {
    return t('game.notEligibleMsg', { n: mistakes.value })
  }
  if (!props.user) {
    return t('game.loginToRank')
  }
  let msg = t('game.eligibleMsg')
  if (res.rank) msg += ' ' + t('game.rankMsg', { rank: res.rank })
  if (res.isPersonalBest) msg += ' ' + t('game.newPb')
  return msg
}

watch(status, (s) => {
  if (s === 'finished' && !submitted.value) {
    submitted.value = true
    onFinish()
  }
  if (s === 'idle') submitted.value = false
})

function clickCell(cell) {
  onCellClick(cell)
}
</script>

<template>
  <section class="game card">
    <div class="toolbar">
      <div class="group">
        <span class="label">{{ t('difficulty.label') }}</span>
        <div class="chips">
          <button
            v-for="s in sizes"
            :key="s"
            type="button"
            class="chip"
            :class="{ active: gridSize === s }"
            :disabled="status === 'playing'"
            @click="setSize(s)"
          >
            {{ t(`difficulty.${s}`) }}
          </button>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <span v-if="status === 'playing'" class="pill">{{ t('game.find', { n: expected }) }}</span>
      <span v-else-if="status === 'finished'" class="pill done">✓ {{ t('game.finished') }}</span>
      <span v-else class="muted">{{ t('game.zeroOnly') }}</span>
      <span v-if="notEligibleYet" class="tag-warn">{{ t('game.notEligible') }}</span>
    </div>

    <div class="grid-wrap" :style="{ '--n': gridSize }">
      <button
        v-for="cell in cells"
        :key="cell.value"
        type="button"
        class="cell"
        :class="{
          done: cell.done,
          pop: popId === cell.value,
          shake: shakeId === cell.value,
        }"
        :disabled="status !== 'playing' || cell.done"
        @click="clickCell(cell)"
      >
        {{ cell.value }}
      </button>
    </div>

    <div class="stats">
      <div>
        <span class="stat-label">{{ t('game.time') }}</span>
        <strong>{{ formatTime(elapsedMs) }}</strong>
      </div>
      <div>
        <span class="stat-label">{{ t('game.mistakes') }}</span>
        <strong :class="{ bad: mistakes > 0 }">{{ mistakes }}</strong>
      </div>
    </div>

    <p v-if="submitMsg" class="result-msg" :class="{ warn: mistakes > 0 }">{{ submitMsg }}</p>
    <p v-if="!user" class="hint">{{ t('auth.guestHint') }}</p>

    <div class="actions">
      <button v-if="status !== 'playing'" type="button" class="btn btn-primary" :disabled="starting" @click="start">
        {{ t('game.start') }}
      </button>
      <button type="button" class="btn btn-ghost" :disabled="status === 'playing'" @click="reset()">
        {{ t('game.reset') }}
      </button>
      <button
        v-if="!user && status === 'finished' && mistakes === 0"
        type="button"
        class="btn btn-primary"
        @click="emit('openAuth')"
      >
        {{ t('auth.login') }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.game {
  margin-bottom: 1rem;
}

.toolbar {
  margin-bottom: 1rem;
}

.label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.5rem;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.chip {
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
  background: var(--accent);
  color: var(--text);
  font-weight: 600;
  font-size: 0.8rem;
}

.chip.active {
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
}

.status-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  min-height: 2.2rem;
}

.pill.done {
  background: linear-gradient(135deg, #81c784, #66bb6a);
}

.muted {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.grid-wrap {
  display: grid;
  grid-template-columns: repeat(var(--n), 1fr);
  gap: clamp(4px, 1.2vw, 8px);
  max-width: min(92vw, 400px);
  margin: 0 auto 1.25rem;
  aspect-ratio: 1;
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--cell-bg);
  border-radius: var(--radius-sm);
  font-weight: 800;
  font-size: clamp(0.9rem, 4vw, 1.35rem);
  color: var(--text);
  aspect-ratio: 1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.cell:hover:not(:disabled) {
  background: var(--cell-hover);
  transform: scale(1.04);
}

.cell.done {
  background: var(--cell-done);
  color: var(--text-muted);
  opacity: 0.65;
}

.stats {
  display: flex;
  justify-content: center;
  gap: 2.5rem;
  margin-bottom: 1rem;
}

.stat-label {
  display: block;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.stats strong {
  font-size: 1.35rem;
}

.stats strong.bad {
  color: #e74c3c;
}

.result-msg {
  text-align: center;
  font-weight: 600;
  margin-bottom: 0.75rem;
  padding: 0.65rem;
  border-radius: var(--radius-sm);
  background: var(--accent);
}

.result-msg.warn {
  background: #fff3cd;
}

[data-theme='night'] .result-msg.warn {
  background: #3d3520;
}

.hint {
  text-align: center;
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}
</style>
