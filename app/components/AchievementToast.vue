<script setup lang="ts">
import { Trophy, X } from '@lucide/vue'
import { useSession } from '~/account'
import { achievementIcon } from '~/achievementIcons'
import type { AchievementNotice } from '~/progress'

const { progress, inbox, toastHost } = useSession()
const awards = shallowRef<AchievementNotice[]>([])
let timer: number | undefined

function dismiss() {
  window.clearTimeout(timer)
  awards.value = []
}

// Initial loads restore the inbox silently. Combine badges earned in a single round.
watch(progress, (after, before) => {
  if (!after || !before) return dismiss()
  const known = new Set(before.notifications.map(n => n.id))
  const fresh = inbox.value.filter(n => !n.read && !known.has(n.id))
  const unread = new Set(inbox.value.filter(n => !n.read).map(n => n.id))
  awards.value = [...awards.value.filter(n => unread.has(n.id)), ...fresh]
  if (!fresh.length) return
  window.clearTimeout(timer)
  timer = window.setTimeout(dismiss, 5500)
}, { flush: 'sync' })
onUnmounted(dismiss)
</script>

<template>
  <!-- Modal games are in the browser's top layer. Keep the alert inside the active dialog. -->
  <Teleport v-if="awards.length" :to="toastHost || 'body'">
    <div class="toast" @keydown.stop>
      <div class="symbol">
        <component :is="awards.length > 1 ? Trophy : achievementIcon(awards[0].id)" :size="24" />
      </div>
      <div role="status" aria-atomic="true">
        <small>{{ awards.length > 1 ? 'Новые достижения' : 'Новое достижение' }}</small>
        <div v-for="entry in awards" :key="entry.id" class="award">
          <strong>{{ entry.badge.title }}</strong><span>+{{ entry.badge.bonus }} XP</span>
        </div>
      </div>
      <button aria-label="Скрыть уведомление" @click="dismiss"><X :size="17" /></button>
    </div>
  </Teleport>
</template>

<style scoped>
.toast {
  position: fixed; z-index: 80; bottom: max(1.2rem, env(safe-area-inset-bottom)); right: 1.2rem;
  display: grid; grid-template-columns: auto 1fr auto; align-items: center;
  width: min(22.5rem, 92vw); gap: .9rem; padding: 1rem .8rem 1rem 1rem; border-radius: 1rem;
  background: linear-gradient(115deg, #28281f, #151b23 65%); border: 1px solid #ffd17473;
  box-shadow: 0 .7rem 2rem #0007; text-align: left; font: 500 1rem/1.45 var(--font-sans); color: white;
  animation: unlock .25s ease-out;
}
.symbol { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: .85rem; background: #ffd17419; color: #ffd174; }
small { display: block; color: #ffd174; font-size: .78rem; font-weight: 640; }
.award { display: flex; flex-wrap: wrap; gap: .1rem .55rem; align-items: center; }
.award span { color: var(--color-accent); white-space: nowrap; font-weight: 700; font-size: .82rem; }
button { display: grid; place-items: center; width: 2rem; height: 2rem; color: var(--color-muted); }
button:hover { color: white; }
@keyframes unlock { from { transform: translateY(.7rem); opacity: 0; } }
@media (max-width: 760px) {
  .toast { right: 4vw; bottom: auto; top: max(.7rem, env(safe-area-inset-top)); padding: .8rem .55rem .8rem .8rem; gap: .6rem; font-size: .92rem; }
}
</style>
