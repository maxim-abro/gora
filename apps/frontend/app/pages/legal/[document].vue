<script setup lang="ts">
import type { LegalCatalog, LegalKey } from '@gora/shared'
import { legalTitles } from '#shared/site'
import { useSession, errorText } from '~/account'
const key = String(useRoute().params.document) as LegalKey
if (!Object.hasOwn(legalTitles, key)) throw createError({ statusCode: 404 })
const { api } = useSession()
const { customize } = useLegal()
const { data, refresh } = await useFetch<LegalCatalog>('/legal', {
  baseURL: useRuntimeConfig().public.apiOrigin,
  credentials: 'omit',
  timeout: 6000,
  retry: 0,
})
const doc = computed(() => data.value?.documents.find((d) => d.key === key))
const version = computed(() => data.value?.documents.find((d) => d.key === 'contacts')?.version)
const topic = ref(key === 'rights' ? 'rights' : 'privacy'),
  email = ref(''),
  message = ref(''),
  consent = ref(false)
const sent = ref(''),
  pending = ref(false),
  error = ref('')
async function send() {
  if (!consent.value || !version.value || pending.value) return
  pending.value = true
  error.value = ''
  try {
    const reply = await api<{ id: string }>('/legal/requests', {
      topic: topic.value,
      email: email.value.trim(),
      message: message.value.trim(),
      consent: true,
      version: version.value,
    })
    sent.value = reply.id
    message.value = email.value = ''
  } catch (e) {
    error.value = errorText(e)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <article class="shell catalog legal">
    <nav aria-label="Документы">
      <NuxtLink v-for="(label, id) in legalTitles" :key="id" :to="'/legal/' + id">{{ label }}</NuxtLink>
      <button class="text-accent" @click="customize = true">Настройки cookies</button>
    </nav>
    <div class="min-w-0">
      <h1 class="page-title">{{ doc?.title || legalTitles[key] }}</h1>
      <template v-if="doc && data?.operator">
        <p class="text-muted mt-4 text-sm">
          Редакция № {{ doc.version }} от
          {{ new Date(doc.publishedAt).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' }) }} ·
          {{ doc.note }}
        </p>
        <div class="owner">
          <span class="text-muted text-sm"
            >Владелец сайта и оператор персональных данных · физическое лицо</span
          >
          <strong>{{ data.operator.name }}</strong>
          <span>{{ data.operator.address }}</span>
          <a :href="'mailto:' + data.operator.email">{{ data.operator.email }}</a>
        </div>
        <section v-for="(part, i) in doc.body.split(/\n\s*\n/)" :key="i">
          <h2 v-if="/^\d+\. /.test(part)">{{ part.split('\n')[0] }}</h2>
          <p>{{ /^\d+\. /.test(part) ? part.split('\n').slice(1).join('\n') : part }}</p>
        </section>
        <form
          v-if="['contacts', 'rights'].includes(key)"
          method="post"
          class="owner gap-4!"
          @submit.prevent="send"
        >
          <h2>Обращение владельцу</h2>
          <p v-if="sent" role="status">
            Обращение принято. Сохрани номер {{ sent }}. Ответ придёт на указанную почту.
          </p>
          <template v-else>
            <label
              >Тема<select v-model="topic">
                <option value="privacy">Персональные данные</option>
                <option value="rights">Авторские права</option>
                <option value="support">Другой вопрос</option>
              </select></label
            >
            <label
              >Почта для ответа<input
                type="email"
                v-model="email"
                required
                maxlength="254"
                autocomplete="email"
            /></label>
            <label
              >Сообщение<textarea
                v-model="message"
                rows="5"
                minlength="10"
                maxlength="2000"
                required
                placeholder="Опиши ситуацию и укажи ссылку на страницу. Не присылай пароли и документы."
              ></textarea>
            </label>
            <label class="flex gap-3 items-start"
              ><input
                type="checkbox"
                v-model="consent"
                required
                class="accent-accent mt-1 size-4 shrink-0"
              /><span
                >Соглашаюсь на обработку почты и сообщения для ответа на условиях раздела 2 страницы
                <NuxtLink target="_blank" to="/legal/contacts">«Контакты»</NuxtLink>.</span
              ></label
            >
            <p v-if="error" role="alert">{{ error }}</p>
            <button type="submit" class="btn primary justify-self-start" :disabled="pending">
              Отправить обращение
            </button>
          </template>
        </form>
        <NuxtLink v-else to="/privacy-settings" class="inline-block mt-8">Приватность и данные →</NuxtLink>
      </template>
      <p v-else class="mt-6">
        Документы временно недоступны.
        <button class="text-accent" @click="refresh()">Повторить запрос</button>
      </p>
    </div>
  </article>
</template>

<style scoped>
.legal {
  max-width: 70rem;
  display: grid;
  grid-template-columns: 14rem minmax(0, 1fr);
  gap: clamp(2rem, 6vw, 6rem);
  overflow-wrap: anywhere;
}
nav {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  color: #bcc5d4;
  font-size: 0.92rem;
}
nav a,
nav button {
  padding: 0.55rem 0.8rem;
  border-radius: 0.65rem;
}
nav a:hover,
nav a.router-link-active {
  background: #80ed4014;
  color: var(--color-accent);
}
h1 {
  font-size: clamp(1.7rem, 4vw, 2.9rem);
  line-height: 1.13;
}
.owner {
  display: grid;
  gap: 0.35rem;
  background: #141821;
  border-radius: 1rem;
  border: 1px solid #ffffff16;
  padding: clamp(1rem, 3vw, 1.8rem);
  margin-block: 2rem;
}
div a {
  color: var(--color-accent);
}
section {
  margin-top: 1.85rem;
}
h2 {
  font-weight: 750;
  font-size: 1.23rem;
  letter-spacing: -0.02em;
}
section p {
  white-space: pre-line;
  line-height: 1.75;
  color: #c2c9d6;
  margin-top: 0.7rem;
}
input:not([type='checkbox']),
textarea,
select {
  display: block;
  width: 100%;
  margin-top: 0.45rem;
  background: #0b0e14;
  border-radius: 0.65rem;
  border: 1px solid #ffffff30;
  padding: 0.7rem;
}
@media (max-width: 800px) {
  .legal {
    display: flex;
    flex-direction: column-reverse;
  }
  nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>
