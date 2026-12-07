<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { request } from '../api.js'
import AppHeader from '../components/AppHeader.vue'
import LoginPanel from '../components/LoginPanel.vue'
import { sessionError, setToken } from '../session.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const signingIn = ref(false)

async function login() {
  signingIn.value = true
  sessionError.value = ''
  try {
    const result = await request('/login', {
      method: 'POST',
      body: { email: email.value.trim(), password: password.value },
    })
    if (!result.token) throw new Error('登入回應缺少憑證，請稍後再試。')
    setToken(result.token)
    password.value = ''
    await router.replace({ name: 'links' })
  } catch (error) {
    sessionError.value = error.status === 401 ? '電子郵件或密碼有誤。' : error.message
  } finally {
    signingIn.value = false
  }
}
</script>

<template>
  <AppHeader />
  <LoginPanel v-model:email="email" v-model:password="password"
    :auth-error="sessionError" :signing-in="signingIn" @login="login" />
</template>
