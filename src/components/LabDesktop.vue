<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { LogOut } from '@lucide/vue'
import { projects, type Project } from '../projects'
import SiteVersion from './SiteVersion.vue'

defineEmits<{ open: [project: Project], exit: [] }>()
const clock = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' })
const time = ref(clock.format())
const timer = setInterval(() => { time.value = clock.format() }, 1000)
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <main class="desktop flex min-h-dvh flex-col">
    <h1 class="sr-only">Рабочий стол GORA OS</h1>
    <div class="grid max-w-md flex-1 grid-cols-2 content-start gap-5 p-5 sm:grid-cols-3 sm:p-8">
      <button
        v-for="item in projects" :key="item.id"
        class="flex flex-col items-center gap-2 rounded-lg p-2 text-sm font-semibold hover:bg-white/15"
        @click="$emit('open', item)"
      >
        <img :src="'./art/' + item.id + '.webp'" alt="" class="h-16 w-16 rounded-lg border border-white/40 object-cover" />
        {{ item.title }}
      </button>
    </div>
    <div class="sticky bottom-0 flex items-center justify-between gap-2 border-t border-white/15 bg-slate-950/85 px-4 py-3 backdrop-blur">
      <button class="btn secondary" @click="$emit('exit')"><LogOut :size="17" />Выйти из GORA OS</button>
      <div class="flex flex-col items-end gap-x-4 sm:flex-row sm:items-center">
        <SiteVersion />
        <time class="font-mono">{{ time }}</time>
      </div>
    </div>
  </main>
</template>

<style scoped>
.desktop {
  background: linear-gradient(90deg, #03071899, transparent), url('/art/mountain.webp') 70% center / cover;
  text-shadow: 0 2px 3px #000;
}
</style>
