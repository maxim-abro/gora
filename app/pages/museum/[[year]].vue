<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Monitor } from '@lucide/vue'
import { projects } from '#shared/projects'
import { museumPath } from '#shared/site'
import { eras } from '#shared/museum'

definePageMeta({
  middleware(to) {
    const year = String(to.params.year || to.query.era || '2000')
    if (!eras.some(era => era.year === year)) throw createError({ statusCode: 404 })
    if ('era' in to.query || to.params.year === '2000') {
      return navigateTo(museumPath(year), { redirectCode: 301, replace: true })
    }
  },
})

const museum = projects.find(p => p.id === 'museum')!
const route = useRoute()
const era = computed(() => eras.find(item => item.year === (route.params.year || '2000')) ?? eras[0])
const index = ref(0)
const exhibit = computed(() => era.value.exhibits[index.value])
const revealed = ref(false)

function selectExhibit(next: number) {
  index.value = next
  revealed.value = false
}

watch(era, () => selectExhibit(0))
</script>

<template>
  <section class="shell catalog" aria-labelledby="museum-heading">
    <div class="catalog-header">
      <h1 id="museum-heading" class="page-title"><Monitor />Музей интернета<span class="sr-only"> {{ era.year }}-х</span></h1>
      <nav class="filters" aria-label="Эпохи интернета">
        <NuxtLink
          v-for="item in eras" :key="item.year"
          :to="museumPath(item.year)"
          :aria-current-value="era === item ? 'true' : 'false'"
        >
          {{ item.year }}-е
        </NuxtLink>
      </nav>
    </div>

    <MuseumHistoryLink />

    <article class="overflow-hidden rounded-2xl border border-line bg-panel lg:grid lg:grid-cols-[53%_1fr]">
      <div class="relative">
        <img width="960" height="540" fetchpriority="high" :src="'/art/' + era.cover + '.webp'" :alt="era.alt" class="aspect-video h-full w-full object-cover" />
        <FavoriteButton :project="museum" />
      </div>
      <div class="flex flex-col justify-center gap-6 p-5 sm:p-8 xl:p-10">
        <div aria-live="polite">
          <h2 class="mb-3">{{ exhibit.name }}</h2>
          <p class="leading-relaxed text-[#c2c7d2]">{{ exhibit.text }}</p>
          <p v-if="revealed" class="mt-4 rounded-lg bg-black/40 p-3 font-mono text-accent">{{ exhibit.result }}</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <button v-if="!revealed" class="btn primary" @click="revealed = true">{{ exhibit.action }}</button>
          <button class="btn secondary" @click="selectExhibit((index + 1) % era.exhibits.length)">
            {{ index === era.exhibits.length - 1 ? 'В начало' : 'Дальше' }}
          </button>
        </div>
      </div>
    </article>
    <div class="mt-5 grid gap-2 sm:grid-cols-3 sm:gap-4" role="group" aria-label="Экспонаты">
      <button
        v-for="(item, i) in era.exhibits" :key="item.name"
        class="rounded-xl border border-line bg-panel px-4 py-4 text-left font-semibold text-muted hover:text-white aria-pressed:border-accent/50 aria-pressed:text-accent"
        :aria-pressed="index === i"
        @click="selectExhibit(i)"
      >
        {{ item.name }}
      </button>
    </div>
  </section>
</template>
