<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { request } from '../api.js'
import { sessionError, setToken, token } from '../session.js'
import AppHeader from '../components/AppHeader.vue'
import CreateLinkPanel from '../components/CreateLinkPanel.vue'
import ShortLinkList from '../components/ShortLinkList.vue'

const router = useRouter()
const url = ref('')
const code = ref('')
const lifetime = ref('')
const advanced = ref(false)
const urls = ref([])
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const created = ref(false)
const status = ref('')
const authError = ref('')
const createError = ref('')
const listError = ref('')
const signingOut = ref(false)
const creating = ref(false)
const loading = ref(false)
const createPanel = ref(null)
const deletingId = ref(null)
const deleteError = ref('')
const busy = computed(() => loading.value || creating.value || signingOut.value || deletingId.value !== null)

function clearSession(message = '') {
  setToken('')
  sessionError.value = message
  return router.replace({ name: 'login' })
}

function handleSessionError(error, session) {
  if (session !== token.value) return true
  if (error.status !== 401) return false
  clearSession('登入已過期，請重新登入。')
  return true
}

async function loadUrls(targetPage = 1) {
  const session = token.value
  if (!session) return
  loading.value = true
  listError.value = ''
  try {
    const result = await request(`/short-url?page=${targetPage}`, { token: session })
    if (session !== token.value) return
    if (targetPage > result.meta.last_page) {
      await loadUrls(result.meta.last_page)
      return
    }
    urls.value = result.data
    page.value = result.meta.current_page
    lastPage.value = result.meta.last_page
    total.value = result.meta.total
  } catch (error) {
    if (!handleSessionError(error, session)) listError.value = error.message
  } finally {
    loading.value = false
  }
}

async function logout() {
  signingOut.value = true
  authError.value = ''
  try {
    await request('/logout', { method: 'POST', token: token.value })
    await clearSession()
  } catch (error) {
    if (error.status === 401) await clearSession()
    else authError.value = '目前無法登出，請稍後再試。'
  } finally {
    signingOut.value = false
  }
}

async function createShortUrl() {
  if (busy.value) return
  const session = token.value
  createError.value = ''
  status.value = ''
  created.value = false
  const body = { url: url.value.trim() }
  if (!/^https?:\/\//i.test(body.url)) {
    createError.value = '請輸入以 https:// 或 http:// 開頭的網址。'
    return
  }

  if (advanced.value && code.value.trim()) body.code = code.value.trim()
  if (advanced.value && lifetime.value) {
    body.expires_at = lifetime.value === 'never'
      ? null
      : new Date(Date.now() + Number(lifetime.value) * 60 * 60 * 1000).toISOString()
  }

  creating.value = true
  try {
    await request('/short-url', { method: 'POST', token: session, body })
    if (session !== token.value) return
    created.value = true
    url.value = ''
    code.value = ''
    lifetime.value = ''
    await loadUrls()
  } catch (error) {
    if (!handleSessionError(error, session)) createError.value = error.message
  } finally {
    creating.value = false
  }
}

async function deleteShortUrl(item) {
  if (busy.value || !window.confirm(`確定要刪除短網址「${item.short}」？刪除後連結將失效。`)) return
  const session = token.value
  deletingId.value = item.id
  deleteError.value = ''
  status.value = ''
  try {
    await request(`/short-url/${item.id}`, { method: 'DELETE', token: session })
    if (session !== token.value) return
    urls.value = urls.value.filter(({ id }) => id !== item.id)
    total.value -= 1
    status.value = '已刪除短網址。'
    await loadUrls(urls.value.length || page.value === 1 ? page.value : page.value - 1)
  } catch (error) {
    if (!handleSessionError(error, session)) {
      deleteError.value = error.status === 404 ? '短網址已不存在。' : error.message
      if (error.status === 404) await loadUrls(page.value)
    }
  } finally {
    deletingId.value = null
  }
}

async function copyLink(link) {
  try {
    await navigator.clipboard.writeText(link)
    status.value = '已複製短網址。'
  } catch {
    status.value = '無法自動複製，請選取短網址後手動複製。'
  }
}

async function focusCreate() {
  await nextTick()
  createPanel.value?.focus()
}

onMounted(() => {
  if (token.value) loadUrls()
})
</script>

<template>
  <AppHeader>
    <button type="button" class="quiet topbar-action" :disabled="busy" @click="logout">
      {{ signingOut ? '登出中…' : '登出' }}
    </button>
  </AppHeader>

  <main class="shell dashboard">
    <div class="page-heading">
      <h1>短網址管理</h1>
      <p v-if="authError" class="error" role="alert">{{ authError }}</p>
    </div>

    <CreateLinkPanel ref="createPanel" v-model:url="url" v-model:code="code"
      v-model:lifetime="lifetime" v-model:advanced="advanced" :creating="creating"
      :busy="busy" :create-error="createError" :created="created" @create="createShortUrl" />

    <ShortLinkList :urls="urls" :loading="loading" :list-error="listError"
      :delete-error="deleteError" :status="status" :total="total" :page="page"
      :last-page="lastPage" :busy="busy" :deleting-id="deletingId" @load="loadUrls"
      @focus-create="focusCreate" @copy="copyLink" @delete="deleteShortUrl" />
  </main>
</template>
