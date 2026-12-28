<script setup lang="ts">
import { ChevronDown, Gift, Zap } from '@lucide/vue'
import type { Progress } from '~/progress'

const { progress } = defineProps<{ progress: Progress; publicView?: boolean; freePacks?: number }>()
const { allowed } = useAvailability()
const percent = computed(() => ((progress.xp - progress.floor) / (progress.next - progress.floor)) * 100)

const route = useRoute()
const selected = computed(() => (route.name === 'account' ? route.query.level : undefined))
const panel = ref<HTMLElement>()
function reveal() {
  if (!selected.value) return
  panel.value?.focus({ preventScroll: true })
  panel.value?.scrollIntoView({ block: 'center' })
}
onMounted(reveal)
watch(selected, reveal, { flush: 'post' })
</script>

<template>
  <section
    ref="panel"
    :tabindex="selected ? -1 : undefined"
    :class="{ selected }"
    class="level-panel"
    aria-labelledby="level-title"
  >
    <div class="flex items-center gap-4 sm:gap-5">
      <svg class="crest" viewBox="0 0 80 86" fill="none" aria-hidden="true">
        <path d="M40 2 77 22V64L40 84 3 64V22Z" fill="#152c27" stroke="#80ed45" stroke-width="2" />
        <path d="M40 9 71 26V60L40 77 9 60V26Z" fill="#0b191a" stroke="#80ed4540" />
        <g fill="#80ed45">
          <path d="M37 30h6v5h5v7h5v7h5v7h5v5H17v-5h5v-7h5v-7h5v-7h5z" />
          <path d="M38 17h14v7H41v7h-3z" />
        </g>
        <path d="M27 56v-5h5v-6h5v4h5v-7h4v8h5v6z" fill="#152c27" />
        <path d="M19 31h3v3h-3zm39 5h3v3h-3zM39 66h3v3h-3z" fill="white" />
      </svg>
      <div>
        <h2 id="level-title">Уровень {{ progress.level }}</h2>
        <p class="mt-1 inline-flex items-center gap-1.5 font-bold text-accent">
          <Zap :size="17" fill="currentColor" />{{ progress.xp.toLocaleString('ru-RU') }} XP
        </p>
      </div>
    </div>
    <div class="mt-6 flex flex-wrap justify-between gap-1 text-sm">
      <span>До уровня {{ progress.level + 1 }}</span>
      <strong>{{ progress.next - progress.xp }} XP</strong>
    </div>
    <div
      class="meter"
      role="progressbar"
      aria-label="Опыт до следующего уровня"
      :aria-valuemin="progress.floor"
      :aria-valuemax="progress.next"
      :aria-valuenow="progress.xp"
    >
      <div :style="{ width: percent + '%' }"></div>
    </div>
    <NuxtLink
      v-if="!publicView && freePacks && allowed('shop')"
      to="/shop"
      class="mt-4 flex items-center gap-2 font-semibold text-accent hover:underline"
    >
      <Gift :size="18" />Бесплатных паков · {{ freePacks }} <span aria-hidden="true">→</span>
    </NuxtLink>
    <p v-if="!publicView" class="mt-3 text-sm text-muted">
      За каждый новый уровень — бесплатный пак, за каждый пятый — три. Каждые 10 уровней до 100-го — новая
      рамка.
    </p>
    <details v-if="!publicView">
      <summary>Как получать XP <ChevronDown :size="18" /></summary>
      <ul>
        <li v-for="source in progress.sources" :key="source.label">
          <span
            >{{ source.label }} <small v-if="source.count">× {{ source.count }}</small></span
          >
          <b>+{{ source.xp }} XP</b>
        </li>
        <li>
          <span>Бонусы за открытые достижения</span><b>{{ progress.bonus }} XP</b>
        </li>
      </ul>
      <p>
        Каждый тест и каждый герой дают XP раз в день. В «Колбе RGB» учитываются первые
        {{ progress.colorLimit }} разных оттенков за день. Счётчик обновляется в 00:00 UTC.
      </p>
      <p>
        В «Кинодуэли» доиграй турнир до конца. Каждая из трёх подборок даёт XP раз в день. Переигрывание той
        же сетки повторно не засчитывается.
      </p>
      <p>
        В «Сложных выборах» засчитывается первый ответ на каждый вопрос. За каждое достижение бонус
        начисляется один раз.
      </p>
    </details>
  </section>
</template>

<style scoped>
.level-panel.selected {
  border-color: #b5a5ff;
  box-shadow: 0 0 0 3px #b5a5ff24;
}
.level-panel {
  padding: clamp(1.2rem, 2.5vw, 2rem);
  border-radius: 1.35rem;
  background: linear-gradient(120deg, #141b24f5, #0f1725ce);
  border: 1px solid #ffffff25;
  backdrop-filter: blur(16px);
  box-shadow: 0 1rem 2rem #0002;
  font-variant-numeric: tabular-nums;
}
.crest {
  width: clamp(3.7rem, 6.3vw, 5rem);
  filter: drop-shadow(0 0.4rem 0.9rem #80ed4518);
}
h2 {
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 760;
  letter-spacing: -0.045em;
  line-height: 1.2;
}
.meter {
  background: #ffffff1a;
  margin: 0.7rem 0 1.6rem;
  border-radius: 0.4rem;
  overflow: hidden;
}
.meter:last-child {
  margin-bottom: 0;
}
.meter div {
  background: linear-gradient(90deg, #5bbf2a, var(--color-accent));
  height: 0.65rem;
  border-radius: 0.4rem;
}
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 650;
  font-size: 0.9rem;
}
summary::-webkit-details-marker {
  display: none;
}
summary:hover {
  color: var(--color-accent);
}
details[open] svg {
  transform: rotate(180deg);
}
ul {
  display: grid;
  gap: 0.62rem;
  padding-block: 1rem;
}
li {
  display: flex;
  justify-content: space-between;
  gap: 0.85rem;
  font-size: 0.84rem;
}
li b {
  color: var(--color-accent);
  white-space: nowrap;
}
small {
  color: #adb6c6;
  font-size: 0.8rem;
  white-space: nowrap;
}
li:last-child {
  border-top: 1px solid #ffffff24;
  padding-top: 0.62rem;
}
details p {
  font-size: 0.8rem;
  line-height: 1.6;
  color: #bbc2ce;
}
details p + p {
  margin-top: 0.55rem;
}
</style>
