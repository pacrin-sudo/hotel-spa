import { reactive, computed } from 'vue'

const TOKEN_KEY = 'hotel_token'
const LOGIN_KEY = 'hotel_login'

const state = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  login: localStorage.getItem(LOGIN_KEY) || '',
})

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(state.token))

  function setAuth(token, login = '') {
    state.token = token || ''
    state.login = login || ''
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
    if (login) {
      localStorage.setItem(LOGIN_KEY, login)
    } else {
      localStorage.removeItem(LOGIN_KEY)
    }
  }

  function clearAuth() {
    setAuth('', '')
  }

  return {
    state,
    isAuthenticated,
    setAuth,
    clearAuth,
  }
}
