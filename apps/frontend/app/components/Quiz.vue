<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ mode: 'cinema' | 'raid' }>()
const launch = useLaunch(props.mode)
const movies = [
  {
    question: 'Командировка на один день затянулась. Бухгалтерия отказывается верить, что это всё ещё одно и то же утро.',
    options: ['Начало', 'День сурка', 'Назад в будущее'],
    correct: 1,
  },
  {
    question: 'Сотрудник офиса соглашается на сомнительную таблетку. Через пару дней он уже умеет драться и просит загрузить ему побольше оружия.',
    options: ['Матрица', 'Бойцовский клуб', 'Области тьмы'],
    correct: 0,
  },
  {
    question: 'Учёный остаётся на удалёнке. В одиночку поднимает сельское хозяйство целой планеты.',
    options: ['Интерстеллар', 'Дюна', 'Марсианин'],
    correct: 2,
  },
]
const raid = [
  { question: 'Все готовы. С чего начнёшь?', options: ['Проверю, куда вести босса', 'Раздам бафы группе', 'Выпью зелье на урон'] },
  { question: 'Из-за угла выбежали ещё три моба. Что делаешь?', options: ['Заберу их на себя', 'Спасу мага с 2% здоровья', 'Пора бить по площади!'] },
  { question: 'Снова вайп. Что первым делом ищешь в логах?', options: ['Кто сорвал агро', 'Кому не хватило лечения', 'Где я потерял урон'] },
]
const roles = ['Танк', 'Хилер', 'Боец']
const questions = props.mode === 'cinema' ? movies : raid
const answers = ref<number[]>([])
const heading = ref<HTMLElement>()
watch(() => answers.value.length, () => heading.value?.focus(), { flush: 'post' })
const { reward, record } = useGameReward()
function selectAnswer(index: number) {
  if (answers.value.length >= questions.length) return
  launch.start()
  answers.value.push(index)
  if (answers.value.length === questions.length) {
    void record({ type: 'quiz', mode: props.mode, answers: [...answers.value] })
  }
}
const current = computed(() => questions[answers.value.length])
const score = computed(() => movies.filter((movie, i) => movie.correct === answers.value[i]).length)
const role = computed(() => {
  const count = roles.map((_, i) => answers.value.filter(choice => choice === i).length)
  return Math.max(...count) === 1 ? 'Универсал' : roles[count.indexOf(Math.max(...count))]
})
</script>

<template>
  <div class="space-y-5">
    <template v-if="current">
      <h3 ref="heading" tabindex="-1" class="text-sm font-bold text-accent" aria-describedby="quiz-question">
        Вопрос {{ answers.length + 1 }} из {{ questions.length }}
      </h3>
      <p id="quiz-question" class="min-h-24">{{ current.question }}</p>
      <div class="grid gap-3">
        <button v-for="(answer, i) in current.options" :key="i" class="btn secondary text-left" @click="selectAnswer(i)">
          {{ answer }}
        </button>
      </div>
    </template>
    <template v-else>
      <template v-if="mode === 'cinema'">
        <h3 ref="heading" tabindex="-1">Угадано фильмов — {{ score }} из {{ movies.length }}</h3>
        <ol class="space-y-3">
          <li v-for="(movie, i) in movies" :key="i">
            <span class="text-accent">{{ movie.options[movie.correct] }}</span>
            <p v-if="answers[i] !== movie.correct" class="text-sm text-muted">Твой ответ — {{ movie.options[answers[i]] }}</p>
          </li>
        </ol>
      </template>
      <template v-else>
        <h3 ref="heading" tabindex="-1" class="text-accent">{{ role }}</h3>
        <p>{{ role === 'Универсал' ? 'Готов закрыть любую роль. Рейд-лидер уже добавил тебя в друзья.' : 'Твоё место в рейде нашлось! Можно начинать проверку готовности.' }}</p>
      </template>
      <GameReward :reward="reward" />
      <button class="btn primary" @click="launch.reset(); answers = []">Пройти ещё раз</button>
    </template>
  </div>
</template>
