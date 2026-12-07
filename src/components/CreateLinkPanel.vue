<script setup>
import { ref } from 'vue'

defineProps(['creating', 'busy', 'createError', 'created'])
const url = defineModel('url')
const code = defineModel('code')
const lifetime = defineModel('lifetime')
const advanced = defineModel('advanced')
const emit = defineEmits(['create'])
const urlInput = ref(null)
defineExpose({ focus: () => urlInput.value?.focus() })
</script>

<template>
  <section class="panel create-panel" aria-labelledby="create-title">
    <h2 id="create-title">建立短網址</h2>
    <form @submit.prevent="emit('create')">
      <label for="original-url">原始網址</label>
      <div class="url-field">
        <input id="original-url" ref="urlInput" v-model="url" type="url" required maxlength="2048" placeholder="https://example.com/your-link">
        <button class="primary create-action" :disabled="busy">
          {{ creating ? '建立中…' : '建立短網址' }} <span aria-hidden="true">↗</span>
        </button>
      </div>

      <button type="button" class="quiet advanced-action" :aria-expanded="advanced" aria-controls="advanced-options" @click="advanced = !advanced">
        <span aria-hidden="true">{{ advanced ? '−' : '+' }}</span> 進階設定
      </button>
      <div v-show="advanced" id="advanced-options" class="advanced-fields">
        <div>
          <label for="custom-code">自訂短碼</label>
          <input id="custom-code" v-model="code" placeholder="留空則自動產生" maxlength="6" :disabled="!advanced" pattern="[A-Za-z0-9_\-]+" title="最多 6 個英數字、底線或連字號">
        </div>
        <div>
          <label for="lifetime">多久後過期</label>
          <select id="lifetime" v-model="lifetime">
            <option value="">預設（1 天）</option>
            <option value="1">1 小時</option>
            <option value="6">6 小時</option>
            <option value="24">1 天</option>
            <option value="168">7 天</option>
            <option value="720">30 天</option>
            <option value="never">永不過期</option>
          </select>
        </div>
      </div>
      <p v-if="createError" class="error" role="alert">{{ createError }}</p>
    </form>
    <p v-if="created" class="create-status" role="status">短網址已建立。</p>
  </section>
</template>

<style scoped>
.create-status { margin-top: .75rem; color: var(--green); }
</style>
