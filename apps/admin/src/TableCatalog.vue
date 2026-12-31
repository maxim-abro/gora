<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElInput } from 'element-plus'
import { ChevronRight, Search } from '@lucide/vue'
import type { DatabaseTable } from '@gora/shared'

const props = defineProps<{ tables: DatabaseTable[] }>()
const search = ref('')
const query = computed(() => search.value.trim().toLowerCase())
const filtered = computed(() =>
  props.tables.filter(t =>
    [t.entity, t.name, t.purpose].some(value => value.toLowerCase().includes(query.value)),
  ),
)
const bytes = (tables: DatabaseTable[]) => tables.reduce((n, table) => n + table.bytes, 0)
const groups = computed(() => {
  const byEntity = new Map<string, DatabaseTable[]>()
  for (const t of filtered.value) {
    const group = byEntity.get(t.entity) ?? []
    group.push(t)
    byEntity.set(t.entity, group)
  }
  return Array.from(byEntity, ([name, tables]) => ({ name, tables, bytes: bytes(tables) })).sort(
    (a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name, 'ru'),
  )
})
function size(n: number) {
  const units = ['Б', 'КиБ', 'МиБ', 'ГиБ', 'ТиБ']
  let unit = 0
  while (n >= 1024 && unit < units.length - 1) {
    n /= 1024
    unit++
  }
  return n.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' ' + units[unit]
}
</script>

<template>
  <div class="catalog">
    <div class="toolbar">
      <el-input
        v-model="search"
        aria-label="Поиск таблиц"
        placeholder="Таблица, группа или назначение"
        :prefix-icon="Search"
        clearable
      />
      <div role="status">
        Таблиц <b>{{ filtered.length }}</b> · Групп <b>{{ groups.length }}</b> ·
        <b>{{ size(bytes(filtered)) }}</b>
      </div>
    </div>
    <p>
      Размер включает индексы. Число строк — оценка PostgreSQL. Прочерк означает, что статистики пока нет.
    </p>
    <p v-if="!groups.length">Таблиц по запросу не найдено.</p>
    <details v-for="group in groups" :key="group.name + Boolean(query)" :open="!!query">
      <summary>
        <ChevronRight :size="17" aria-hidden="true" />
        <strong>{{ group.name }}</strong>
        <span class="count">{{ group.tables.length }}</span>
        <b>{{ size(group.bytes) }}</b>
      </summary>
      <ul>
        <li v-for="t in group.tables" :key="t.name">
          <div>
            <code>{{ t.name }}</code><span>{{ t.purpose }}</span>
          </div>
          <span>Строк {{ t.estimatedRows?.toLocaleString('ru-RU') ?? '—' }}</span>
          <b>{{ size(t.bytes) }}</b>
        </li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.catalog {
  display: grid;
  gap: 10px;
  grid-template-columns: minmax(0, 1fr);
  font-size: 13px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.toolbar,
summary,
li {
  display: flex;
  align-items: center;
  gap: 12px;
}
.toolbar {
  justify-content: space-between;
  flex-wrap: wrap;
}
.toolbar .el-input {
  max-width: 380px;
}
p,
li span {
  color: var(--muted);
}
p {
  margin: 0 0 6px;
}
details {
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 12px;
}
summary,
li {
  padding: 14px 18px;
}
summary {
  list-style: none;
  cursor: pointer;
  border-radius: inherit;
  font-size: 14px;
}
summary::-webkit-details-marker {
  display: none;
}
summary svg {
  flex: none;
  color: var(--muted);
}
details[open] summary svg {
  transform: rotate(90deg);
}
details[open] summary,
summary:hover,
code {
  color: var(--lime);
}
summary b {
  margin-left: auto;
}
b {
  white-space: nowrap;
}
ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
li {
  border-top: 1px solid var(--line);
  background: #0e1219;
}
li:last-child {
  border-radius: 0 0 12px 12px;
}
li div {
  margin-right: auto;
  overflow-wrap: anywhere;
}
code {
  display: block;
  font-size: 14px;
}
li > span {
  white-space: nowrap;
}
li b {
  min-width: 90px;
  text-align: right;
}
@media (max-width: 650px) {
  summary,
  li {
    padding: 12px;
    gap: 7px;
    font-size: 12px;
  }
  summary .count {
    padding: 1px 5px;
  }
  li {
    flex-wrap: wrap;
    justify-content: space-between;
  }
  li div {
    width: 100%;
  }
}
</style>
