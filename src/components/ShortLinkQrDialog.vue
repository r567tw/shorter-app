<script setup>
import { ref } from 'vue'

const dialog = ref(null)
const link = ref('')
const filename = ref('')
const image = ref('')
const error = ref(false)

function reset() {
  link.value = ''
  image.value = ''
  error.value = false
}

async function show(url, code) {
  reset()
  link.value = url
  filename.value = `${encodeURIComponent(code)}-qr.png`
  dialog.value.showModal()

  try {
    const { default: QRCode } = await import('qrcode')
    const dataUrl = await QRCode.toDataURL(url, { scale: 8, margin: 4 })
    if (link.value === url) image.value = dataUrl
  } catch {
    if (link.value === url) error.value = true
  }
}

defineExpose({ show })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="short-link-qr-title" @close="reset">
    <div class="dialog-heading">
      <h2 id="short-link-qr-title">短網址 QR Code</h2>
      <form method="dialog">
        <button class="secondary" type="submit" autofocus>關閉</button>
      </form>
    </div>
    <a :href="link" target="_blank" rel="noopener noreferrer">{{ link }}</a>

    <p v-if="error" class="error" role="alert">無法產生 QR Code，請關閉後再試一次。</p>
    <template v-else-if="image">
      <div class="qr-code">
        <img :src="image" alt="短網址的 QR Code">
        <a class="secondary download" :href="image" :download="filename">下載 PNG</a>
      </div>
    </template>
    <p v-else role="status">正在產生 QR Code…</p>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(25rem, calc(100% - 2rem));
  padding: 1.25rem;
  margin: auto;
  border: 1px solid var(--line);
  border-radius: 12px;
  color: var(--forest);
  overflow-wrap: anywhere;
}
dialog::backdrop { background: rgb(15 36 21 / 55%); }
.dialog-heading { display: flex; justify-content: space-between; align-items: center; gap: .75rem; margin-bottom: .75rem; }
img { display: block; width: min(100%, 15rem); height: auto; margin: 1rem auto; }
.download { display: inline-flex; align-items: center; text-decoration: none; }
.qr-code { text-align: center; }
</style>
