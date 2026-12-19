<script setup lang="ts">
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import type { Wallet } from '@gora/shared'
import { ArrowRight, Check, Shuffle, X } from '@lucide/vue'
import { ApiError, useSession } from '~/account'

const { wallet } = defineProps<{ wallet: Wallet }>()
const { syncProgress } = useSession()
const dialog = ref<HTMLDialogElement>()
const selected = ref('')
const busy = ref(false)
const message = ref('')
const error = ref('')
const missing = computed(() => Math.max(0, wallet.avatarPrice - wallet.balance))
const amount = (n: number) => n.toLocaleString('ru-RU')
const crystalWord = new Intl.PluralRules('ru')
function crystals(n: number) {
  const form = crystalWord.select(n)
  return amount(n) + (form === 'one' ? ' кристалл' : form === 'few' ? ' кристалла' : ' кристаллов')
}

function open() {
  message.value = ''
  error.value = ''
  selected.value = wallet.avatarOptions[0]
  dialog.value?.showModal()
}
watch(() => wallet.avatarSeed, () => {
  if (!busy.value && dialog.value?.open) {
    selected.value = ''
    error.value = 'Аватар уже изменён в другой вкладке. Выбери новый вариант.'
  }
})

async function purchase() {
  if (busy.value || missing.value || !wallet.avatarOptions.includes(selected.value)) return
  const seed = selected.value
  busy.value = true
  error.value = ''
  try {
    await syncProgress({ type: 'avatar/regenerate', seed })
  } catch (e) {
    // The response can be lost after the debit. Reconcile before offering a retry.
    await syncProgress()
    error.value = e instanceof ApiError && e.code === 'INSUFFICIENT_CRYSTALS'
      ? 'Не хватает кристаллов.'
      : e instanceof ApiError && e.code === 'AVATAR_CHANGED'
        ? 'Набор аватаров обновился. Выбери вариант ещё раз.'
        : 'Не удалось подтвердить смену. Проверь соединение и попробуй ещё раз.'
  } finally {
    await nextTick()
    busy.value = false
  }
  if (wallet.avatarSeed === seed) {
    message.value = 'Аватар обновлён. Осталось ' + crystals(wallet.balance) + '.'
    dialog.value?.close()
  } else if (!wallet.avatarOptions.includes(seed)) {
    selected.value = ''
    error.value = 'Набор аватаров обновился. Выбери вариант ещё раз.'
  }
}
</script>

<template>
  <section class="wallet" aria-labelledby="wallet-title">
    <div class="wallet-row">
      <div class="flex items-center gap-3">
        <CrystalIcon class="gem" />
        <div>
          <h2 id="wallet-title">Кристаллы</h2>
          <strong class="balance">{{ amount(wallet.balance) }}</strong>
        </div>
      </div>
      <button type="button" class="change" aria-haspopup="dialog" @click="open">
        <Shuffle :size="17" aria-hidden="true" />Сменить аватар
        <span><CrystalIcon class="size-[1.15rem]" />{{ wallet.avatarPrice }}<span class="sr-only"> кристаллов</span></span>
      </button>
    </div>
    <p>Каждые {{ wallet.xpPerCrystal }}&nbsp;XP за игры, тесты и одобренные вопросы дают 1&nbsp;кристалл. Бонусы за достижения не учитываются.</p>
    <p v-if="message" class="success" role="status">{{ message }}</p>
    <dialog ref="dialog" aria-labelledby="avatar-title" aria-describedby="avatar-hint"
      class="picker m-auto overscroll-contain border border-white/15 bg-panel text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      @cancel="busy && $event.preventDefault()">
      <header class="flex items-center justify-between gap-2">
        <h2 id="avatar-title">Новый аватар</h2>
        <button type="button" class="icon-btn -mr-2" :disabled="busy" aria-label="Закрыть" @click="dialog?.close()">
          <X :size="20" />
        </button>
      </header>
      <p id="avatar-hint">Выбери один из трёх портретов. Новый набор появится после смены аватара.</p>
      <fieldset :disabled="busy" class="portraits">
        <legend class="sr-only">Выбери аватар</legend>
        <label v-for="(seed, i) of wallet.avatarOptions" :key="seed" :class="{ active: selected === seed }">
          <input v-model="selected" type="radio" name="avatar" :value="seed" class="sr-only" :aria-label="'Вариант ' + (i + 1)" />
          <PlayerAvatar :id="seed" class="w-full" />
          <span v-if="selected === seed" class="check"><Check :size="15" :stroke-width="3.5" /></span>
        </label>
      </fieldset>
      <div class="cost">
        <span>Баланс</span>
        <strong class="flex items-center gap-2"><CrystalIcon class="size-5" />{{ amount(wallet.balance) }}
          <template v-if="!missing"><ArrowRight :size="16" /><span>{{ amount(wallet.balance - wallet.avatarPrice) }}</span></template>
        </strong>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-else-if="missing" role="status">Нужно ещё {{ crystals(missing) }}. Заработай их в <NuxtLink class="text-accent underline" to="/games">мини-играх</NuxtLink> или <NuxtLink class="text-accent underline" to="/tests">тестах</NuxtLink>.</p>
      <p v-else>Вернуть прежний аватар после замены нельзя. XP и уровень сохранятся.</p>
      <div class="actions">
        <button type="button" class="btn secondary" :disabled="busy" @click="dialog?.close()">Отмена</button>
        <button type="button" class="btn primary" :disabled="busy || !!missing || !selected" @click="purchase">
          <template v-if="busy">Сохраняем…</template>
          <template v-else>Сменить за {{ wallet.avatarPrice }} <CrystalIcon class="size-5" /><span class="sr-only">кристаллов</span></template>
        </button>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.wallet {
  margin-top: 1rem; padding: clamp(1.2rem, 2.5vw, 2rem); border: 1px solid #6bddff40; border-radius: 1.35rem;
  background: radial-gradient(ellipse at 5% 0%, #21628042, transparent 65%), #101721;
}
.wallet-row, .cost { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }
.gem { width: 3rem; height: 3rem; filter: drop-shadow(0 0 12px #24dfff44); }
#wallet-title { color: #b8d3e2; letter-spacing: 0; font-size: .9rem; font-weight: 600; }
.balance { display: block; font-size: 1.85rem; line-height: 1.15; font-weight: 780; font-variant-numeric: tabular-nums; }
.change, .change > span { display: inline-flex; align-items: center; justify-content: center; gap: .55rem; }
.change {
  border-radius: .8rem; border: 1px solid #76dcff55; background: #4cdafa0d;
  padding: .8rem 1rem; font-size: .92rem; font-weight: 650;
}
.change:hover { background: #4cdafa20; border-color: #76dcff99; }
.change > span { gap: .28rem; color: #97ecff; padding-left: .75rem; border-left: 1px solid #7ad8fa40; }
p { margin-top: 1rem; color: #b2bfce; font-size: .9rem; line-height: 1.55; }
.success { color: var(--color-accent); font-weight: 600; }
.picker { width: min(30rem, 94vw); max-width: 94vw; max-height: 92dvh; border-radius: 1.3rem; padding: clamp(1.1rem, 4vw, 1.65rem); }
.picker h2 { font-size: 1.55rem; }
.picker header + p { margin-top: .5rem; }
.portraits { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: clamp(.55rem, 2.8vw, 1rem); margin-block: 1.5rem; }
.portraits label { position: relative; border-radius: 23%; padding: 4px; border: 2px solid transparent; cursor: pointer; }
.portraits label:hover { border-color: #ffffff4d; }
.portraits label:has(:focus-visible) { outline: 2px solid white; outline-offset: 3px; }
.portraits label.active { border-color: var(--color-accent); }
.check { position: absolute; bottom: -.14rem; right: -.14rem; display: grid; place-items: center;
  background: var(--color-accent); border-radius: 50%; width: 1.55rem; height: 1.55rem; color: #0c1806; }
.cost { background: #080d15; border-radius: .8rem; padding: .85rem 1rem; color: #afbed0; font-size: .91rem; }
.cost strong { color: #a4efff; font-variant-numeric: tabular-nums; }
.error { color: #ffafb4; }
.actions { display: grid; grid-template-columns: auto 1fr; gap: .75rem; margin-top: 1.3rem; }
.actions .btn { padding-inline: .5rem; font-size: .93rem; min-width: 6.5rem; gap: .38rem; }
button:disabled { opacity: .48; cursor: not-allowed; }
@media (max-width: 1050px) and (min-width: 761px), (max-width: 455px) {
  .change { width: 100%; }
}
@media (max-width: 380px) {
  .actions { grid-template-columns: 1fr; }
  .actions .primary { grid-row: 1; }
}
</style>
