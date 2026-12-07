<script setup>
defineProps(['authError', 'signingIn'])
const email = defineModel('email')
const password = defineModel('password')
const emit = defineEmits(['login'])
</script>

<template>
  <main class="shell auth-layout">
    <div class="auth-intro">
      <span class="hero-mark" aria-hidden="true">↗</span>
      <h1>短網址管理</h1>
      <p>建立、整理和分享你的短網址。</p>
    </div>
    <section class="panel login-panel" aria-labelledby="login-title">
      <h2 id="login-title">登入</h2>
      <form class="login-form" @submit.prevent="emit('login')">
        <label for="email">電子郵件</label>
        <input id="email" v-model="email" type="email" autocomplete="username" required placeholder="you@example.com">
        <label for="password">密碼</label>
        <input id="password" v-model="password" type="password" autocomplete="current-password" required>
        <p v-if="authError" class="error" role="alert">{{ authError }}</p>
        <button class="primary" :disabled="signingIn">{{ signingIn ? '登入中…' : '登入' }}</button>
      </form>
    </section>
  </main>
</template>
