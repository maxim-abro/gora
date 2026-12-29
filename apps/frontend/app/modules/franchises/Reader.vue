<script setup lang="ts">
import type { Article } from '@gora/shared'
import { X, ArrowLeft, ArrowRight, CheckCheck } from '@lucide/vue'
import { useSession, errorText, ApiError } from '~/account'
import Cover from './Cover.vue'
import ArticleBody from './ArticleBody.vue'

const props = defineProps<{ id: string; name: string; read: boolean; first: boolean; last: boolean }>()
const emit = defineEmits<{ step: [number]; close: []; read: [string]; missing: [] }>()
const { api, account, toastHost } = useSession()
const dialog = ref<HTMLDialogElement>()
const article = shallowRef<Article>()
const error = ref(''),
  markError = ref(''),
  busy = ref(false)
const retry = ref(0)
const backdrop = ref(false)
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
watch(
  [() => props.id, retry],
  async ([id], _, cleanup) => {
    const device = new AbortController()
    cleanup(() => device.abort())
    article.value = undefined
    error.value = markError.value = ''
    dialog.value?.scrollTo(0, 0)
    try {
      const result = await api<Article>(
        '/franchises/articles/' + id,
        undefined,
        'GET',
        AbortSignal.any([device.signal, AbortSignal.timeout(12000)]),
      )
      if (!device.signal.aborted) article.value = result
    } catch (e) {
      if (device.signal.aborted) return
      if (e instanceof ApiError && e.status === 404) emit('missing')
      else error.value = errorText(e)
    }
  },
  { immediate: true },
)
async function finish() {
  const id = props.id,
    owner = account.value?.id
  if (!owner || busy.value || props.read) return
  busy.value = true
  markError.value = ''
  try {
    await api('/franchises/reads/' + id, {})
    if (owner === account.value?.id) emit('read', id)
  } catch (e) {
    if (id !== props.id) return
    if (e instanceof ApiError && e.status === 404) emit('missing')
    else markError.value = errorText(e)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <dialog
    ref="dialog"
    :aria-label="article?.title || 'Статья'"
    @cancel.prevent="emit('close')"
    @pointerdown="backdrop = $event.target === dialog"
    @click.self="backdrop && emit('close')"
  >
    <div class="inside">
      <div class="bar">
        <span>{{ name }}</span><button aria-label="Закрыть статью" autofocus @click="emit('close')">
          <X :size="22" />
        </button>
      </div>
      <p v-if="error" class="empty" role="alert">
        {{ error }} <button class="text-accent" @click="retry++">Повторить</button>
      </p>
      <div v-else-if="!article" class="empty" role="status">Открываем статью…</div>
      <article v-else>
        <div class="lead">
          <Cover :source="article.cover" alt="" width="174" height="216" />
          <div>
            <time>{{ article.year }}</time>
            <h2>{{ article.title }}</h2>
            <p>{{ article.summary }}</p>
          </div>
        </div>
        <ArticleBody :body="article.body" />
        <div v-if="account" class="reward">
          <button :disabled="read || busy" class="btn secondary" @click="finish">
            <CheckCheck :size="17" />{{
              read ? 'Прочитано' : busy ? 'Сохраняю…' : 'Отметить прочитанным · +5 XP'
            }}
          </button>
          <small v-if="!read">За три разные статьи — достижение «Летописец».</small>
          <span v-if="markError" role="alert">{{ markError }}</span>
        </div>
        <footer>
          <button :disabled="first" @click="emit('step', -1)"><ArrowLeft :size="17" />Назад</button
          ><button v-if="!last" @click="emit('step', 1)">Дальше<ArrowRight :size="17" /></button
          ><button v-else @click="emit('close')">К хронологии</button>
        </footer>
      </article>
      <div ref="toastHost" class="contents"></div>
    </div>
  </dialog>
</template>
<style scoped>
dialog {
  margin: auto;
  width: min(760px, 94vw);
  max-height: 90dvh;
  border-radius: 21px;
  background: var(--color-panel);
  color: white;
  border: 1px solid #ffffff25;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #030408c7;
  backdrop-filter: blur(7px);
}
.bar,
footer,
footer button,
.reward {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 650;
  font-size: 14px;
}
.bar,
footer {
  justify-content: space-between;
}
.bar {
  position: sticky;
  top: 0;
  padding: 10px 22px;
  background: #12151cf5;
  z-index: 1;
  border-bottom: 1px solid var(--color-line);
  color: #bac2ce;
}
.bar span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bar button {
  display: grid;
  place-items: center;
  min-height: 40px;
  min-width: 40px;
  border-radius: 50%;
  background: #ffffff0b;
}
article {
  padding: clamp(16px, 4vw, 36px);
  overflow-wrap: anywhere;
}
.lead {
  display: grid;
  grid-template-columns: 25% 1fr;
  gap: clamp(16px, 3vw, 30px);
  align-items: center;
  margin-bottom: 26px;
}
.lead img {
  border-radius: 8px;
  width: 100%;
  height: auto;
}
.lead p {
  line-height: 1.6;
  color: #b6bcc8;
}
h2 {
  margin: 8px 0 12px;
  line-height: 1.1;
}
time,
footer button:not(:disabled):hover,
.reward button:disabled {
  color: var(--color-accent);
}
footer {
  margin-top: 24px;
  border-top: 1px solid var(--color-line);
  padding-top: 18px;
}
footer button {
  padding: 10px 0;
}
footer button:disabled {
  opacity: 0.42;
}
.reward {
  margin-top: 24px;
  flex-wrap: wrap;
}
.reward small {
  color: #b6bcc8;
  font-weight: 500;
}
.reward button {
  font-size: 13px;
  white-space: normal;
  min-height: 42px;
}
@media (max-width: 540px) {
  .lead {
    grid-template-columns: 30% 1fr;
  }
  .lead p {
    font-size: 13px;
  }
  h2 {
    font-size: 22px;
  }
  .bar {
    padding: 8px 14px;
  }
}
</style>
