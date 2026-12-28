<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { ElButton, ElDrawer, ElInput, ElSwitch } from 'element-plus'
import { ArrowUpRight } from '@lucide/vue'
import type { GenerationDetail, GameSuggestion, InterfaceRound } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import GameAutocomplete from '@gora/web/GameAutocomplete.vue'
import { api } from './session'
import { generationError } from './generation'
import FragmentPicker from './FragmentPicker.vue'
import HintEditor from './HintEditor.vue'

const { round, draft } = defineProps<{
  round?: InterfaceRound
  draft?: Extract<GenerationDetail, { kind: 'interfaceHints' }>
}>()
const generationId = ref<string>()
const emit = defineEmits<{ close: []; saved: [published: boolean] }>()
const path = '/admin/interface'
const id = round?.id ?? crypto.randomUUID()
const selected = shallowRef(draft?.result?.game ?? round?.game)
const published = ref(round?.published ?? false)
const note = ref(round?.note ?? '')
const hint = ref(round?.hint ?? '')
const preview = ref('')
const ready = ref(Boolean(round && !round.needsScreenshot))
const canSave = computed(
  () => Boolean(selected.value) && (ready.value || Boolean(round?.needsScreenshot && !published.value)),
)
const saving = ref(false)
const progress = ref('')
const issue = ref('')
const picker = ref<InstanceType<typeof FragmentPicker>>()

onMounted(async () => {
  if (!round || round.needsScreenshot) return
  try {
    preview.value = (await api<{ image: string }>(path + '/' + id)).image
  } catch (e) {
    issue.value = errorText(e)
  }
})

function changeGame() {
  selected.value = undefined
  generationId.value = undefined
}
async function suggest(text: string, signal: AbortSignal) {
  return (
    await api<{ items: GameSuggestion[] }>(
      '/games/search?q=' + encodeURIComponent(text),
      undefined,
      'GET',
      signal,
    )
  ).items
}

async function save() {
  if (saving.value || !selected.value || !canSave.value) return
  saving.value = true
  issue.value = ''
  const data = {
    gameId: selected.value.id,
    published: published.value,
    hint: hint.value.trim(),
    note: note.value.trim(),
  }
  try {
    const encoded = picker.value?.encode()
    const uploadId = encoded ? crypto.randomUUID() : null
    // Keep each request below the API's 12 KiB JSON limit.
    const parts = encoded?.match(/.{1,10920}/g) ?? []
    for (const [part, piece] of parts.entries()) {
      progress.value = Math.floor((part * 100) / parts.length) + '%'
      await api(path + '/upload', { uploadId, part, data: piece })
    }
    const fields = {
      ...data,
      uploadId,
      parts: parts.length,
      generationId: hint.value.trim() ? generationId.value : undefined,
    }
    if (round) await api(path + '/' + id, { ...fields, revision: round.revision }, 'PATCH')
    else await api(path, { ...fields, id })
    emit('saved', data.published)
  } catch (e) {
    const code = e instanceof ApiError ? e.code : e instanceof Error ? e.message : ''
    issue.value =
      code === 'STALE_ROUND'
        ? 'Раунд уже изменили. Обнови список и открой его заново.'
        : code === 'UNKNOWN_GAME'
          ? 'Игра скрыта из поиска. Выбери другую или верни её в каталог.'
          : code === 'IMAGE_REQUIRED'
            ? 'Перед публикацией добавь скриншот.'
            : code === 'UPLOAD_INCOMPLETE'
              ? 'Загрузка прервалась. Сохрани ещё раз.'
              : code === 'webp' || code === 'INVALID_WEBP'
                ? 'Не удалось подготовить WebP. Попробуй другую картинку или браузер.'
                : code.startsWith('AI_')
                  ? generationError(e)
                  : errorText(e)
  } finally {
    saving.value = false
    progress.value = ''
  }
}
</script>

<template>
  <ElDrawer
    :model-value="true"
    size="min(100vw, 600px)"
    :title="round ? 'Редактировать раунд' : 'Новый раунд'"
    :show-close="!saving"
    :close-on-press-escape="!saving"
    :close-on-click-modal="false"
    @closed="emit('close')"
  >
    <div class="editor">
      <p v-if="round && draft && round.revision !== draft.input.revision" role="alert" class="hint">
        Раунд изменился после генерации. Проверь актуальные данные перед сохранением.
      </p>
      <div>
        <div class="line">
          <strong>Правильный ответ</strong
          ><a href="/games" target="_blank" rel="noopener">База игр <ArrowUpRight :size="14" /></a>
        </div>
        <div v-if="selected" class="line selected">
          <span>{{ selected.title }} {{ selected.year || '' }}</span>
          <ElButton text :disabled="saving" @click="changeGame">Изменить</ElButton>
        </div>
        <GameAutocomplete v-else :search="suggest" @select="selected = $event" />
      </div>
      <div>
        <strong>Фрагмент интерфейса</strong>
        <p v-if="round?.needsScreenshot && !ready" class="hint">
          В этом черновике была схема. Загрузи скриншот и проверь пояснение перед публикацией.
        </p>
        <FragmentPicker ref="picker" :disabled="saving" :original="preview" @ready="ready = $event" />
      </div>
      <HintEditor
        :key="selected?.id"
        v-model="hint"
        v-model:generation-id="generationId"
        :round="round"
        :draft="draft?.input.gameId === selected?.id ? draft : undefined"
        :game-id="selected?.id"
        :disabled="saving"
      />
      <label
        >Пояснение после ответа
        <ElInput
          v-model="note"
          :disabled="saving"
          type="textarea"
          :rows="3"
          maxlength="320"
          show-word-limit
          placeholder="Какие детали выдают игру? Можно оставить пустым."
        />
      </label>
      <div class="line">
        <span>{{
          published ? 'Раунд будет доступен игрокам' : 'Черновик увидят только администраторы'
        }}</span>
        <ElSwitch v-model="published" :disabled="saving || !ready" aria-label="Опубликовать раунд" />
      </div>
    </div>
    <template #footer>
      <p v-if="issue" class="invalid" role="alert">{{ issue }}</p>
      <div class="actions">
        <ElButton :disabled="saving" @click="emit('close')">Отмена</ElButton>
        <ElButton type="primary" :disabled="!canSave" :loading="saving" @click="save">
          {{
            saving
              ? 'Сохранение ' + progress
              : published
                ? round?.published
                  ? 'Сохранить'
                  : 'Опубликовать'
                : 'Сохранить черновик'
          }}
        </ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<style scoped>
.hint {
  font-size: 13px;
  color: #ffd385;
  margin-bottom: 12px;
  line-height: 1.5;
}
.editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 22px;
  font-size: 14px;
  color: #eef4fa;
}
.line,
a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
strong,
label {
  display: block;
  font-size: 14px;
  font-weight: 630;
}
.line:first-child,
.editor > div > strong {
  margin-bottom: 10px;
}
.selected {
  padding: 6px 12px;
  background: #10151c;
  border-radius: 9px;
  overflow-wrap: anywhere;
}
a {
  font-size: 12px;
  gap: 4px;
  color: var(--lime);
}
.el-textarea {
  margin-top: 10px;
}
.invalid {
  margin-bottom: 12px;
  color: #ff9393;
  text-align: left;
  font-size: 13px;
}
</style>
