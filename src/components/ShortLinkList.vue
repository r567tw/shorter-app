<script setup>
import { ref } from 'vue'
import ShortLinkQrDialog from './ShortLinkQrDialog.vue'
import { shortLink } from '../api.js'

defineProps(['urls', 'loading', 'listError', 'deleteError', 'status', 'total', 'page', 'lastPage', 'busy', 'deletingId'])
const qrDialog = ref(null)
const emit = defineEmits(['load', 'focus-create', 'copy', 'delete'])
const expirationFormatter = new Intl.DateTimeFormat('zh-TW', {
  dateStyle: 'medium',
  timeStyle: 'short',
  hourCycle: 'h23',
})
</script>

<template>
  <section class="links-section" aria-labelledby="links-title" :aria-busy="loading">
    <div class="section-heading">
      <h2 id="links-title">我的短網址</h2>
      <span v-if="!listError && !loading" class="count">{{ total }} 筆未過期</span>
    </div>
    <p v-if="status" class="copy-status" role="status">{{ status }}</p>
    <p v-if="deleteError" class="error" role="alert">{{ deleteError }}</p>
    <div v-if="listError" class="panel list-message">
      <p class="error" role="alert">{{ listError }}</p>
      <button type="button" class="secondary" :disabled="busy" @click="emit('load', page)">重新載入</button>
    </div>
    <p v-else-if="loading && !urls.length" class="panel list-message" role="status">載入中…</p>
    <div v-else-if="!urls.length" class="panel list-message">
      <p>目前沒有未過期的短網址。</p>
      <button type="button" class="quiet" @click="emit('focus-create')">建立第一個短網址 ↗</button>
    </div>
    <ul v-else class="panel link-list">
      <li v-for="item in urls" :key="item.id">
        <span class="link-mark" aria-hidden="true">↗</span>
        <div class="link-text">
          <a :href="shortLink(item.short)" target="_blank" rel="noopener noreferrer">{{ shortLink(item.short) }}</a>
          <span :title="item.url">{{ item.url }}</span>
          <span v-if="item.expires_at === null">永不過期</span>
          <span v-else-if="item.expires_at">
            到期時間 <time :datetime="item.expires_at">{{ expirationFormatter.format(new Date(item.expires_at)) }}</time>
          </span>
          <span v-if="item.visit_count != null">{{ item.visit_count }} 次造訪</span>
        </div>
        <div class="link-actions">
          <button class="secondary" type="button" :aria-label="`複製短網址 ${item.short}`"
            @click="emit('copy', shortLink(item.short))">複製</button>
          <button class="secondary" type="button" :aria-label="`顯示短網址 ${item.short} 的 QR Code`"
            @click="qrDialog.show(shortLink(item.short), item.short)">QR Code</button>
          <button class="secondary delete-action" type="button" :disabled="busy"
            :aria-label="`刪除短網址 ${item.short}`" @click="emit('delete', item)">
            {{ deletingId === item.id ? '刪除中…' : '刪除' }}
          </button>
        </div>
      </li>
    </ul>

    <nav v-if="!listError && lastPage > 1" class="pagination" aria-label="短網址分頁">
      <button type="button" class="secondary" :disabled="page <= 1 || busy" @click="emit('load', page - 1)">上一頁</button>
      <span>{{ page }} / {{ lastPage }}</span>
      <button type="button" class="secondary" :disabled="page >= lastPage || busy" @click="emit('load', page + 1)">下一頁</button>
    </nav>
    <ShortLinkQrDialog ref="qrDialog" />
  </section>
</template>

<style scoped>
.link-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: .4rem; }
.delete-action { color: #9b2c23; }
.delete-action:hover:not(:disabled) { background: #fff0ed; }

@media (max-width: 480px) {
  .link-list li { flex-direction: column; align-items: stretch; }
  .link-actions { justify-content: start; }
}
</style>
