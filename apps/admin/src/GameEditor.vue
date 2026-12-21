<script setup lang="ts">
import { ref } from 'vue'
import { ElButton, ElDrawer, ElInput, ElSwitch } from 'element-plus'
import { ArrowUpRight } from '@lucide/vue'
import type { CatalogGame, GameDetails } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { api } from './session'

const { game } = defineProps<{ game?: CatalogGame }>()
const emit = defineEmits<{ close: []; saved: [row: CatalogGame] }>()
const title = ref(game?.title ?? '')
const ru = ref(game?.titleRu ?? '')
const year = ref(game?.year?.toString() ?? '')
const aliases = ref(game?.aliases.join('\n') ?? '')
const igdb = ref(game?.igdbId?.toString() ?? '')
const visible = ref(game?.visible ?? true)
const saving = ref(false)
const issue = ref('')

async function save() {
  if (saving.value) return
  const names = aliases.value.split('\n').map(s => s.trim()).filter(Boolean)
  const data: GameDetails = {
    title: title.value.trim(), titleRu: ru.value.trim() || null,
    aliases: names, year: year.value ? Number(year.value) : null,
    igdbId: igdb.value ? Number(igdb.value) : null, visible: visible.value,
  }
  if (!data.title) { issue.value = 'Укажи название игры.'; return }
  if (names.length > 20 || names.some(n => n.length < 2 || n.length > 80)) {
    issue.value = 'Можно добавить до 20 псевдонимов длиной от 2 до 80 символов.'
    return
  }
  saving.value = true
  issue.value = ''
  try {
    const row = game
      ? await api<CatalogGame>('/admin/games/' + game.id, { ...data, revision: game.revision }, 'PATCH')
      : await api<CatalogGame>('/admin/games', data)
    emit('saved', row)
  } catch (e) {
    const code = e instanceof ApiError ? e.code : ''
    issue.value = code === 'STALE_GAME' ? 'Кто-то изменил игру. Обнови страницу перед повторной правкой.'
      : code === 'DUPLICATE_GAME' ? 'Игра с таким названием и годом уже есть в базе.'
      : code === 'DUPLICATE_IGDB' ? 'Этот ID уже привязан к другой игре.'
      : code === 'INVALID_ALIASES' ? 'Проверь, что псевдонимы не повторяются и содержат хотя бы две буквы или цифры.'
      : errorText(e)
  } finally { saving.value = false }
}
</script>

<template>
  <ElDrawer :model-value="true" size="min(100vw, 480px)" :title="game ? 'Редактировать игру' : 'Новая игра'"
    :show-close="!saving" :close-on-press-escape="!saving" :close-on-click-modal="false" @closed="emit('close')">
    <form id="game-editor" @submit.prevent="save">
      <div v-if="game" class="source">
        <span>GORA · {{ game.id }}</span>
        <a v-if="game.wikidataId" :href="'https://www.wikidata.org/wiki/' + game.wikidataId" target="_blank" rel="noopener noreferrer">
          Wikidata · {{ game.wikidataId }} <ArrowUpRight :size="14" />
        </a>
        <span v-else>Добавлена вручную</span>
      </div>
      <label>Основное название<ElInput v-model="title" maxlength="180" required placeholder="World of Warcraft" /></label>
      <label>Русское название<ElInput v-model="ru" maxlength="180" placeholder="Если отличается от основного" /></label>
      <div class="numbers">
        <label>Год выпуска<ElInput v-model="year" type="number" min="1940" max="2100" placeholder="2004" /></label>
        <label>IGDB ID<ElInput v-model="igdb" type="number" min="1" max="2147483647" placeholder="Необязательно" /></label>
      </div>
      <label>Псевдонимы
        <ElInput v-model="aliases" type="textarea" :autosize="{ minRows: 4, maxRows: 10 }" :placeholder="'WoW\nвов\nВаркрафт'" />
        <small>По одному на строку. Регистр, пробелы и дефисы при поиске не учитываются.</small>
      </label>
      <div class="visibility">
        <span>Показывать в подсказках<small>Скрытые игры доступны только в админке.</small></span>
        <ElSwitch v-model="visible" aria-label="Показывать в подсказках" />
      </div>
    </form>
    <template #footer>
      <p v-if="issue" class="invalid" role="alert">{{ issue }}</p>
      <div class="actions">
        <ElButton :disabled="saving" @click="emit('close')">Отмена</ElButton>
        <ElButton type="primary" native-type="submit" form="game-editor" :loading="saving">{{ game ? 'Сохранить' : 'Добавить игру' }}</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<style scoped>
form { display: grid; gap: 20px; font-size: 13px; font-weight: 610 }
label { display: grid; gap: 7px; min-width: 0 }
.numbers { display: grid; grid-template-columns: 1fr 1fr; gap: 14px }
.source, .visibility { display: flex; align-items: center; justify-content: space-between; gap: 10px }
.source { font-size: 12px; color: var(--muted); flex-wrap: wrap }
.source a { display: inline-flex; gap: 4px; align-items: center; color: var(--lime) }
small { font-size: 12px; font-weight: 500; display: block }
.visibility { border-top: 1px solid var(--line); padding-top: 20px }
.visibility small { margin-top: 4px }
.invalid { text-align: left; font-size: 13px; margin-top: 0 }
</style>
