<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { ElAlert, ElButton, ElDialog, ElDrawer, ElMessage, ElOption, ElSelect } from 'element-plus'
import { Backpack, Plus, RefreshCw, Trash2 } from '@lucide/vue'
import type { AdminInventory, CosmeticDesign, CosmeticItem, CosmeticSlot, Member } from '@gora/shared'
import { collections, itemName, rarities, slotKeys, slots, stackInventory, themes, tiers } from '@gora/web/cosmetics'
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import { ApiError, errorText } from '@gora/web/client'
import InventoryItem from './InventoryItem.vue'
import { api, user } from './session'

const { member } = defineProps<{ member: Member }>()
const emit = defineEmits<{ close: [] }>()
const path = '/admin/users/' + member.id + '/inventory'
const controller = new AbortController()
const opened = ref(true)
const loading = ref(false)
const saving = ref(false)
const issue = ref('')
const data = shallowRef<AdminInventory>()
const filter = ref<CosmeticSlot | 'all'>('all')
const selected = ref<Record<string, string>>({})
const grant = ref<CosmeticDesign>({ slot: 'frame', theme: 'forest', rarity: 'common' })
const pending = shallowRef<{ action: 'clear' | 'grant' } | { action: 'remove'; item: CosmeticItem }>()
const titles = { grant: 'Выдать предмет', remove: 'Удалить предмет?', clear: 'Очистить инвентарь?' }
const buttons = { grant: 'Выдать', remove: 'Удалить экземпляр', clear: 'Удалить всё' }
const messages = { grant: 'Предмет выдан', remove: 'Экземпляр удалён', clear: 'Инвентарь очищен' }
const items = computed(() => data.value?.items ?? [])
const equipped = computed(() => items.value.filter(item => item.equipped).length)
// Prefer a spare copy when deleting from a stack. Keep worn items explicitly selectable.
const stacks = computed(() => stackInventory(items.value).map(stack => ({
  ...stack,
  item: stack.copies.find(copy => copy.id === selected.value[stack.key])
    ?? stack.copies.find(copy => !copy.equipped) ?? stack.item,
})))
const visible = computed(() => stacks.value.filter(({ item }) => filter.value === 'all' || filter.value === item.slot))

async function load() {
  if (loading.value || saving.value) return
  issue.value = ''
  loading.value = true
  try {
    data.value = await api<AdminInventory>(path, undefined, 'GET', AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
    selected.value = {}
  } catch (e) {
    data.value = undefined
    issue.value = errorText(e)
  } finally { loading.value = false }
}

async function apply() {
  const edit = pending.value
  if (!data.value || !edit || saving.value || loading.value) return
  const { revision } = data.value
  const body = edit.action === 'remove' ? { revision, id: edit.item.id }
    : edit.action === 'grant' ? { revision, ...grant.value } : { revision }
  saving.value = true
  issue.value = ''
  try {
    data.value = await api<AdminInventory>(path + '/' + edit.action, body)
    selected.value = {}
    if (edit.action !== 'remove' || !items.value.length) filter.value = 'all'
    ElMessage.success(messages[edit.action])
  } catch (e) {
    if (e instanceof ApiError && e.code === 'EDITION_EMPTY') {
      issue.value = 'Тираж закончился. Выбери другой дизайн или редкость.'
    } else {
      data.value = undefined
      issue.value = e instanceof ApiError && e.code === 'INVENTORY_CHANGED'
        ? 'Инвентарь уже изменился. Обнови список и проверь предметы перед повтором.'
        : errorText(e)
    }
  } finally {
    pending.value = undefined
    saving.value = false
  }
}

onMounted(load)
onUnmounted(() => controller.abort())
</script>

<template>
  <ElDrawer v-model="opened" title="Инвентарь игрока" size="min(100vw, 560px)" append-to-body
    class="inventory-editor" :show-close="!saving" :close-on-press-escape="!pending"
    :close-on-click-modal="!pending" @closed="emit('close')">
    <div class="identity">
      <PlayerAvatar :id="member.avatarSeed ?? member.publicId" class="portrait" />
      <div>
        <strong>{{ member.nickname || member.email }}</strong> <em v-if="user?.id === member.id">Вы</em>
        <small v-if="member.nickname">{{ member.email }}</small>
      </div>
      <ElButton :loading="loading" :disabled="saving" aria-label="Обновить инвентарь" @click="load">
        <RefreshCw v-if="!loading" :size="16" />
      </ElButton>
    </div>
    <ElAlert v-if="issue" type="error" :closable="false" :title="issue" />
    <p v-if="loading" class="empty" role="status">Загружаем инвентарь…</p>
    <template v-else-if="data">
      <div class="totals" role="status">
        <span>Предметов <b>{{ items.length }}</b></span>
        <span>Дизайнов <b>{{ stacks.length }}</b></span>
        <span>Надето <b>{{ equipped }}</b></span>
      </div>
      <div class="tools-row">
        <ElSelect v-model="filter" aria-label="Тип предмета" :disabled="!items.length">
          <ElOption label="Все типы" value="all" />
          <ElOption v-for="slot in slotKeys" :key="slot" :value="slot" :label="slots[slot]" />
        </ElSelect>
        <ElButton type="primary" @click="pending = {action: 'grant'}"><Plus :size="17" />Выдать предмет</ElButton>
      </div>
      <p v-if="!visible.length" class="empty"><Backpack :size="30" />{{ items.length ? 'Таких вещей нет' : 'Инвентарь пуст' }}</p>
      <article v-for="{ item, key, copies, keep } in visible" :key="key">
        <div>
          <InventoryItem :item="item" :count="copies.length" />
          <ElSelect v-if="copies.length > 1" :model-value="item.id" size="small"
            @update:model-value="selected[key] = $event" :aria-label="'Экземпляр · ' + itemName(item)">
            <ElOption v-for="(copy, index) in copies" :key="copy.id" :value="copy.id"
              :label="(copy.serial ? '№' + copy.serial : 'Экземпляр ' + (index + 1)) + (copy.equipped ? ' · Надето' : '')" />
          </ElSelect>
        </div>
        <div class="item-actions">
          <small v-if="keep.equipped">{{ item.equipped ? 'Надето' : 'Надето 1' }}</small>
          <ElButton type="danger" plain :aria-label="'Удалить · ' + slots[item.slot] + ' «' + itemName(item) + '»'"
            @click="pending = {action: 'remove', item}"><Trash2 :size="16" /></ElButton>
        </div>
      </article>
    </template>
    <template #footer>
      <div class="actions">
        <ElButton v-if="data" type="danger" plain :disabled="!items.length || loading || saving"
          @click="pending = {action: 'clear'}"><Trash2 :size="16" />Очистить инвентарь</ElButton>
        <ElButton v-else :loading="loading" @click="load">Повторить</ElButton>
        <ElButton :disabled="saving" @click="opened = false">Назад</ElButton>
      </div>
    </template>
    <ElDialog :model-value="!!pending" align-center append-to-body width="min(94vw, 450px)"
      :title="pending ? titles[pending.action] : ''" :show-close="!saving" :close-on-click-modal="false"
      :close-on-press-escape="!saving" @update:model-value="pending = undefined">
      <template v-if="pending">
        <strong class="who">{{ member.nickname || member.email }}</strong>
        <small v-if="member.nickname" class="who">{{ member.email }}</small>
        <template v-if="pending.action === 'grant'">
          <label>Коллекция
            <ElSelect v-model="grant.theme" :disabled="saving" aria-label="Коллекция">
              <ElOption v-for="theme in collections" :key="theme" :label="themes[theme].title" :value="theme" />
            </ElSelect>
          </label>
          <div class="options">
            <label>Тип
              <ElSelect v-model="grant.slot" :disabled="saving" aria-label="Тип выдаваемой вещи">
                <ElOption v-for="slot in slotKeys" :key="slot" :label="slots[slot]" :value="slot" />
              </ElSelect>
            </label>
            <label>Редкость
              <ElSelect v-model="grant.rarity" :disabled="saving" aria-label="Редкость">
                <ElOption v-for="key in tiers" :key="key" :label="rarities[key].label" :value="key" />
              </ElSelect>
            </label>
          </div>
          <InventoryItem class="summary" :item="grant" />
          <p>Игрок получит вещь без открытия пака и списания гемов. Новая находка может открыть достижения и принести XP.</p>
          <p v-if="grant.rarity === 'legendary'" class="warning">Выдача займёт один номер из общего тиража.<template v-if="data?.legendaryReturns !== undefined"> Сначала выдаются освободившиеся номера.</template></p>
        </template>
        <template v-else>
          <template v-if="pending.action === 'remove'">
            <InventoryItem class="summary" :item="pending.item" />
            <p>Удалится только этот экземпляр.<template v-if="pending.item.equipped"> Он сейчас надет и исчезнет из оформления профиля.</template></p>
          </template>
          <p v-else class="summary">Будут удалены все предметы из инвентаря ({{ items.length }}), включая надетые ({{ equipped }}). Фильтр списка не учитывается.</p>
          <p>Прогресс коллекций, достижения, XP, баланс и покупки сохранятся.</p>
          <p v-if="data?.legendaryReturns && pending.action === 'remove' && pending.item.serial">Экземпляр №{{ pending.item.serial }} вернётся в тираж.</p>
          <p v-else-if="data?.legendaryReturns && pending.action === 'clear'">В тираж вернутся номера легендарных вещей ({{ data.legendaryReturns }} шт.).</p>
          <p class="warning">Отменить удаление нельзя.</p>
        </template>
      </template>
      <template #footer>
        <div v-if="pending" class="actions">
          <ElButton :disabled="saving" @click="pending = undefined">Отмена</ElButton>
          <ElButton :type="pending.action === 'grant' ? 'primary' : 'danger'" :loading="saving" @click="apply">
            {{ buttons[pending.action] }}
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ElDrawer>
</template>

<style scoped>
:global(.inventory-editor .el-drawer__footer) { padding: 14px 20px; border-top: 1px solid var(--line) }
:global(.inventory-editor .el-drawer__body) { overscroll-behavior: contain }
.identity .el-button { margin-left: auto }
.totals, .tools-row, article, .item-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px }
.totals { margin: 20px 0 15px; flex-wrap: wrap; font-size: 13px; color: var(--muted) }
.totals b { color: white; margin-left: 4px; font-variant-numeric: tabular-nums }
.tools-row { margin-bottom: 12px }
.tools-row .el-select { min-width: 0 }
article { flex-direction: row; padding: 14px 0; border-top: 1px solid var(--line); border-bottom: 0 }
article > div:first-child { min-width: 0 }
article .el-select { margin-top: 9px; width: min(185px,100%) }
.item-actions small { color: var(--lime); font-weight: 600 }
.item-actions .el-button { padding: 10px; width: 38px }
.empty { display: grid; justify-items: center; gap: 12px }
.who { display: block; overflow-wrap: anywhere }
.options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px }
.options label { min-width: 0 }
p { margin: 14px 0 0; font-size: 13px }
.warning { color: #ffba82 }
:global(.inventory-editor .el-drawer__footer .actions) { justify-content: space-between }
@media (max-width: 450px) {
  :global(.inventory-editor .el-drawer__body) { padding: 16px }
  :global(.inventory-editor .el-drawer__footer) { padding: 12px 14px max(12px,env(safe-area-inset-bottom)) }
  .totals { font-size: 12px; gap: 5px }
  .item-actions { flex: none; flex-direction: column-reverse; gap: 5px }
  .item-actions .el-button, .identity .el-button { width: 40px; min-height: 40px }
  .tools-row .el-button, .actions .el-button { min-height: 40px; padding-inline: 9px; font-size: 12px }
  article .el-select :deep(.el-select__wrapper) { min-height: 36px }
}
@media (max-width: 380px) {
  .options { grid-template-columns: 1fr; gap: 0 }
}
</style>
