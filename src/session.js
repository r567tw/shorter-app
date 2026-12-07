import { ref } from 'vue'

const tokenKey = 'shorter-app:token'

export const token = ref(sessionStorage.getItem(tokenKey) || '')
export const sessionError = ref('')

export function setToken(value) {
  token.value = value
  if (value) sessionStorage.setItem(tokenKey, value)
  else sessionStorage.removeItem(tokenKey)
}
