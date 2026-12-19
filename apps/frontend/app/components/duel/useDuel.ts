import { useSession } from '~/account'
import { bracket, decode, draw, encode, sizes, type Category, type Tournament } from './tournament'

export function useDuel() {
  const launch = useLaunch('duel')
  const { account, ready } = useSession()
  const { reward, record, clearReward } = useGameReward()
  const route = useRoute()
  const router = useRouter()
  const category = ref<Category>('all')
  const size = ref(16)
  const options = computed(() => sizes(category.value))
  const saved = shallowRef<Tournament>()
  const game = shallowRef<Tournament>()
  const shared = ref(false)
  const showGrid = ref(false)
  const failure = ref('')
  const picked = ref<number>()
  const root = ref<HTMLElement>()
  const table = computed(() => game.value && bracket(draw(game.value), game.value.picks))
  const path = computed(() => table.value?.history.filter(match => match.winner === table.value?.champion) ?? [])
  const storageKey = computed(() => ready.value ? 'gora.duel.v1.' + (account.value?.publicId ?? 'guest') : '')
  let timer: ReturnType<typeof setTimeout> | undefined

  function configure(next: Category, count = size.value) {
    category.value = next
    size.value = options.value.includes(count) ? count : options.value.find(n => n >= count) ?? options.value.at(-1)!
  }

  function canReplace(old?: Tournament) {
    return !old?.picks || old.picks.length === old.size - 1 ||
      window.confirm('Новый турнир заменит незавершённый. Начать заново?')
  }

  function save(next: Tournament) {
    game.value = next
    persist(next)
  }

  function persist(next: Tournament) {
    saved.value = next
    if (!storageKey.value) return
    try {
      localStorage.setItem(storageKey.value, encode(next))
      failure.value = ''
    } catch {
      failure.value = 'Браузер не дал сохранить турнир. Не закрывай страницу до финала.'
    }
  }

  // Only submit a player's own final pick. Opening a save or a shared link is read-only.
  function recordFinal(next: Tournament) {
    if (next.picks.length === next.size - 1) void record({ type: 'duel', ...next })
  }

  watch(storageKey, (key, previous) => {
    if (!key) return
    if (previous && !shared.value) setup()
    let stored: Tournament | undefined
    try { stored = decode(localStorage.getItem(key)) } catch { /* The game works in memory too. */ }
    // The first pick can precede session restoration on a slow connection.
    if (!previous && saved.value && !shared.value) {
      if (canReplace(stored)) {
        persist(saved.value)
        recordFinal(saved.value)
        return
      }
      setup()
    }
    saved.value = stored
    if (stored && !game.value) configure(stored.category, stored.size)
  }, { immediate: true })

  function exitShared() {
    if (route.query.tour !== undefined) void router.replace({ path: route.path })
    shared.value = false
  }

  function setup() {
    clearTimeout(timer)
    clearReward()
    picked.value = undefined
    showGrid.value = false
    if (game.value) configure(game.value.category, game.value.size)
    game.value = undefined
    exitShared()
  }

  function start(sameDraw?: Tournament) {
    if (!canReplace(saved.value)) return
    launch.reset()
    launch.start()
    clearReward()
    exitShared()
    const seed = sameDraw?.seed ?? crypto.getRandomValues(new Uint32Array(1))[0]
    save({ category: sameDraw?.category ?? category.value, size: sameDraw?.size ?? size.value, seed, picks: '' })
  }

  function choose(side: 0 | 1) {
    const current = game.value
    if (!current || shared.value || !table.value?.pair.length || picked.value !== undefined) return
    launch.start()
    picked.value = side
    const next = { ...current, picks: current.picks + side }
    persist(next)
    if (ready.value) recordFinal(next)
    for (const film of bracket(draw(next), next.picks).pair) {
      new Image().src = '/posters/' + film.id
    }
    timer = setTimeout(() => {
      picked.value = undefined
      game.value = next
    }, 220)
  }

  function undo() {
    if (!game.value?.picks || shared.value || picked.value !== undefined) return
    clearReward()
    save({ ...game.value, picks: game.value.picks.slice(0, -1) })
  }

  function onKey(event: KeyboardEvent) {
    if (showGrid.value || !table.value?.pair.length || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.repeat && ['Enter', ' '].includes(event.key)) event.preventDefault()
    const side = ['1', 'ArrowLeft'].includes(event.key) ? 0 : ['2', 'ArrowRight'].includes(event.key) ? 1 : undefined
    if (side === undefined) return
    event.preventDefault()
    if (!event.repeat) choose(side)
  }

  watch([game, showGrid], () => {
    const dialog = root.value?.closest('dialog')
    if (dialog) dialog.scrollTop = 0
    root.value?.focus({ preventScroll: true })
  }, { flush: 'post' })

  onMounted(() => {
    const incoming = decode(route.query.tour)
    if (incoming && incoming.picks.length === incoming.size - 1) {
      shared.value = true
      game.value = incoming
    } else if (route.query.tour !== undefined) {
      failure.value = 'Не удалось открыть итоги по этой ссылке. Можно начать свой турнир.'
    }
    window.addEventListener('keydown', onKey)
  })
  onUnmounted(() => {
    clearTimeout(timer)
    window.removeEventListener('keydown', onKey)
  })

  return { category, size, options, game, saved, shared, failure, table, picked, root, path, showGrid,
    configure, setup, start, choose, undo, reward }
}
