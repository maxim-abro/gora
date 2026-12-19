<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Check, LoaderCircle, X } from '@lucide/vue'
import { useSession, errorText } from '~/account'
import type { Action, AdminQuestion, Suggestion } from './questions'

const { account, api, progress, questionHost } = useSession()

const props = defineProps<{ action: Action; item?: AdminQuestion; highlight?: string }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const dialog = ref<HTMLDialogElement>()
const busy = ref(false)
const sent = ref('')
const issue = ref('')
const left = ref(props.item?.left ?? '')
const right = ref(props.item?.right ?? '')
const suggesting = props.action === 'suggest'
const destructive = props.action === 'delete' || props.action === 'reject'
const [heading, confirm, note] = {
  suggest: ['Предложить вопрос', 'Отправить на проверку', 'Придумай два варианта. После одобрения пара появится в игре без твоего имени.'],
  create: ['Новый вопрос', 'Опубликовать', 'Оба варианта сразу появятся в игре.'],
  edit: ['Изменить вопрос', 'Сохранить', 'Голоса сохранятся за своими сторонами. Для другой пары создай новый вопрос.'],
  delete: ['Удалить вопрос?', 'Удалить', 'Вопрос исчезнет из игры и списка. Голоса останутся в базе.'],
  approve: ['Одобрить вопрос', 'Одобрить и опубликовать', 'Можно исправить формулировки перед публикацией.'],
  reject: ['Отклонить вопрос?', 'Отклонить', 'Пара не попадёт в игру. Автор получит уведомление об отклонении.'],
}[props.action]
const history = ref<Suggestion[]>([])
// Update a still-open suggestion form as soon as the moderator decides.
const reviewed = computed(() => history.value.map(q => {
  if (q.status !== 'pending') return q
  const notice = progress.value?.notifications.find(n =>
    (n.kind === 'approved' || n.kind === 'rejected') && n.questionId === q.id)
  if (notice?.kind !== 'approved' && notice?.kind !== 'rejected') return q
  return { ...q, status: notice.status, left: notice.left, right: notice.right }
}))
const latest = computed(() => reviewed.value.find(q => q.id === sent.value)?.status)
const historyError = ref('')
const labels = { pending: 'На проверке', published: 'Опубликован', rejected: 'Отклонён', deleted: 'Снят с публикации' }
const normalize = (value: string) => value.trim().replace(/\s+/gu, ' ').normalize('NFC')
const identical = computed(() => !!left.value.trim() && normalize(left.value).toLowerCase() === normalize(right.value).toLowerCase())

async function loadMine() {
  const id = account.value?.id
  if (!suggesting || !id) return
  historyError.value = ''
  try {
    const data = await api<{items: Suggestion[]}>('/choices/suggestions')
    if (id !== account.value?.id) return
    history.value = data.items
    if (!props.highlight || sent.value) return
    // The personal list covers 30 submissions. An older decision is still in the inbox.
    if (!data.items.some(q => q.id === props.highlight)) {
      const entry = progress.value?.notifications.find(n =>
        (n.kind === 'approved' || n.kind === 'rejected') && n.questionId === props.highlight)
      if (entry?.kind === 'approved' || entry?.kind === 'rejected') {
        history.value = [{ id: entry.questionId, left: entry.left, right: entry.right,
          status: entry.status, createdAt: entry.createdAt ?? '' }, ...data.items]
      }
    }
    await nextTick()
    dialog.value?.querySelector('[data-highlight]')?.scrollIntoView({ block: 'center' })
  } catch (e) { historyError.value = errorText(e) }
}

onMounted(() => {
  dialog.value?.showModal()
  void loadMine()
})
watch(() => account.value?.id, () => {
  history.value = []
  if (!account.value || !suggesting) dialog.value?.close()
  else void loadMine()
})

async function submit() {
  if (busy.value || identical.value) return
  const item = props.item
  const pair = { left: normalize(left.value), right: normalize(right.value) }
  const base = '/admin/choices'
  busy.value = true
  issue.value = ''
  try {
    if (suggesting) {
      const saved = await api<{ id: string }>('/choices/suggestions', pair)
      sent.value = saved.id
      left.value = right.value = ''
      await loadMine()
      return
    }
    if (props.action === 'create') await api(base, pair)
    else if (item) {
      const path = base + '/' + item.id
      const version = item.version
      if (props.action === 'edit') await api(path, { ...pair, version }, 'PATCH')
      if (props.action === 'delete') await api(path, { version }, 'DELETE')
      if (props.action === 'approve') await api(path + '/approve', { ...pair, version })
      if (props.action === 'reject') await api(path + '/reject', { version })
    }
    emit('saved')
    dialog.value?.close()
  } catch (e) { issue.value = errorText(e) }
  finally { busy.value = false }
}
</script>

<template>
  <dialog ref="dialog" class="pair-dialog" aria-labelledby="pair-heading" @close="emit('close')" @cancel="busy && $event.preventDefault()">
    <header class="flex items-center justify-between gap-2">
      <h2 id="pair-heading" class="text-xl font-bold tracking-tight sm:text-2xl">{{ heading }}</h2>
      <button class="icon-btn -mr-2" aria-label="Закрыть форму" :disabled="busy" @click="dialog?.close()"><X :size="21"/></button>
    </header>
    <template v-if="suggesting && !account">
      <p class="my-5 text-muted">Войди в аккаунт, чтобы отправить свою пару и следить за её статусом.</p>
      <NuxtLink class="btn primary w-full" to="/login?next=choices">Войти и предложить вопрос</NuxtLink>
    </template>
    <template v-else>
      <div v-if="sent" class="mt-4">
        <p role="status" class="flex items-center gap-2" :class="latest === 'rejected' ? 'text-red-300' : 'text-accent'">
          <X v-if="latest === 'rejected'" :size="20"/><Check v-else :size="20"/>
          {{ latest === 'published' ? 'Вопрос одобрен' : latest === 'rejected' ? 'Вопрос отклонён' : 'Вопрос отправлен на проверку' }}
        </p>
        <button class="btn secondary mt-5 w-full" @click="sent = ''">Предложить ещё</button>
      </div>
      <form v-else @submit.prevent="submit">
        <p class="my-4 text-sm leading-relaxed text-muted">{{ note }}</p>
        <div v-if="destructive" class="pair-summary"><b>{{ left }}</b> или <b>{{ right }}</b></div>
        <template v-else>
          <label class="red">Левый вариант <span>{{ left.length }}/120</span>
            <textarea v-model="left" maxlength="120" rows="2" required placeholder="Например, уметь летать" :disabled="busy" />
          </label>
          <label class="blue">Правый вариант <span>{{ right.length }}/120</span>
            <textarea v-model="right" maxlength="120" rows="2" required placeholder="Например, читать мысли" :disabled="busy" />
          </label>
          <p v-if="identical" role="alert" class="mt-3 text-sm text-red-300">Варианты должны отличаться.</p>
        </template>
        <p v-if="issue" role="alert" class="mt-4 text-sm text-red-300">{{ issue }}</p>
        <div class="mt-6 flex flex-wrap justify-end gap-2">
          <button class="btn secondary" type="button" :disabled="busy" @click="dialog?.close()">Отмена</button>
          <button class="btn" :class="destructive ? 'bg-red-400 text-black' : 'primary'" :disabled="busy || !left.trim() || !right.trim() || identical">
            <LoaderCircle v-if="busy" class="animate-spin" :size="17"/>{{ confirm }}
          </button>
        </div>
      </form>
      <p v-if="historyError" class="mt-4 text-sm text-red-300">{{ historyError }}</p>
      <details v-if="suggesting && history.length" class="mt-6 border-t border-line pt-4" :open="!!sent || !!highlight">
        <summary class="cursor-pointer text-sm font-semibold">Мои предложения</summary>
        <div v-for="q in reviewed" :key="q.id" class="pair-summary mt-3" :data-highlight="q.id === highlight || undefined">
          <span :class="q.status === 'published' ? 'text-accent' : q.status === 'pending' ? 'text-amber-300' : 'text-muted'"
            class="mb-1 block text-xs font-semibold">{{ labels[q.status] }}</span>
          {{ q.left }} или {{ q.right }}
        </div>
      </details>
    </template>
    <div ref="questionHost" class="contents"></div>
  </dialog>
</template>

<style scoped>
.pair-dialog { position:fixed; inset:0; margin:auto; width:min(94%,34rem); max-height:90dvh; overscroll-behavior:contain; padding:clamp(1.1rem,4vw,2rem); border-radius:1.2rem; border:1px solid #343946; color:white; background:var(--color-panel); }
.pair-dialog::backdrop { background:#000b; backdrop-filter:blur(6px); }
label { display:block; font-size:.87rem; font-weight:670; margin-top:1.1rem; }
label::before { content:''; display:inline-block; width:.6rem; height:.6rem; margin-right:.5rem; background:var(--side); border-radius:50%; }
.red { --side:#ff7185; }
.blue { --side:#67bcff; }
label span { float:right; font-weight:500; font-size:.8rem; color:var(--color-muted); }
textarea,.pair-summary { border:1px solid #333947; background:#0c1018; padding:.8rem 1rem; border-radius:.75rem; }
textarea { margin-top:.45rem; width:100%; display:block; resize:vertical; font-weight:500; font-size:1rem; }
textarea:focus { outline:none; border-color:var(--side); }
.pair-summary[data-highlight] { border-color: var(--color-accent); background: #80ed4508; }
.pair-summary { overflow-wrap:anywhere; font-size:.9rem; }
button:disabled { opacity:.5; }
@media(max-width:480px) { .btn { width:100%; font-size:.88rem; } form > div:last-child { flex-direction:column-reverse; } }
</style>
