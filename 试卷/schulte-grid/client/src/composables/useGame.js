import { ref, computed } from 'vue'

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function formatTime(ms) {
  const s = ms / 1000
  return s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`
}

export function useGame() {
  const gridSize = ref(5)
  const cells = ref([])
  const expected = ref(1)
  const mistakes = ref(0)
  const status = ref('idle') // idle | playing | finished
  const elapsedMs = ref(0)
  const sessionId = ref(null)
  const shakeId = ref(null)
  const popId = ref(null)
  const result = ref(null)

  let timerInterval = null
  let startTime = 0

  const total = computed(() => gridSize.value * gridSize.value)
  const eligible = computed(() => mistakes.value === 0)
  const notEligibleYet = computed(() => mistakes.value > 0 && status.value === 'playing')

  function buildGrid(size) {
    const nums = shuffle(Array.from({ length: size * size }, (_, i) => i + 1))
    cells.value = nums.map((value) => ({ value, done: false }))
    expected.value = 1
    mistakes.value = 0
    result.value = null
  }

  function tick() {
    elapsedMs.value = performance.now() - startTime
  }

  function startTimer() {
    startTime = performance.now()
    elapsedMs.value = 0
    clearInterval(timerInterval)
    timerInterval = setInterval(tick, 50)
  }

  function stopTimer() {
    clearInterval(timerInterval)
    tick()
  }

  function reset() {
    status.value = 'idle'
    stopTimer()
    elapsedMs.value = 0
    sessionId.value = null
    buildGrid(gridSize.value)
  }

  function setSize(size) {
    if (status.value === 'playing') return
    gridSize.value = size
    reset()
  }

  function beginPlay(sid) {
    sessionId.value = sid
    buildGrid(gridSize.value)
    status.value = 'playing'
    startTimer()
  }

  function onCellClick(cell) {
    if (status.value !== 'playing' || cell.done) return

    if (cell.value === expected.value) {
      cell.done = true
      popId.value = cell.value
      setTimeout(() => {
        if (popId.value === cell.value) popId.value = null
      }, 300)
      expected.value++
      if (expected.value > total.value) {
        stopTimer()
        status.value = 'finished'
      }
      return true
    }

    mistakes.value++
    shakeId.value = cell.value
    setTimeout(() => {
      if (shakeId.value === cell.value) shakeId.value = null
    }, 350)
    return false
  }

  buildGrid(gridSize.value)

  return {
    gridSize,
    cells,
    expected,
    mistakes,
    status,
    elapsedMs,
    sessionId,
    shakeId,
    popId,
    result,
    total,
    eligible,
    notEligibleYet,
    buildGrid,
    reset,
    setSize,
    beginPlay,
    onCellClick,
    formatTime: () => formatTime(elapsedMs.value),
  }
}
