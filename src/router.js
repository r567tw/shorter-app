import { createRouter, createWebHashHistory } from 'vue-router'
import { token } from './session.js'
import LoginView from './views/LoginView.vue'
import ShortLinksView from './views/ShortLinksView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/links', name: 'links', component: ShortLinksView },
    { path: '/:pathMatch(.*)*', redirect: { name: 'links' } },
  ],
})

router.beforeEach((to) => {
  if (to.name === 'links' && !token.value) return { name: 'login' }
  if (to.name === 'login' && token.value) return { name: 'links' }
})

export default router
