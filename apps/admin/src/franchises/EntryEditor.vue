<script setup lang="ts">
import { computed, ref, onMounted, watch, defineAsyncComponent, onUnmounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { ElButton, ElInput, ElSelect, ElOption, ElDrawer, ElMessage, ElMessageBox } from 'element-plus'
import { ImagePlus, Send, Save } from '@lucide/vue'
import type { FranchiseEntry } from '@gora/shared'
import { fail, labels, pictureIds, preview, save, upload } from './content'

const ArticleEditor = defineAsyncComponent(() => import('./ArticleEditor.vue'))
const props = defineProps<{ entry: FranchiseEntry; direct: boolean }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const form = ref(structuredClone(props.entry))
const draft = computed(() => form.value.draft)
const initial = JSON.stringify(form.value.draft)
const dirty = computed(() => initial !== JSON.stringify(form.value.draft))
const chapter = computed(() => !!form.value.parentId)
const heading = computed(() =>
  chapter.value
    ? form.value.revision
      ? 'Редактировать этап'
      : 'Новый этап'
    : form.value.revision
      ? 'Редактировать франшизу'
      : 'Новая франшиза',
)
const images = ref(new Map<string, string>())
const picker = ref<HTMLInputElement>()
const loading = ref(true),
  uploading = ref(false),
  saving = ref(''),
  error = ref('')
const busy = computed(() => loading.value || uploading.value || !!saving.value)
const custom = ref(!!form.value.revision)
watch(
  () => draft.value.title,
  value => {
    if (!custom.value && 'slug' in draft.value)
      draft.value.slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 72)
  },
)
onMounted(async () => {
  const keys = new Set([draft.value.cover, ...('body' in draft.value ? pictureIds(draft.value.body) : [])])
  try {
    await Promise.all([...keys].filter(Boolean).map(async id => images.value.set(id, await preview(id))))
  } catch (e) {
    error.value = fail(e)
  } finally {
    loading.value = false
  }
})
async function insert(file: File) {
  if (busy.value) return
  uploading.value = true
  error.value = ''
  try {
    const image = await upload(file, props.direct)
    images.value.set(image.id, image.src)
    return image.id
  } catch (e) {
    error.value = fail(e)
    ElMessage.error(error.value)
  } finally {
    uploading.value = false
  }
}
async function setCover() {
  const file = picker.value?.files?.[0]
  if (!file) return
  picker.value!.value = ''
  const key = await insert(file)
  if (key) draft.value.cover = key
}
async function submit(action: 'draft' | 'publish') {
  if (busy.value) return
  error.value = ''
  if (!draft.value.title.trim()) {
    error.value = 'Укажи название.'
    return
  }
  saving.value = action
  try {
    await save(form.value, action)
    ElMessage.success(action === 'publish' ? 'Опубликовано' : 'Черновик сохранён')
    emit('saved')
  } catch (e) {
    error.value = fail(e)
  } finally {
    saving.value = ''
  }
}
async function confirmClose() {
  if (busy.value) return false
  if (!dirty.value) return true
  return ElMessageBox.confirm('Несохранённые правки будут потеряны.', 'Закрыть редактор?', {
    confirmButtonText: 'Закрыть',
    cancelButtonText: 'Продолжить работу',
    type: 'warning',
  })
    .then(() => true)
    .catch(() => false)
}
async function close() {
  if (await confirmClose()) emit('close')
}
onBeforeRouteLeave(confirmClose)
function warn(event: BeforeUnloadEvent) {
  if (dirty.value) {
    event.preventDefault()
    event.returnValue = true
  }
}
onMounted(() => window.addEventListener('beforeunload', warn))
onUnmounted(() => window.removeEventListener('beforeunload', warn))
</script>
<template>
  <ElDrawer
    :model-value="true"
    :title="heading"
    :before-close="close"
    :close-on-click-modal="false"
    size="min(790px,100vw)"
    append-to-body
    class="franchise-drawer"
  >
    <div v-if="loading" role="status">Загружаем…</div>
    <div v-else class="fields">
      <div v-if="form.visible" class="info">
        Черновик не изменит опубликованную версию. Новые правки станут видны после публикации.
      </div>
      <div class="top-fields">
        <div class="picture">
          <button type="button" class="pick" :disabled="busy" @click="picker?.click()">
            <img
              v-if="draft.cover && images.get(draft.cover)"
              :src="images.get(draft.cover)"
              alt=""
            /><ImagePlus v-else :size="28" /><span>{{ draft.cover ? 'Заменить' : 'Обложка' }}</span>
          </button>
          <input
            ref="picker"
            hidden
            type="file"
            aria-label="Обложка"
            accept="image/png,image/jpeg,image/webp"
            @change="setCover"
          />
        </div>
        <div class="main-fields">
          <label
            >Название<ElInput
              v-model="draft.title"
              aria-label="Название"
              :maxlength="140"
              placeholder="Например, Grand Theft Auto III"
          /></label>
          <div v-if="'slug' in draft" class="pair">
            <label
              >Адрес после /franchises/<ElInput
                v-model="draft.slug"
                aria-label="Адрес"
                :maxlength="72"
                placeholder="gta"
                @input="custom = true"
            /></label>
            <label
              >Категория<ElSelect v-model="draft.category" aria-label="Категория"
                ><ElOption v-for="(label, id) in labels" :key="id" :value="id" :label="label" /></ElSelect
            ></label>
          </div>
          <div v-else class="pair">
            <label
              >Год выхода<input
                v-model.number="draft.year"
                aria-label="Год выхода"
                type="number"
                min="1800"
                max="2200"
            /></label>
            <label
              >Порядок в году<input
                v-model.number="draft.position"
                aria-label="Порядок в году"
                type="number"
                min="0"
                max="9999"
            /></label>
          </div>
        </div>
      </div>
      <small>Картинки до 5 МБ · JPEG, PNG или WebP</small>
      <label
        >Краткое описание<ElInput
          type="textarea"
          v-model="draft.summary"
          aria-label="Краткое описание"
          :maxlength="360"
          show-word-limit
          :rows="3"
      /></label>
      <template v-if="'body' in draft">
        <div class="legend">Статья</div>
        <ArticleEditor v-model="draft.body" :images="images" :insert-image="insert" :busy="busy" />
        <small
          >Поставь курсор в текст и добавь изображение кнопкой на панели или вставь его из буфера обмена.
          Щёлкни по картинке, чтобы добавить описание.</small
        >
      </template>
    </div>
    <template #footer>
      <p v-if="error" class="invalid" role="alert">{{ error }}</p>
      <p v-if="uploading" role="status">Загрузка изображения…</p>
      <div class="buttons">
        <ElButton :disabled="busy" @click="close">Отмена</ElButton>
        <ElButton :disabled="busy" :loading="saving === 'draft'" @click="submit('draft')"
          ><Save :size="16" />Сохранить черновик</ElButton
        >
        <ElButton type="primary" :disabled="busy" :loading="saving === 'publish'" @click="submit('publish')"
          ><Send :size="16" />Опубликовать</ElButton
        >
      </div>
    </template>
  </ElDrawer>
</template>
<style scoped>
.fields,
.main-fields,
label {
  display: grid;
  min-width: 0;
  gap: 15px;
}
.fields {
  font-size: 14px;
}
label,
.legend {
  font-size: 13px;
  font-weight: 650;
  gap: 7px;
  align-content: start;
}
.top-fields,
.pair {
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.pair {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
input[type='number'] {
  background: #0e1219;
  border: 1px solid #343c4a;
  color: white;
  border-radius: 10px;
  height: 40px;
  padding: 0 12px;
  width: 100%;
  min-width: 0;
}
.pick {
  position: relative;
  display: grid;
  place-items: center;
  gap: 8px;
  align-content: center;
  border: 1px dashed #4c596b;
  width: 100%;
  height: 148px;
  border-radius: 11px;
  background: #0e1219;
  color: var(--lime);
  font-size: 13px;
  overflow: hidden;
}
.pick img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  position: absolute;
  inset: 0;
}
.pick img + span {
  background: #000d;
  position: absolute;
  bottom: 0;
  padding: 7px;
  width: 100%;
}
.info {
  background: #171f2d;
  border: 1px solid #29374d;
  padding: 13px;
  border-radius: 10px;
  color: #c3d6ed;
  font-size: 13px;
  line-height: 1.55;
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}
.buttons :deep(button) {
  margin: 0;
}
.invalid,
[role='status'] {
  margin: 0 0 12px;
  font-size: 13px;
  text-align: left;
}
small {
  line-height: 1.6;
}
@media (max-width: 560px) {
  .top-fields {
    grid-template-columns: 1fr;
  }
  .pick {
    height: 110px;
  }
  .pair {
    align-items: end;
  }
  .buttons :deep(.el-button) {
    flex-grow: 1;
  }
  .buttons :deep(.el-button--primary) {
    width: 100%;
  }
}
</style>
