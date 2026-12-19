<script setup lang="ts">
import { ChevronsUp, Trophy, Zap } from '@lucide/vue'
import type { Reward } from '~/progress'

defineProps<{ reward?: Reward }>()
</script>

<template>
  <div v-if="reward" class="game-reward" role="status" aria-atomic="true">
    <template v-if="reward.state === 'guest'">
      <NuxtLink class="text-accent" to="/login">Войди в аккаунт</NuxtLink> для получения XP и кристаллов
    </template>
    <template v-else-if="reward.state === 'saving'">Обновляем опыт…</template>
    <template v-else-if="reward.state === 'failed'">
      Не удалось обновить XP
      <button class="text-accent underline" @click="reward.retry">Повторить</button>
    </template>
    <template v-else-if="reward.state === 'saved'">
      <span v-if="reward.xp" class="points"><Zap :size="14" fill="currentColor" />+{{ reward.xp }} XP</span>
      <template v-else>{{ reward.daily && reward.xp === 0 ? 'Сегодня XP уже получен' : 'Прогресс учтён' }}</template>
      <span v-if="reward.crystals && reward.crystals > 0" class="crystals" :aria-label="'Кристаллов получено ' + reward.crystals">
        <CrystalIcon class="size-4" />+{{ reward.crystals }}
      </span>
      <span v-if="reward.level" class="upgrade"><ChevronsUp :size="18" />Уровень {{ reward.level }}!</span>
      <span v-for="title in reward.badges" :key="title" class="medal"><Trophy :size="15" />{{ title }}</span>
    </template>
  </div>
</template>

<style scoped>
.game-reward {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .35rem .55rem;
  font-size: .8rem;
  line-height: 1.4;
  color: #bec6d2;
}
.game-reward span { display: inline-flex; gap: .28rem; align-items: center; font-weight: 700; }
.points { padding: .15rem .48rem; background: #80ed4519; color: var(--color-accent); border-radius: .45rem; }
.crystals { color: #84eaff; background: #54deff14; padding: .15rem .48rem; border-radius: .45rem; }
.upgrade { color: var(--color-accent); }
.medal { color: #ffd479; }
@media (prefers-reduced-motion: no-preference) {
  .game-reward span { animation: reveal .3s ease-out; }
  @keyframes reveal { from { opacity: 0; transform: translateY(.35rem); } }
}
</style>
