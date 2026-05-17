export const SIZES = [3, 4, 5, 6]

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

export function createGame() {
  let size = 5
  let cells = []
  let expected = 1
  let mistakes = 0
  let status = 'idle' // idle | playing | finished
  let elapsedMs = 0
  let sessionId = null
  let timerId = null
  let startTime = 0

  function buildGrid() {
    const nums = shuffle(Array.from({ length: size * size }, (_, i) => i + 1))
    cells = nums.map((value) => ({ value, done: false }))
    expected = 1
    mistakes = 0
    status = 'idle'
    elapsedMs = 0
    sessionId = null
    stopTimer()
  }

  function tick() {
    elapsedMs = performance.now() - startTime
  }

  function startTimer() {
    startTime = performance.now()
    elapsedMs = 0
    clearInterval(timerId)
    timerId = setInterval(tick, 50)
  }

  function stopTimer() {
    clearInterval(timerId)
    if (startTime) tick()
  }

  function setSize(n) {
    if (status === 'playing') return
    size = n
    buildGrid()
  }

  function start(sid) {
    sessionId = sid
    buildGrid()
    status = 'playing'
    startTimer()
  }

  function click(value) {
    if (status !== 'playing') return { ok: false }
    const cell = cells.find((c) => c.value === value)
    if (!cell || cell.done) return { ok: false }

    if (value === expected) {
      cell.done = true
      expected++
      if (expected > size * size) {
        stopTimer()
        status = 'finished'
      }
      return { ok: true, correct: true }
    }
    mistakes++
    return { ok: true, correct: false, value }
  }

  buildGrid()

  return {
    get size() {
      return size
    },
    get cells() {
      return cells
    },
    get expected() {
      return expected
    },
    get mistakes() {
      return mistakes
    },
    get status() {
      return status
    },
    get elapsedMs() {
      return elapsedMs
    },
    get sessionId() {
      return sessionId
    },
    get notEligible() {
      return mistakes > 0 && status === 'playing'
    },
    setSize,
    start,
    click,
    reset: buildGrid,
  }
}
