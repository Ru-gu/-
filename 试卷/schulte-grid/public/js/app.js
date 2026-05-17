import { t, setLocale, getLocale, applyI18n } from './i18n.js'
import { api, getToken, setToken, getGuestId } from './api.js'
import { createGame, SIZES, formatTime } from './game.js'

// —— State ——
let user = null
let authMode = 'login'
const game = createGame()
let lbSize = 5
let lbPeriod = 'all'

// —— DOM ——
const $ = (id) => document.getElementById(id)

const els = {
  themeSelect: $('themeSelect'),
  langBtn: $('langBtn'),
  authBtn: $('authBtn'),
  logoutBtn: $('logoutBtn'),
  userNick: $('userNick'),
  sizeChips: $('sizeChips'),
  targetPill: $('targetPill'),
  ineligibleTag: $('ineligibleTag'),
  grid: $('grid'),
  timeDisplay: $('timeDisplay'),
  mistakeDisplay: $('mistakeDisplay'),
  resultMsg: $('resultMsg'),
  guestHint: $('guestHint'),
  startBtn: $('startBtn'),
  resetBtn: $('resetBtn'),
  panelTrain: $('panelTrain'),
  panelLb: $('panelLb'),
  panelHistory: $('panelHistory'),
  lbSizeChips: $('lbSizeChips'),
  lbLoading: $('lbLoading'),
  lbEmpty: $('lbEmpty'),
  lbTable: $('lbTable'),
  lbBody: $('lbBody'),
  historyLogin: $('historyLogin'),
  historyContent: $('historyContent'),
  pbList: $('pbList'),
  noPb: $('noPb'),
  runList: $('runList'),
  noRuns: $('noRuns'),
  authModal: $('authModal'),
  modalClose: $('modalClose'),
  modalTitle: $('modalTitle'),
  authForm: $('authForm'),
  nickLabel: $('nickLabel'),
  authEmail: $('authEmail'),
  authNick: $('authNick'),
  authPass: $('authPass'),
  authError: $('authError'),
  authSubmit: $('authSubmit'),
  authSwitch: $('authSwitch'),
}

// —— Theme ——
function setTheme(name) {
  document.documentElement.setAttribute('data-theme', name)
  localStorage.setItem('theme', name)
  els.themeSelect.value = name
}

// —— Auth UI ——
function updateAuthUI() {
  if (user) {
    els.userNick.textContent = user.nickname
    els.userNick.classList.remove('hidden')
    els.authBtn.classList.add('hidden')
    els.logoutBtn.classList.remove('hidden')
    els.guestHint.classList.add('hidden')
  } else {
    els.userNick.classList.add('hidden')
    els.authBtn.classList.remove('hidden')
    els.logoutBtn.classList.add('hidden')
    els.guestHint.classList.remove('hidden')
  }
}

async function loadUser() {
  if (!getToken()) {
    user = null
    updateAuthUI()
    return
  }
  try {
    const { user: u } = await api.me()
    user = u
  } catch {
    setToken(null)
    user = null
  }
  updateAuthUI()
}

function openAuth(mode = 'login') {
  authMode = mode
  els.authModal.classList.remove('hidden')
  els.authError.classList.add('hidden')
  els.nickLabel.classList.toggle('hidden', mode === 'login')
  els.modalTitle.textContent = t(mode === 'login' ? 'auth.login' : 'auth.register')
  els.authSubmit.textContent = t(mode === 'login' ? 'auth.login' : 'auth.register')
  els.authSwitch.textContent = t(mode === 'login' ? 'auth.register' : 'auth.login')
}

function closeAuth() {
  els.authModal.classList.add('hidden')
  els.authForm.reset()
}

// —— Render game ——
function renderChips(container, active, onClick, disabled = false) {
  container.innerHTML = ''
  SIZES.forEach((s) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `chip${active === s ? ' active' : ''}`
    btn.textContent = t(`difficulty.${s}`)
    btn.disabled = disabled
    btn.onclick = () => onClick(s)
    container.appendChild(btn)
  })
}

function renderGrid() {
  els.grid.style.setProperty('--n', game.size)
  els.grid.innerHTML = ''
  const playing = game.status === 'playing'

  game.cells.forEach((cell) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'cell' + (cell.done ? ' done' : '')
    btn.textContent = cell.value
    btn.disabled = !playing || cell.done
    btn.onclick = () => handleCellClick(cell.value, btn)
    els.grid.appendChild(btn)
  })

  els.timeDisplay.textContent = formatTime(game.elapsedMs)
  els.mistakeDisplay.textContent = game.mistakes
  els.mistakeDisplay.classList.toggle('bad', game.mistakes > 0)

  if (game.status === 'playing') {
    els.targetPill.textContent = t('game.find', { n: game.expected })
    els.targetPill.className = 'pill'
  } else if (game.status === 'finished') {
    els.targetPill.textContent = '✓ ' + t('game.finished')
    els.targetPill.className = 'pill done'
  } else {
    els.targetPill.textContent = t('game.zeroOnly')
    els.targetPill.className = 'pill muted'
  }

  els.ineligibleTag.classList.toggle('hidden', !game.notEligible)
  els.startBtn.disabled = game.status === 'playing'
  els.resetBtn.disabled = game.status === 'playing'

  renderChips(els.sizeChips, game.size, (s) => {
    game.setSize(s)
    renderGrid()
  }, game.status === 'playing')
}

async function handleCellClick(value, btn) {
  const res = game.click(value)
  if (!res.ok) return

  if (res.correct) {
    btn.classList.add('pop')
    setTimeout(() => btn.classList.remove('pop'), 280)
  } else {
    btn.classList.add('shake')
    setTimeout(() => btn.classList.remove('shake'), 320)
  }

  renderGrid()

  if (game.status === 'finished') {
    await submitResult()
  }
}

async function submitResult() {
  const body = {
    sessionId: game.sessionId,
    gridSize: game.size,
    timeMs: Math.round(game.elapsedMs),
    mistakes: game.mistakes,
    guestId: getGuestId(),
  }

  els.resultMsg.classList.remove('hidden')
  els.resultMsg.classList.toggle('warn', game.mistakes > 0)

  try {
    const res = await api.submitScore(body)
    if (game.mistakes > 0) {
      els.resultMsg.textContent = t('game.notEligibleMsg', { n: game.mistakes })
    } else if (!user) {
      els.resultMsg.textContent = t('game.loginToRank')
    } else {
      let msg = t('game.eligibleMsg')
      if (res.rank) msg += ' · ' + t('game.rankMsg', { rank: res.rank })
      if (res.isPersonalBest) msg += ' · ' + t('game.newPb')
      els.resultMsg.textContent = msg
    }
  } catch {
    els.resultMsg.textContent = t('game.sessionError')
  }
}

async function startGame() {
  els.resultMsg.classList.add('hidden')
  els.startBtn.disabled = true
  try {
    const { sessionId } = await api.startSession(game.size)
    game.start(sessionId)
  } catch {
    game.start(null)
  }
  renderGrid()
  els.startBtn.disabled = false
}

// —— Tabs ——
function switchTab(name) {
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.tab === name)
  })
  els.panelTrain.classList.toggle('hidden', name !== 'train')
  els.panelLb.classList.toggle('hidden', name !== 'leaderboard')
  els.panelHistory.classList.toggle('hidden', name !== 'history')
  if (name === 'leaderboard') loadLeaderboard()
  if (name === 'history') loadHistory()
}

// —— Leaderboard ——
async function loadLeaderboard() {
  els.lbLoading.classList.remove('hidden')
  els.lbEmpty.classList.add('hidden')
  els.lbTable.classList.add('hidden')

  renderChips(els.lbSizeChips, lbSize, (s) => {
    lbSize = s
    loadLeaderboard()
  })

  try {
    const data = await api.leaderboard(lbSize, lbPeriod)
    els.lbBody.innerHTML = ''
    if (!data.entries?.length) {
      els.lbEmpty.classList.remove('hidden')
    } else {
      els.lbTable.classList.remove('hidden')
      data.entries.forEach((row) => {
        const tr = document.createElement('tr')
        tr.innerHTML = `<td class="rank">#${row.rank}</td><td>${escapeHtml(row.nickname)}</td><td class="time">${formatTime(row.time_ms)}</td>`
        els.lbBody.appendChild(tr)
      })
    }
  } catch {
    els.lbEmpty.classList.remove('hidden')
  }
  els.lbLoading.classList.add('hidden')
}

function escapeHtml(s) {
  const d = document.createElement('div')
  d.textContent = s
  return d.innerHTML
}

// —— History ——
async function loadHistory() {
  if (!user) {
    els.historyLogin.classList.remove('hidden')
    els.historyContent.classList.add('hidden')
    return
  }
  els.historyLogin.classList.add('hidden')
  els.historyContent.classList.remove('hidden')

  try {
    const { runs, personalBests } = await api.myRuns()
    els.pbList.innerHTML = ''
    if (!personalBests?.length) {
      els.noPb.classList.remove('hidden')
    } else {
      els.noPb.classList.add('hidden')
      personalBests.forEach((pb) => {
        const li = document.createElement('li')
        li.innerHTML = `<span>${pb.grid_size}×${pb.grid_size}</span><strong>${formatTime(pb.time_ms)}</strong>`
        els.pbList.appendChild(li)
      })
    }

    els.runList.innerHTML = ''
    if (!runs?.length) {
      els.noRuns.classList.remove('hidden')
    } else {
      els.noRuns.classList.add('hidden')
      runs.forEach((run) => {
        const li = document.createElement('li')
        const tag =
          run.mistakes === 0
            ? `<span class="ok">${t('history.perfect')}</span>`
            : `<span class="err">${t('history.mistakes', { n: run.mistakes })}</span>`
        li.innerHTML = `<span>${run.grid_size}×${run.grid_size}</span><span>${formatTime(run.time_ms)}</span>${tag}<span class="date">${run.created_at?.slice(0, 16) || ''}</span>`
        els.runList.appendChild(li)
      })
    }
  } catch {
    els.noRuns.classList.remove('hidden')
  }
}

// —— Init ——
function init() {
  setTheme(localStorage.getItem('theme') || 'sakura')

  document.querySelectorAll('.tab[data-tab]').forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab)
  })

  document.querySelectorAll('.tab-sm[data-period]').forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll('.tab-sm').forEach((b) => b.classList.remove('active'))
      btn.classList.add('active')
      lbPeriod = btn.dataset.period
      loadLeaderboard()
    }
  })

  els.themeSelect.onchange = () => setTheme(els.themeSelect.value)
  els.langBtn.onclick = () => {
    setLocale(getLocale() === 'zh-CN' ? 'en' : 'zh-CN')
    renderGrid()
    updateAuthUI()
  }

  els.authBtn.onclick = () => openAuth('login')
  els.logoutBtn.onclick = () => {
    setToken(null)
    user = null
    updateAuthUI()
  }
  els.modalClose.onclick = closeAuth
  els.authModal.onclick = (e) => {
    if (e.target === els.authModal) closeAuth()
  }
  els.authSwitch.onclick = () => openAuth(authMode === 'login' ? 'register' : 'login')

  els.authForm.onsubmit = async (e) => {
    e.preventDefault()
    els.authError.classList.add('hidden')
    const email = els.authEmail.value
    const password = els.authPass.value
    const nickname = els.authNick.value
    try {
      const data =
        authMode === 'login'
          ? await api.login({ email, password })
          : await api.register({ email, password, nickname })
      setToken(data.token)
      user = data.user
      updateAuthUI()
      closeAuth()
    } catch (err) {
      els.authError.textContent = t(`auth.errors.${err.code}`) || err.message
      els.authError.classList.remove('hidden')
    }
  }

  els.startBtn.onclick = startGame
  els.resetBtn.onclick = () => {
    game.reset()
    els.resultMsg.classList.add('hidden')
    renderGrid()
  }

  renderGrid()
  loadUser()

  // 计时刷新
  setInterval(() => {
    if (game.status === 'playing') {
      els.timeDisplay.textContent = formatTime(game.elapsedMs)
    }
  }, 50)
}

init()
