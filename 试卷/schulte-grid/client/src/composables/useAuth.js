import { ref, computed } from 'vue'
import { api, getToken, setToken } from '../api'

const user = ref(null)
const loading = ref(false)

export function useAuth() {
  const isLoggedIn = computed(() => !!user.value)

  async function loadUser() {
    if (!getToken()) {
      user.value = null
      return
    }
    try {
      const { user: u } = await api.me()
      user.value = u
    } catch {
      setToken(null)
      user.value = null
    }
  }

  async function login(email, password) {
    loading.value = true
    try {
      const { token, user: u } = await api.login({ email, password })
      setToken(token)
      user.value = u
      return { ok: true }
    } catch (e) {
      return { ok: false, code: e.code }
    } finally {
      loading.value = false
    }
  }

  async function register(email, password, nickname) {
    loading.value = true
    try {
      const { token, user: u } = await api.register({ email, password, nickname })
      setToken(token)
      user.value = u
      return { ok: true }
    } catch (e) {
      return { ok: false, code: e.code }
    } finally {
      loading.value = false
    }
  }

  function logout() {
    setToken(null)
    user.value = null
  }

  return { user, loading, isLoggedIn, loadUser, login, register, logout }
}
