export const messages = {
  'zh-CN': {
    'app.title': '舒尔特方格',
    'app.subtitle': '注意力与视野训练',
    'nav.train': '训练',
    'nav.leaderboard': '排行榜',
    'nav.history': '我的记录',
    'auth.login': '登录',
    'auth.register': '注册',
    'auth.logout': '退出',
    'auth.email': '邮箱',
    'auth.password': '密码',
    'auth.nickname': '昵称',
    'auth.guestHint': '登录后可参与排行榜',
    'auth.errors.INVALID_CREDENTIALS': '邮箱或密码错误',
    'auth.errors.EMAIL_EXISTS': '该邮箱已注册',
    'auth.errors.INVALID_INPUT': '请填写有效信息（密码至少 6 位）',
    'difficulty.label': '难度',
    'difficulty.3': '入门 3×3',
    'difficulty.4': '简单 4×4',
    'difficulty.5': '标准 5×5',
    'difficulty.6': '困难 6×6',
    'theme.sakura': '樱花',
    'theme.ocean': '海洋',
    'theme.lemon': '柠檬',
    'theme.night': '夜空',
    'game.find': '请找数字 {n}',
    'game.time': '用时',
    'game.mistakes': '错误',
    'game.start': '开始',
    'game.reset': '重置',
    'game.zeroOnly': '仅零失误可上榜',
    'game.notEligible': '已失去上榜资格',
    'game.finished': '完成！',
    'game.notEligibleMsg': '本局有 {n} 次错误，不计入排行榜',
    'game.eligibleMsg': '零失误！成绩已提交',
    'game.rankMsg': '全服第 {rank} 名',
    'game.newPb': '刷新个人最佳！',
    'game.loginToRank': '登录后可参与排行榜',
    'game.sessionError': '网络错误，请重试',
    'leaderboard.title': '排行榜',
    'leaderboard.subtitle': '零失误挑战榜 · 按用时排序',
    'leaderboard.all': '总榜',
    'leaderboard.week': '本周',
    'leaderboard.rank': '名次',
    'leaderboard.player': '玩家',
    'leaderboard.time': '用时',
    'leaderboard.empty': '暂无零失误记录，成为第一个上榜的人吧',
    'leaderboard.loading': '加载中…',
    'history.title': '我的记录',
    'history.subtitle': '含练习与有误记录',
    'history.pb': '上榜最佳',
    'history.noPb': '暂无上榜记录',
    'history.recent': '最近练习',
    'history.noRuns': '暂无练习记录',
    'history.perfect': '零失误',
    'history.mistakes': '{n} 次错误',
  },
  en: {
    'app.title': 'Schulte Grid',
    'app.subtitle': 'Attention & peripheral vision training',
    'nav.train': 'Train',
    'nav.leaderboard': 'Leaderboard',
    'nav.history': 'My runs',
    'auth.login': 'Sign in',
    'auth.register': 'Sign up',
    'auth.logout': 'Sign out',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.nickname': 'Nickname',
    'auth.guestHint': 'Sign in to join the leaderboard',
    'auth.errors.INVALID_CREDENTIALS': 'Invalid email or password',
    'auth.errors.EMAIL_EXISTS': 'Email already registered',
    'auth.errors.INVALID_INPUT': 'Valid info required (password min. 6 chars)',
    'difficulty.label': 'Level',
    'difficulty.3': 'Beginner 3×3',
    'difficulty.4': 'Easy 4×4',
    'difficulty.5': 'Standard 5×5',
    'difficulty.6': 'Expert 6×6',
    'theme.sakura': 'Sakura',
    'theme.ocean': 'Ocean',
    'theme.lemon': 'Lemon',
    'theme.night': 'Night',
    'game.find': 'Find {n}',
    'game.time': 'Time',
    'game.mistakes': 'Mistakes',
    'game.start': 'Start',
    'game.reset': 'Reset',
    'game.zeroOnly': 'Zero mistakes required to rank',
    'game.notEligible': 'Not eligible for ranking',
    'game.finished': 'Done!',
    'game.notEligibleMsg': '{n} mistake(s). Not on leaderboard.',
    'game.eligibleMsg': 'Zero mistakes! Score submitted.',
    'game.rankMsg': 'Global rank #{rank}',
    'game.newPb': 'New personal best!',
    'game.loginToRank': 'Sign in to submit your score',
    'game.sessionError': 'Network error. Please retry.',
    'leaderboard.title': 'Leaderboard',
    'leaderboard.subtitle': 'Zero-mistake challenge · Ranked by time',
    'leaderboard.all': 'All time',
    'leaderboard.week': 'This week',
    'leaderboard.rank': '#',
    'leaderboard.player': 'Player',
    'leaderboard.time': 'Time',
    'leaderboard.empty': 'No zero-mistake runs yet.',
    'leaderboard.loading': 'Loading…',
    'history.title': 'My runs',
    'history.subtitle': 'Includes runs with mistakes',
    'history.pb': 'Ranked PB',
    'history.noPb': 'No ranked PB yet',
    'history.recent': 'Recent runs',
    'history.noRuns': 'No practice runs yet',
    'history.perfect': 'Perfect',
    'history.mistakes': '{n} mistake(s)',
  },
}

let locale = localStorage.getItem('locale') || (navigator.language.startsWith('zh') ? 'zh-CN' : 'en')

export function getLocale() {
  return locale
}

export function setLocale(loc) {
  locale = loc
  localStorage.setItem('locale', loc)
  document.documentElement.lang = loc === 'zh-CN' ? 'zh' : 'en'
  applyI18n()
}

export function t(key, params = {}) {
  let str = messages[locale]?.[key] ?? messages.en[key] ?? key
  for (const [k, v] of Object.entries(params)) {
    str = str.replace(`{${k}}`, v)
  }
  return str
}

export function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n')
    if (key) el.textContent = t(key)
  })
  const langBtn = document.getElementById('langBtn')
  if (langBtn) langBtn.textContent = locale === 'zh-CN' ? 'EN' : '中'
}

applyI18n()
