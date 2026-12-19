<script setup lang="ts">
import { X } from '@lucide/vue'
import { useSession } from '~/account'
import type { InboxItem } from '~/notifications'

const { progress, inbox, toastHost, questionHost, notificationsOpen } = useSession()
const host = computed(() => questionHost.value ?? toastHost.value)
const entries = shallowRef<InboxItem[]>([])
let timer: number | undefined

function dismiss() {
  window.clearTimeout(timer)
  entries.value = []
}

// Initial loads restore the inbox silently. Combine related events into one alert.
watch(progress, (after, before) => {
  if (!after || !before || notificationsOpen.value) return dismiss()
  const known = new Set(before.notifications.map(n => n.id))
  const fresh = inbox.value.filter(n => !n.read && !known.has(n.id))
  const unread = new Set(inbox.value.filter(n => !n.read).map(n => n.id))
  entries.value = [...fresh, ...entries.value.filter(n => unread.has(n.id))]
  if (!fresh.length) return
  window.clearTimeout(timer)
  timer = window.setTimeout(dismiss, 5500)
}, { flush: 'sync' })
watch(notificationsOpen, open => { if (open) dismiss() })
onUnmounted(dismiss)
</script>

<template>
  <!-- Modal games are in the browser's top layer. Keep the alert inside the active dialog. -->
  <Teleport v-if="entries.length" :to="host || 'body'">
    <div class="toast" :class="{ modal: host }" @keydown.stop>
      <div role="status" aria-atomic="true" class="events">
        <div v-for="entry in entries.slice(0, 3)" :key="entry.id" class="event" :class="entry.tone">
          <div class="symbol"><component :is="entry.icon" :size="24" /></div>
          <div class="min-w-0">
            <small>{{ entry.label }}</small>
            <div class="summary">
              <strong>{{ entry.title }}</strong><span v-if="entry.bonus">+{{ entry.bonus }} XP</span>
            </div>
          </div>
        </div>
        <small v-if="entries.length > 3">Ещё {{ entries.length - 3 }} в уведомлениях</small>
      </div>
      <button aria-label="Скрыть уведомление" @click="dismiss"><X :size="17" /></button>
    </div>
  </Teleport>
</template>

<style scoped>
.toast {
  position: fixed; z-index: 80; bottom: max(1.2rem, env(safe-area-inset-bottom)); right: 1.2rem;
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start;
  width: min(22.5rem, 92vw); gap: .9rem; padding: 1rem .8rem 1rem 1rem; border-radius: 1rem;
  background: linear-gradient(115deg, #28281f, #151b23 65%); border: 1px solid #ffd17473;
  box-shadow: 0 .7rem 2rem #0007; text-align: left; font: 500 1rem/1.45 var(--font-sans); color: white;
  pointer-events: none;
  animation: unlock .25s ease-out;
}
.events { display: grid; gap: .75rem; }
.event { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: .8rem; overflow-wrap: anywhere; --tint: #ffd174; }
.event + .event { border-top: 1px solid #ffffff1a; padding-top: .7rem; }
.level { --tint: #b5a5ff; }
.approved { --tint: var(--color-accent); }
.suggested { --tint: #7dc7ff; }
.rejected { --tint: #ff9b9b; }
.symbol { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: .85rem; background: color-mix(in srgb, var(--tint) 12%, transparent); color: var(--tint); }
small { display: block; color: var(--tint, #ffd174); font-size: .78rem; font-weight: 640; }
.summary { display: flex; flex-wrap: wrap; gap: .1rem .55rem; align-items: center; }
.summary strong { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.summary span { color: var(--color-accent); white-space: nowrap; font-weight: 700; font-size: .82rem; }
button { pointer-events: auto; display: grid; place-items: center; width: 2rem; height: 2rem; color: var(--color-muted); }
button:hover { color: white; }
@keyframes unlock { from { transform: translateY(.7rem); opacity: 0; } }
@media (max-width: 760px) {
  .toast:not(.modal) { top: calc(var(--header) + .5rem); }
  .toast { right: 4vw; bottom: auto; top: max(.7rem, env(safe-area-inset-top)); padding: .8rem .55rem .8rem .8rem; gap: .6rem; font-size: .92rem; }
}
</style>
