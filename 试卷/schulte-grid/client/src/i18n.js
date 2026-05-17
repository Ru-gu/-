import { createI18n } from 'vue-i18n'
import zh from './locales/zh-CN.json'
import en from './locales/en.json'

const saved = localStorage.getItem('locale')
const locale = saved === 'en' || saved === 'zh-CN' ? saved : navigator.language.startsWith('zh') ? 'zh-CN' : 'en'

export const i18n = createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'en',
  messages: { 'zh-CN': zh, en },
})

export function setLocale(loc) {
  i18n.global.locale.value = loc
  localStorage.setItem('locale', loc)
  document.documentElement.lang = loc === 'zh-CN' ? 'zh' : 'en'
}

document.documentElement.lang = locale === 'zh-CN' ? 'zh' : 'en'
