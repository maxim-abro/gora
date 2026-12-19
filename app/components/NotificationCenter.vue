<script setup lang="ts">
import { Bell, BellRing, CheckCheck, ChevronRight, X } from '@lucide/vue'
import { useSession } from '~/account'
import { achievementIcon } from '~/achievementIcons'
import type { AchievementNotice } from '~/progress'

const open = defineModel<boolean>({ required: true })
const route = useRoute()
const emit = defineEmits<{ open: [] }>()
const { account, inbox, markRead, progress, progressFailed, syncProgress } = useSession()
const unread = computed(() => inbox.value.filter(n => !n.read))
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const pending = ref(false)
const error = ref('')
const format = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
})

function dismiss() {
  open.value = false
  trigger.value?.focus({ preventScroll: true })
}
watch(open, (shown, _, cleanup) => {
  if (!shown) return
  emit('open')
  error.value = ''
  void syncProgress()
  function outside(e: Event) {
    if (e.target instanceof Node && !root.value?.contains(e.target)) open.value = false
  }
  function escape(e: KeyboardEvent) {
    if (e.key === 'Escape') dismiss()
  }
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
  document.addEventListener('keydown', escape)
  cleanup(() => {
    document.removeEventListener('pointerdown', outside)
    document.removeEventListener('focusin', outside)
    document.removeEventListener('keydown', escape)
  })
})

async function read(item?: AchievementNotice) {
  if (pending.value) return
  const user = account.value?.id
  const ids = item ? (item.read ? [] : [item.id]) : unread.value.map(n => n.id)
  error.value = ''
  pending.value = true
  try {
    await markRead(ids)
    if (!open.value || account.value?.id !== user || !item) return
    open.value = false
    if (route.name === 'account' && route.query.achievement === item.id) {
      await navigateTo('/account', { replace: true })
    }
    await navigateTo({ path: '/account', query: { achievement: item.id } })
  } catch {
    error.value = 'Не удалось отметить уведомления. Попробуй ещё раз.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div ref="root" class="notifications">
    <button ref="trigger" class="icon-btn bell" :aria-expanded="open"
      :aria-label="unread.length ? 'Уведомления, непрочитанных ' + unread.length : 'Уведомления'"
      aria-controls="notification-panel" title="Уведомления" @click="open = !open">
      <component :is="unread.length ? BellRing : Bell" :size="21" />
      <span v-if="unread.length" class="count">{{ unread.length }}</span>
    </button>
    <section v-if="open" id="notification-panel" aria-labelledby="notification-title" class="panel">
      <div class="top">
        <h2 id="notification-title">Уведомления</h2>
        <button class="icon-btn" aria-label="Закрыть уведомления" @click="dismiss"><X :size="19" /></button>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="progressFailed" class="error" role="alert">
        Не удалось обновить список. <button class="underline" @click="syncProgress()">Повторить</button>
      </p>
      <p v-else-if="!progress" class="empty" role="status">Загружаем уведомления…</p>
      <div v-else-if="!inbox.length" class="empty">
        <Bell :size="30" />
        <b>Уведомлений пока нет</b>
        <p>Здесь появятся твои новые достижения.</p>
      </div>
      <ul v-if="inbox.length" aria-label="Полученные достижения">
        <li v-for="item in inbox" :key="item.id">
          <button class="item" :class="{ unread: !item.read }" :aria-disabled="pending" @click="read(item)">
            <span class="medal"><component :is="achievementIcon(item.id)" :size="21" /></span>
            <span class="copy">
              <small>{{ item.read ? 'Достижение' : 'Новое достижение' }}</small>
              <strong>{{ item.badge.title }} <span>+{{ item.badge.bonus }} XP</span></strong>
              <time v-if="item.createdAt" :datetime="item.createdAt">{{ format.format(new Date(item.createdAt)) }}</time>
            </span>
            <i v-if="!item.read" aria-hidden="true"></i>
            <ChevronRight v-else :size="16" />
          </button>
        </li>
      </ul>
      <div v-if="inbox.length" class="actions">
        <button v-if="unread.length" :disabled="pending" @click="read()">
          <CheckCheck :size="18" /> Прочитать все
        </button>
        <span v-else role="status"><CheckCheck :size="18" /> Всё прочитано</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.notifications { position: relative; display: flex; }
.bell[aria-expanded=true] { color: var(--color-accent); background: #80ed4515; }
.count {
  position: absolute; top: -.1rem; right: -.18rem; padding-inline: .23rem; min-width: 1.26rem;
  height: 1.26rem; display: grid; place-items: center; color: #102506; background: var(--color-accent);
  border: 2px solid var(--color-base); border-radius: 2rem; font-size: .69rem; font-weight: 800;
}
.panel {
  position: absolute; right: -.65rem; top: calc(100% + 1rem); width: min(24rem, 92vw);
  background: #11151e; border-radius: 1rem; border: 1px solid #343b47; box-shadow: 0 1rem 4rem #000a;
  display: flex; flex-direction: column; overflow: hidden; max-height: min(33rem, calc(100dvh - var(--header) - 1.5rem));
}
.top { display: flex; align-items: center; justify-content: space-between; padding: .7rem .75rem .7rem 1.2rem; border-bottom: 1px solid var(--color-line); }
h2 { font-size: 1.16rem; }
.empty { display: grid; gap: .6rem; justify-items: center; padding: 2rem; color: var(--color-muted); text-align: center; font-size: .89rem; }
.empty b { margin-top: .4rem; font-size: 1rem; color: white; }
.empty svg { color: var(--color-accent); }
.error { padding: .7rem 1.2rem; color: #ffaaa6; font-size: .85rem; }
ul { overflow-y: auto; overscroll-behavior: contain; }
li + li { border-top: 1px solid var(--color-line); }
.item { width: 100%; padding: 1rem 1.15rem; display: grid; grid-template-columns: auto 1fr 1rem; gap: .9rem; align-items: center; text-align: left; color: #a8b0c0; }
.item.unread { background: linear-gradient(100deg,#1a2922,#131e21); }
.item:hover { background: #202835; }
.item:focus-visible { outline-offset: -3px; }
.medal { display: grid; place-items: center; width: 2.55rem; height: 2.55rem; border-radius: .85rem; background: #272d38; }
.unread .medal { background: #ffd1741c; color: #ffd174; }
.copy { display: grid; gap: .12rem; }
.copy small, time { font-size: .75rem; }
time { margin-top: .15rem; }
.copy strong { display: flex; align-items: center; flex-wrap: wrap; gap: .15rem .5rem; font-size: .94rem; color: #eceff6; }
.copy strong span { font-size: .75rem; white-space: nowrap; color: #c1c9d6; }
.unread strong span, .unread small { color: var(--color-accent); }
.item i { width: .5rem; height: .5rem; border-radius: 50%; background: var(--color-accent); justify-self: center; }
.actions { display: grid; border-top: 1px solid var(--color-line); }
.actions > * { min-height: 3.1rem; display: flex; align-items: center; justify-content: center; gap: .45rem; font-size: .83rem; font-weight: 650; color: var(--color-muted); }
.actions button { color: var(--color-accent); }
.actions button:hover { background: #80ed4510; }
@media (max-width: 760px) {
  .panel { position: fixed; top: calc(var(--header) + .4rem); width: min(24rem, 92%); right: 4%; }
}
@media (max-width: 380px) {
  .bell { width: 2.2rem; }
  .item { padding: .9rem; gap: .65rem; }
}
</style>
