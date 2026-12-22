<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { ElAlert, ElButton, ElInput, ElSelect, ElOption } from 'element-plus'
import { ArrowUpRight, Flame, Layers, PackageOpen, RefreshCw, Search, Users } from '@lucide/vue'
import type { AdminEdition, CosmeticSlot, PackTheme } from '@gora/shared'
import { errorText } from '@gora/web/client'
import { collections, slotKeys, slots, themes } from '@gora/web/cosmetics'
import { api } from './session'
import { ranges, searchEditions, type Status } from './editions'
import InventoryItem from './InventoryItem.vue'

const tabs = [
  { id: 'all', label: 'Все номера', icon: Layers },
  { id: 'owned', label: 'На руках', icon: Users },
  { id: 'available', label: 'Могут выпасть', icon: PackageOpen },
  { id: 'burned', label: 'Сгорели', icon: Flame },
] as const
const theme = ref<PackTheme | ''>('')
const slot = ref<CosmeticSlot | ''>('')
const status = ref<Status>('all')
const search = ref('')
const error = ref('')
const loading = ref(true)
const editions = shallowRef<AdminEdition[]>([])
const view = computed(() => searchEditions(editions.value.filter(e =>
  (!theme.value || theme.value === e.theme) && (!slot.value || slot.value === e.slot)), search.value, status.value))
function clear() {
  search.value = theme.value = slot.value = ''
  status.value = 'all'
}
const controller = new AbortController()
async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await api<AdminEdition[]>('/admin/users/editions', undefined, 'GET',
      AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
    editions.value = data.sort((a, b) => collections.indexOf(a.theme) - collections.indexOf(b.theme)
      || slotKeys.indexOf(a.slot) - slotKeys.indexOf(b.slot))
  } catch (e) {
    editions.value = []
    error.value = errorText(e)
  } finally { loading.value = false }
}
onMounted(load)
onUnmounted(() => controller.abort())
</script>

<template>
  <section>
    <div class="titlebar">
      <h1>Тиражи легендарок</h1>
      <ElButton :loading="loading" aria-label="Обновить" @click="load">
        <RefreshCw v-if="!loading" :size="16" /><span class="wide">Обновить</span>
      </ElButton>
    </div>
    <div class="panel">
      <div class="tools">
        <ElInput v-model="search" clearable placeholder="Никнейм или №" aria-label="Никнейм или номер" maxlength="60" autocomplete="off">
          <template #prefix><Search :size="17" /></template>
        </ElInput>
        <ElSelect v-model="theme" clearable value-on-clear="" placeholder="Все коллекции" aria-label="Коллекция">
          <ElOption v-for="key in collections" :key="key" :label="themes[key].title" :value="key" />
        </ElSelect>
        <ElSelect v-model="slot" clearable value-on-clear="" placeholder="Все вещи" aria-label="Тип вещи">
          <ElOption v-for="key in slotKeys" :key="key" :label="slots[key]" :value="key" />
        </ElSelect>
      </div>
      <div class="states" role="group" aria-label="Статус номера">
        <button v-for="tab in tabs" :key="tab.id" :class="tab.id" :aria-pressed="status === tab.id" @click="status = tab.id">
          <span><component :is="tab.icon" :size="16" />{{ tab.label }}</span>
          <strong>{{ view.counts[tab.id] }}</strong>
        </button>
      </div>
    </div>
    <p class="hint">Возвращённые номера могут выпасть снова и выдаются первыми. Сгоревшие навсегда выбыли из тиража.</p>
    <ElAlert v-if="error" :title="error" type="error" :closable="false" />
    <div v-else-if="loading && !editions.length" class="empty" role="status">Загружаем тиражи…</div>
    <div v-else-if="!view.results.length" class="empty" role="status">
      <p>Таких номеров нет</p>
      <ElButton @click="clear">Сбросить фильтры</ElButton>
    </div>
    <article v-for="e in view.results" :key="e.theme + e.slot" class="panel edition">
      <div class="edition-head">
        <InventoryItem :item="{ theme: e.theme, slot: e.slot, rarity: 'legendary' }" />
        <small>Показано {{ e.size }} из {{ e.capacity }}</small>
      </div>
      <dl>
        <template v-if="e.groups.owned.length">
          <dt class="owned">На руках · {{ e.groups.owned.length }}</dt>
          <dd class="people">
            <RouterLink v-for="holder in e.groups.owned" :key="holder.serial"
              :to="{ name: 'history', query: { player: holder.publicId } }" title="Журнал пользователя">
              <b>№{{ holder.serial }}</b>{{ holder.name }}<ArrowUpRight :size="13" />
            </RouterLink>
          </dd>
        </template>
        <template v-if="e.groups.returned.length">
          <dt class="available">Возвращены · {{ e.groups.returned.length }}</dt>
          <dd>{{ ranges(e.groups.returned) }}</dd>
        </template>
        <template v-if="e.groups.available.length">
          <dt class="available">Не выданы · {{ e.groups.available.length }}</dt>
          <dd>{{ ranges(e.groups.available) }}</dd>
        </template>
        <template v-if="e.groups.burned.length">
          <dt class="burned">Сгорели · {{ e.groups.burned.length }}</dt>
          <dd>{{ ranges(e.groups.burned) }}</dd>
        </template>
      </dl>
    </article>
  </section>
</template>

<style scoped>
.states, .edition { padding: clamp(12px, 2vw, 22px); display: grid; gap: 12px }
.states { grid-template-columns: repeat(4, minmax(0, 1fr)) }
.owned { --tint: #86c3ff }
.burned { --tint: #ff9179 }
.available { --tint: #84edaf }
.states button {
  text-align: left; padding: 14px; border-radius: 12px; cursor: pointer; color: var(--tint, #eaf1ff);
  background: #ffffff04; border: 1px solid var(--line); font: inherit;
}
.states button:hover, .states button[aria-pressed=true] {
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.states span, .edition-head, .people, .people a { display: flex; align-items: center; gap: 8px; flex-wrap: wrap }
.states span, .hint, dl { font-size: 13px; font-weight: 550 }
.states strong { display: block; margin-top: 8px; font-size: 23px; font-variant-numeric: tabular-nums }
.hint { color: var(--muted); line-height: 1.65; margin: 18px 0 }
.empty p { margin-bottom: 12px }
.edition { margin-block: 12px; grid-template-columns: minmax(210px, 30%) minmax(0, 1fr); align-items: center }
.edition-head { align-items: flex-start; flex-direction: column }
dl { display: grid; grid-template-columns: 152px minmax(0, 1fr); gap: 12px; align-items: baseline; margin: 0; padding: 0; border: 0; line-height: 1.6 }
dt { color: var(--tint); font-weight: 650 }
dd { margin: 0; text-align: left; font-variant-numeric: tabular-nums; overflow-wrap: anywhere }
.people a { color: #eef4ff; background: #202736; padding: 5px 9px; border-radius: 8px; max-width: 100%; gap: 6px }
.people b { color: #86c3ff }
.people a:hover { background: #2b3b51 }
@media (max-width: 1050px) {
  .states { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  .edition { grid-template-columns: minmax(0,1fr) }
  .edition-head { flex-direction: row; align-items: center; justify-content: space-between }
}
@media (max-width: 560px) {
  .states { gap: 8px }
  .states button { padding: 10px }
  .states span { font-size: 12px; gap: 4px }
  .states span svg { display: none }
  .tools { grid-template-columns: minmax(0,1fr) }
  .tools .el-select { width: 100% }
  dl { grid-template-columns: 1fr; gap: 3px }
  dt:not(:first-child) { margin-top: 8px }
}
</style>
