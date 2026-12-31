<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElCollapseTransition, ElDrawer } from 'element-plus'
import {
  ChartNoAxesCombined,
  ChevronDown,
  Layers,
  ListChecks,
  Settings2,
  Sparkles,
  Split,
  Users,
} from '@lucide/vue'
import { pending, site } from './session'
import { unread } from './aiJobs'

const props = defineProps<{ userId: string }>()
const mobile = defineModel<boolean>('mobile', { required: true })
const version = import.meta.env.ADMIN_VERSION
const route = useRoute()
const shortcuts = [
  { name: 'dashboard', label: 'Дашборд', icon: ChartNoAxesCombined },
  { name: 'tasks', label: 'Мои задачи', icon: ListChecks },
  { name: 'ai', label: 'ИИ-запросы', icon: Sparkles },
]
const groups = [
  {
    id: 'content',
    label: 'Игры и контент',
    icon: Layers,
    links: [
      { name: 'franchises', label: 'Франшизы' },
      { name: 'interface', label: 'Угадай игру' },
      { name: 'games', label: 'База игр' },
    ],
  },
  {
    id: 'choices',
    label: 'Сложные выборы',
    icon: Split,
    links: [
      { name: 'choices', label: 'Вопросы' },
      { name: 'review', label: 'Модерация' },
    ],
  },
  {
    id: 'community',
    label: 'Сообщество',
    icon: Users,
    links: [
      { name: 'users', label: 'Пользователи' },
      { name: 'editions', label: 'Тиражи легендарок' },
      { name: 'history', label: 'Журнал изменений' },
    ],
  },
  {
    id: 'system',
    label: 'Система',
    icon: Settings2,
    links: [
      { name: 'operations', label: 'Управление сайтом' },
      { name: 'legal', label: 'Документы и обращения' },
    ],
  },
]
const storageKey = 'gora.admin.menu.' + props.userId
const expanded = reactive(new Set<string>())
try {
  const saved = localStorage.getItem(storageKey)?.split(',') ?? []
  for (const { id } of groups) if (saved.includes(id)) expanded.add(id)
} catch {
  // Keep the menu usable when browser storage is disabled.
}

const current = computed(() => groups.find(group => group.links.some(link => link.name === route.name)))
watch(
  () => route.name,
  () => {
    if (current.value) expanded.add(current.value.id)
  },
  { immediate: true },
)
watch(
  () => route.fullPath,
  () => {
    mobile.value = false
  },
)

function toggle(id: string) {
  if (expanded.has(id)) expanded.delete(id)
  else expanded.add(id)
  try {
    localStorage.setItem(storageKey, [...expanded].join(','))
  } catch {
    // The in-memory selection still works across page navigation.
  }
}
</script>

<template>
  <component
    :is="mobile ? ElDrawer : 'aside'"
    :class="mobile ? 'mobile-nav' : 'rail'"
    v-bind="
      mobile ? { modelValue: true, direction: 'ltr', size: 'min(90vw, 290px)', title: 'Навигация' } : {}
    "
    @close="mobile = false"
  >
    <nav aria-label="Разделы">
      <a :href="site" class="brand"><img class="logo" src="/gora.svg" alt="Gora digital" /></a>
      <RouterLink
        v-for="entry in shortcuts"
        :key="entry.name"
        :to="{ name: entry.name }"
        active-class="active"
        @click="mobile = false"
      >
        <component :is="entry.icon" :size="18" aria-hidden="true" />{{ entry.label }}
        <b v-if="entry.name === 'ai' && unread" :aria-label="'Новых результатов: ' + unread">{{ unread }}</b>
      </RouterLink>
      <div class="groups">
        <div v-for="group in groups" :key="group.id" class="group">
          <button
            type="button"
            class="toggle"
            :class="{ current: current === group }"
            :aria-expanded="expanded.has(group.id)"
            :aria-controls="'sections-' + group.id"
            @click="toggle(group.id)"
          >
            <component :is="group.icon" :size="18" aria-hidden="true" />
            <span>{{ group.label }}</span>
            <b
              v-if="group.id === 'choices' && !expanded.has(group.id) && pending.length"
              :aria-label="'На модерации: ' + pending.length"
              >{{ pending.length > 99 ? '99+' : pending.length }}</b
            >
            <ChevronDown class="arrow" :size="16" aria-hidden="true" />
          </button>
          <ElCollapseTransition>
            <div
              v-show="expanded.has(group.id)"
              :id="'sections-' + group.id"
              class="children"
              :inert="!expanded.has(group.id)"
            >
              <RouterLink
                v-for="link in group.links"
                :key="link.name"
                :to="{ name: link.name }"
                active-class="active"
                @click="mobile = false"
              >
                {{ link.label }}
                <b
                  v-if="link.name === 'review' && pending.length"
                  :aria-label="'На модерации: ' + pending.length"
                  >{{ pending.length }}</b
                >
              </RouterLink>
            </div>
          </ElCollapseTransition>
        </div>
      </div>
      <span class="version">GORA Admin · v{{ version }}</span>
    </nav>
  </component>
</template>

<style scoped>
.rail nav {
  padding-inline: 10px;
}
.groups {
  display: grid;
  gap: 5px;
  margin-top: 10px;
  padding-top: 15px;
  border-top: 1px solid var(--line);
}
.toggle {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 6px;
  background: transparent;
  border: none;
  border-radius: 10px;
  min-height: 46px;
  padding: 10px 7px 10px 13px;
  font-size: 13px;
  font-weight: 610;
  color: #c3ccda;
  text-align: left;
}
.toggle > svg:first-child {
  margin-right: 6px;
}
.toggle span {
  flex: 1;
  letter-spacing: -0.012em;
}
.toggle:hover {
  background: #1b2029;
}
.toggle[aria-expanded='true'] {
  color: white;
}
.toggle.current:not([aria-expanded='true']) {
  color: var(--lime);
  background: #82ee5017;
}
.current > svg:first-child {
  color: var(--lime);
}
.arrow {
  color: var(--muted);
  transition: transform 180ms ease;
}
.toggle[aria-expanded='true'] .arrow {
  transform: rotate(180deg);
}
.children {
  position: relative;
  padding-left: 32px;
}
.children::before {
  content: '';
  position: absolute;
  inset: 3px auto 3px 21px;
  width: 1px;
  background: #333c49;
}
.children a {
  position: relative;
  min-height: 40px;
  padding: 9px 5px 9px 11px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 550;
  line-height: 1.4;
}
nav .children a:not(.active) {
  color: #acb7c8;
}
.children a.active::before {
  content: '';
  position: absolute;
  left: -12px;
  height: 22px;
  width: 3px;
  background: var(--lime);
  border-radius: 3px;
}
.toggle b {
  min-width: 19px;
  padding-inline: 4px;
  margin-inline: -2px;
  text-align: center;
  font-size: 11px;
}
@media (max-width: 1130px) {
  .children a {
    min-height: 44px;
    font-size: 13px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .arrow,
  .children {
    transition: none;
  }
}
</style>
