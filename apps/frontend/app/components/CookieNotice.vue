<script setup lang="ts">
import { errorText } from '~/account'
import { X } from '@lucide/vue'
const { state, customize, error, refresh, save } = useLegal()
const selected = ref(false)
const busy = ref(false)
const dismissed = ref(false)
const failure = ref('')
watch([customize, () => state.value?.versions.cookies], () => {
  selected.value = state.value?.analytics === true
  failure.value = ''
  if (customize.value) dismissed.value = false
})
async function choose(granted: boolean) {
  if (!state.value || busy.value) return
  busy.value = true
  try {
    await save('cookies', { version: state.value.versions.cookies, granted })
    customize.value = false
  } catch (e) {
    failure.value = errorText(e)
  } finally {
    busy.value = false
  }
}
function close() {
  dismissed.value = true
  customize.value = false
}
</script>

<template>
  <aside
    v-if="customize || (state?.analytics === null && !dismissed)"
    class="cookie-panel"
    aria-label="Настройки cookies"
  >
    <button class="absolute top-3 right-3 p-1" aria-label="Закрыть настройки cookies" @click="close">
      <X :size="18" />
    </button>
    <h2 class="font-bold text-base pr-5">
      {{ customize ? 'Настройки cookies' : 'Можно собирать статистику?' }}
    </h2>
    <p>
      Необходимые cookies обеспечивают вход и работу игр. С разрешения мы также считаем посещения и запуски
      игр и тестов. <NuxtLink to="/legal/cookies" @click="close">Как это работает</NuxtLink>
    </p>
    <label v-if="customize && state" class="flex items-center gap-2 my-3"
      ><input type="checkbox" v-model="selected" class="accent-accent size-4" />Аналитика GORA</label
    >
    <div v-if="state" class="flex flex-wrap gap-2">
      <button v-if="customize" class="btn primary" :disabled="busy" @click="choose(selected)">
        Сохранить выбор
      </button>
      <template v-else>
        <button class="btn secondary" :disabled="busy" @click="choose(false)">Только необходимые</button>
        <button class="btn secondary" :disabled="busy" @click="choose(true)">Принять все</button>
        <button class="text-accent px-1" @click="customize = true">Настроить</button>
      </template>
    </div>
    <p v-if="failure || error" role="alert">
      {{ failure || error }} <button class="text-accent" @click="refresh()">Обновить</button>
    </p>
  </aside>
</template>

<style scoped>
.cookie-panel h2 {
  font-size: 1.15rem;
  color: #fff;
  letter-spacing: -.025em;
}
.cookie-panel {
  color: #fff;
  position: fixed;
  z-index: 45;
  bottom: max(1rem, env(safe-area-inset-bottom));
  right: 1rem;
  width: min(32rem, 100% - 2rem);
  padding: 1.15rem;
  border: 1px solid #333a47;
  background: #151921;
  box-shadow: 0 12px 55px #0009;
  border-radius: 1.15rem;
  font-size: 0.875rem;
  max-height: 70dvh;
  overflow: auto;
}
p {
  margin: 0.5rem 0 1rem;
  color: #c0c8d6;
  line-height: 1.55;
}
a {
  color: var(--color-accent);
}
.btn {
  padding: 0.62rem 0.8rem;
  font-size: 0.83rem;
  min-height: 2.5rem;
}
</style>
