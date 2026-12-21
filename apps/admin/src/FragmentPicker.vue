<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { ElButton } from 'element-plus'
import { Crop, ImagePlus } from '@lucide/vue'

const { original, disabled } = defineProps<{ original?: string; disabled: boolean }>()
const emit = defineEmits<{ ready: [ok: boolean] }>()
const fileInput = ref<HTMLInputElement>()
const source = shallowRef<ImageBitmap>()
const canvas = ref<HTMLCanvasElement>()
type Point = { x: number; y: number }
const start = ref<Point>()
const end = ref<Point>()
const issue = ref('')
const reading = ref(false)
let pointer: number | undefined
let version = 0

const crop = computed(() => {
  const a = start.value
  const b = end.value
  if (!a || !b) return { x: 0, y: 0, w: 1, h: 1 }
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) }
})

function point(e: PointerEvent) {
  const bounds = canvas.value!.getBoundingClientRect()
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  return { x: clamp((e.clientX - bounds.left) / bounds.width), y: clamp((e.clientY - bounds.top) / bounds.height) }
}

function reset() {
  pointer = undefined
  start.value = end.value = undefined
  emit('ready', Boolean(source.value))
}

function begin(e: PointerEvent) {
  if (disabled || reading.value || !e.isPrimary || e.button !== 0) return
  canvas.value?.setPointerCapture(e.pointerId)
  pointer = e.pointerId
  start.value = end.value = point(e)
  emit('ready', false)
}
function move(e: PointerEvent) {
  if (pointer === e.pointerId) end.value = point(e)
}
function finish(e: PointerEvent) {
  if (pointer !== e.pointerId) return
  move(e)
  pointer = undefined
  if (crop.value.w < .02 || crop.value.h < .02) reset()
  emit('ready', true)
}

async function load(file?: File) {
  if (disabled || !file) return
  const request = ++version
  issue.value = ''
  reading.value = true
  emit('ready', false)
  try {
    if (!['image/jpeg','image/webp','image/png'].includes(file.type) || file.size > 15 * 1024 * 1024)
      throw new Error()
    const image = await createImageBitmap(file)
    if (request !== version) { image.close(); return }
    if (image.width * image.height > 36000000) { image.close(); throw new Error() }
    const el = canvas.value!
    const scale = Math.min(1, 1200 / image.width, 900 / image.height)
    el.width = Math.max(1, Math.round(image.width * scale))
    el.height = Math.max(1, Math.round(image.height * scale))
    el.getContext('2d')!.drawImage(image, 0, 0, el.width, el.height)
    source.value?.close()
    source.value = image
    reset()
  } catch {
    if (request === version) {
      issue.value = 'Не удалось открыть файл. Выбери PNG, JPEG или WebP до 15 МБ и 36 Мп.'
      emit('ready', Boolean(source.value))
    }
  } finally { if (request === version) reading.value = false }
}

function choose() {
  const input = fileInput.value!
  void load(input.files?.[0])
  input.value = ''
}
function paste(e: ClipboardEvent) {
  const file = e.clipboardData?.files[0]
  if (file?.type.startsWith('image/')) {
    e.preventDefault()
    void load(file)
  }
}
onMounted(() => window.addEventListener('paste', paste))
onUnmounted(() => {
  version++
  source.value?.close()
  window.removeEventListener('paste', paste)
})

// Only the selected pixels leave the browser. Re-encoding removes EXIF and other metadata.
function encode() {
  const image = source.value
  if (!image) return null
  const { x, y, w, h } = crop.value
  const width = w * image.width
  const height = h * image.height
  const out = document.createElement('canvas')
  const ctx = out.getContext('2d', { alpha: false })!
  for (const factor of [1, .75, .5]) {
    const scale = Math.min(1, 1440 / width, 960 / height) * factor
    out.width = Math.max(1, Math.round(width * scale))
    out.height = Math.max(1, Math.round(height * scale))
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, x * image.width, y * image.height, width, height, 0, 0, out.width, out.height)
    for (const quality of [.91, .78, .62]) {
      const url = out.toDataURL('image/webp', quality)
      if (!url.startsWith('data:image/webp;base64,')) throw new Error('webp')
      const data = url.split(',')[1]!
      if (data.length <= 10920 * 24) return data
    }
  }
  throw new Error('webp')
}
defineExpose({ encode })
</script>

<template>
  <div class="picker">
    <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" hidden @change="choose">
    <div v-show="source" class="preview">
      <canvas ref="canvas" @pointerdown="begin" @pointermove="move" @pointerup="finish" @pointercancel="reset"></canvas>
      <span v-if="start" :style="{ left: crop.x * 100 + '%', top: crop.y * 100 + '%', width: crop.w * 100 + '%', height: crop.h * 100 + '%' }" />
    </div>
    <img v-if="!source && original" :src="original" alt="Текущий фрагмент">
    <div class="buttons">
      <ElButton :loading="reading" :disabled="disabled" @click="fileInput?.click()"><ImagePlus :size="16" />
        {{ source || original ? 'Заменить картинку' : 'Выбрать скриншот' }}
      </ElButton>
      <ElButton v-if="start" :disabled="disabled" text @click="reset"><Crop :size="15" />Сбросить обрезку</ElButton>
    </div>
    <small v-if="issue" class="invalid" role="alert">{{ issue }}</small>
    <small v-else-if="source">{{ start ? 'Сохранится выделенная область.' : 'Выдели нужный фрагмент мышью или пальцем. Без выделения сохранится весь кадр.' }}</small>
    <small v-else>PNG, JPEG или WebP до 15 МБ. Можно вставить из буфера обмена.</small>
  </div>
</template>

<style scoped>
.picker { display: grid; gap: 10px }
.preview { position: relative; overflow: hidden; border-radius: 8px; background: #080b10; margin: auto; max-width: 100% }
canvas, img { display: block; max-width: 100%; max-height: 36dvh; margin: auto; border-radius: 8px }
canvas { cursor: crosshair; touch-action: none }
.preview span { position: absolute; pointer-events: none; border: 2px solid var(--lime); box-shadow: 0 0 0 2000px #0009 }
.buttons { display: flex; gap: 5px; flex-wrap: wrap }
small { color: var(--muted); line-height: 1.5 }
</style>
