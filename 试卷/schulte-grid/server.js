import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import path from 'path'
import { fileURLToPath } from 'url'
import db from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'schulte-dev-secret'

const MIN_TIME_MS = { 3: 3000, 4: 5000, 5: 8000, 6: 12000 }
const MAX_TIME_MS = 600000
const SIZES = [3, 4, 5, 6]

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

function authOptional(req, _res, next) {
  const h = req.headers.authorization
  if (!h?.startsWith('Bearer ')) {
    req.user = null
    return next()
  }
  try {
    req.user = jwt.verify(h.slice(7), JWT_SECRET)
  } catch {
    req.user = null
  }
  next()
}

function authRequired(req, res, next) {
  authOptional(req, res, () => {
    if (!req.user) return res.status(401).json({ error: 'UNAUTHORIZED' })
    next()
  })
}

function validSize(n) {
  return SIZES.includes(Number(n))
}

// —— Auth ——
app.post('/api/auth/register', (req, res) => {
  const { email, password, nickname } = req.body
  if (!email?.trim() || !password || password.length < 6) {
    return res.status(400).json({ error: 'INVALID_INPUT' })
  }
  const nick = (nickname || email.split('@')[0]).trim().slice(0, 24)
  const hash = bcrypt.hashSync(password, 10)
  try {
    const r = db
      .prepare('INSERT INTO users (email, password_hash, nickname) VALUES (?, ?, ?)')
      .run(email.trim().toLowerCase(), hash, nick)
    const token = jwt.sign({ id: r.lastInsertRowid, nickname: nick }, JWT_SECRET, { expiresIn: '30d' })
    res.json({
      token,
      user: { id: r.lastInsertRowid, email: email.trim().toLowerCase(), nickname: nick },
    })
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'EMAIL_EXISTS' })
    throw e
  }
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const user = db
    .prepare('SELECT id, email, password_hash, nickname FROM users WHERE email = ?')
    .get(email?.trim().toLowerCase())
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' })
  }
  const token = jwt.sign({ id: user.id, nickname: user.nickname }, JWT_SECRET, { expiresIn: '30d' })
  res.json({ token, user: { id: user.id, email: user.email, nickname: user.nickname } })
})

app.get('/api/auth/me', authRequired, (req, res) => {
  const user = db.prepare('SELECT id, email, nickname FROM users WHERE id = ?').get(req.user.id)
  if (!user) return res.status(404).json({ error: 'NOT_FOUND' })
  res.json({ user })
})

// —— Session ——
app.post('/api/sessions/start', authOptional, (req, res) => {
  const gridSize = Number(req.body.gridSize)
  if (!validSize(gridSize)) return res.status(400).json({ error: 'INVALID_GRID_SIZE' })
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString()
  db.prepare(
    'INSERT INTO sessions (id, user_id, grid_size, started_at, expires_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, req.user?.id ?? null, gridSize, now, expires)
  res.json({ sessionId: id })
})

// —— Score ——
app.post('/api/scores', authOptional, (req, res) => {
  const size = Number(req.body.gridSize)
  const ms = Number(req.body.timeMs)
  const errCount = Number(req.body.mistakes) || 0
  const { sessionId, guestId } = req.body

  if (!validSize(size)) return res.status(400).json({ error: 'INVALID_GRID_SIZE' })
  if (ms < MIN_TIME_MS[size] || ms > MAX_TIME_MS) return res.status(400).json({ error: 'INVALID_TIME' })

  if (sessionId) {
    const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId)
    if (!session) return res.status(400).json({ error: 'INVALID_SESSION' })
    if (new Date(session.expires_at) < new Date()) return res.status(400).json({ error: 'SESSION_EXPIRED' })
    if (session.grid_size !== size) return res.status(400).json({ error: 'GRID_MISMATCH' })
    const serverMs = Date.now() - new Date(session.started_at).getTime()
    if (ms > serverMs + 5000) return res.status(400).json({ error: 'TIME_MISMATCH' })
  }

  const userId = req.user?.id ?? null
  db.prepare(
    'INSERT INTO practice_runs (user_id, guest_id, grid_size, time_ms, mistakes) VALUES (?, ?, ?, ?, ?)'
  ).run(userId, guestId || null, size, ms, errCount)

  const result = { eligible: errCount === 0, rank: null, isPersonalBest: false }

  if (errCount > 0) return res.json(result)
  if (!userId) return res.json({ ...result, message: 'LOGIN_REQUIRED' })

  const existing = db
    .prepare('SELECT id, time_ms FROM leaderboard_scores WHERE user_id = ? AND grid_size = ?')
    .get(userId, size)

  if (!existing) {
    db.prepare(
      'INSERT INTO leaderboard_scores (user_id, grid_size, time_ms, mistakes) VALUES (?, ?, ?, 0)'
    ).run(userId, size, ms)
    result.isPersonalBest = true
  } else if (ms < existing.time_ms) {
    db.prepare(
      "UPDATE leaderboard_scores SET time_ms = ?, created_at = datetime('now') WHERE id = ?"
    ).run(ms, existing.id)
    result.isPersonalBest = true
  }

  const row = db
    .prepare(
      `SELECT COUNT(*) + 1 AS rank FROM leaderboard_scores
       WHERE grid_size = ? AND mistakes = 0 AND time_ms < ?`
    )
    .get(size, ms)
  result.rank = row?.rank ?? null
  res.json(result)
})

// —— Leaderboard ——
app.get('/api/leaderboard', (req, res) => {
  const size = Number(req.query.size) || 5
  const period = req.query.period || 'all'
  const limit = Math.min(Number(req.query.limit) || 50, 100)
  if (!validSize(size)) return res.status(400).json({ error: 'INVALID_GRID_SIZE' })

  let rows
  if (period === 'week') {
    rows = db
      .prepare(
        `SELECT u.nickname, u.id AS user_id, MIN(p.time_ms) AS time_ms
         FROM practice_runs p
         JOIN users u ON u.id = p.user_id
         WHERE p.grid_size = ? AND p.mistakes = 0 AND p.user_id IS NOT NULL
           AND strftime('%Y-%W', p.created_at) = strftime('%Y-%W', 'now')
         GROUP BY p.user_id
         ORDER BY time_ms ASC
         LIMIT ?`
      )
      .all(size, limit)
  } else {
    rows = db
      .prepare(
        `SELECT u.nickname, u.id AS user_id, l.time_ms
         FROM leaderboard_scores l
         JOIN users u ON u.id = l.user_id
         WHERE l.grid_size = ? AND l.mistakes = 0
         ORDER BY l.time_ms ASC
         LIMIT ?`
      )
      .all(size, limit)
  }

  res.json({
    gridSize: size,
    period,
    entries: rows.map((r, i) => ({ rank: i + 1, ...r })),
  })
})

app.get('/api/me/runs', authRequired, (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50)
  const runs = db
    .prepare(
      `SELECT grid_size, time_ms, mistakes, created_at FROM practice_runs
       WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
    )
    .all(req.user.id, limit)
  const personalBests = db
    .prepare('SELECT grid_size, time_ms FROM leaderboard_scores WHERE user_id = ? AND mistakes = 0')
    .all(req.user.id)
  res.json({ runs, personalBests })
})

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'NOT_FOUND' })
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`\n  Schulte Grid running at http://localhost:${PORT}\n`)
})
