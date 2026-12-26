import type { ExpeditionCompletion, TrailCheckpoint } from '@gora/shared'
import {
  advance,
  baseCamp,
  controls,
  expedition,
  equip,
  restore,
  type Technique,
  maxTicks,
  restart,
  settle,
  upgrade,
  type Perk,
  type Save,
} from '@gora/shared/expedition.mjs'
import type { Reward } from '~/progress'
import { useSession } from '~/account'
import type { expeditionScene } from './expeditionScene'

const bindings: Record<string, number> = {
  KeyA: controls.left,
  ArrowLeft: controls.left,
  KeyD: controls.right,
  ArrowRight: controls.right,
  Space: controls.jump,
  ArrowUp: controls.jump,
  KeyW: controls.jump,
  KeyS: controls.drop,
  ArrowDown: controls.drop,
  KeyJ: controls.attack,
  KeyX: controls.attack,
  ShiftLeft: controls.dash,
  ShiftRight: controls.dash,
}
const held = controls.left | controls.right | controls.attack

export function useExpedition(muted: Ref<boolean>) {
  const { account, progress, syncProgress } = useSession()
  const reward = shallowRef<Reward>()
  const pending = ref(false)
  const issue = ref('')
  const storageWarning = ref(false)
  const guestKey = 'gora.trail.guest.v2'
  let retryCommand: (() => void) | undefined
  const launch = useLaunch('ascent')
  const field = ref<HTMLElement>()
  const ready = ref(false)
  const failed = ref(false)
  const started = ref(false)
  const paused = ref(false)
  const best = ref(0)
  const notice = ref('')
  const status = ref('')
  const seed = () => crypto.getRandomValues(new Uint32Array(1))[0]
  const checkpoint = shallowRef<TrailCheckpoint>({ revision: '', state: baseCamp(seed()) })
  const run = shallowRef(expedition(checkpoint.value.state))
  const frames: number[] = []
  const keys = new Map<string, number>()
  const presses = new Map<number, number>()
  let input = 0,
    raf = 0,
    last = 0,
    elapsed = 0,
    until = 0
  let audio: AudioContext | undefined
  let scene: Awaited<ReturnType<typeof expeditionScene>> | undefined
  let disposed = false
  let idleTicks = 0
  const blocked = () =>
    paused.value || pending.value || !!issue.value || !ready.value || run.value.phase !== 'play'
  const localKey = () =>
    'gora.expedition.trail.' +
    (account.value?.publicId ?? 'guest') +
    '.' +
    (progress.value?.wallet?.resetVersion ?? '0')

  function sound(from: number, to: number) {
    if (muted.value || audio?.state !== 'running') return
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    const time = audio.currentTime
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(from, time)
    osc.frequency.exponentialRampToValueAtTime(to, time + 0.11)
    gain.gain.setValueAtTime(0.08, time)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16)
    osc.connect(gain).connect(audio.destination)
    osc.start(time)
    osc.stop(time + 0.16)
  }
  function focus() {
    nextTick(() => field.value?.focus({ preventScroll: true }))
  }
  function begin() {
    focus()
    if (!muted.value && window.AudioContext) {
      try {
        audio ??= new AudioContext()
        if (audio.state === 'suspended') void audio.resume().catch(() => {})
      } catch {
        /* Silent play is supported. */
      }
    }
    if (!started.value) {
      launch.start()
      started.value = true
    }
  }
  function say(message: string, seconds = 1.55) {
    notice.value = message
    until = seconds
  }
  function release() {
    keys.clear()
    presses.clear()
    input = 0
  }
  function pause() {
    if (blocked()) return
    release()
    paused.value = true
  }
  function resume() {
    paused.value = false
    last = idleTicks = 0
    focus()
  }
  // Local expeditions are independent of authenticated saves, even on the same device.
  function guest(
    action: ExpeditionCompletion['action'],
    perk?: Perk,
    loadout?: Technique[],
  ): TrailCheckpoint {
    const current = checkpoint.value.state
    let next: Save | null = current
    switch (action) {
      case 'open':
        try {
          const raw = localStorage.getItem(guestKey)
          if (raw) {
            const saved = JSON.parse(raw) as Save
            if (
              saved &&
              Number.isInteger(saved.zone) &&
              saved.zone >= 0 &&
              saved.zone < 5 &&
              ['play', 'dead', 'summit'].includes(saved.phase) &&
              Number.isInteger(saved.bank) &&
              saved.perks &&
              typeof saved.perks === 'object'
            )
              next = restore(saved)
          }
        } catch {
          storageWarning.value = true
        }
        break
      case 'start': {
        const n = seed()
        next = restart(current, n === current.seed ? (n + 1) >>> 0 : n)
        break
      }
      case 'buy':
        next = upgrade(current, perk!)
        break
      case 'equip':
        next = equip(current, loadout!)
        break
      case 'finish':
        next = settle(current, run.value)
        break
    }
    if (!next) throw new Error('Invalid expedition')
    if (action !== 'open') {
      try {
        localStorage.setItem(guestKey, JSON.stringify(next))
      } catch {
        storageWarning.value = true
      }
    }
    return { revision: '', state: next }
  }

  function embark() {
    release()
    run.value = expedition(checkpoint.value.state)
    status.value = notice.value = ''
    elapsed = 0
    frames.length = 0
    started.value = false
    launch.reset()
    reward.value = undefined
    resume()
    scene?.draw(run.value, 0)
  }
  async function send(action: ExpeditionCompletion['action'], perk?: Perk, loadout?: Technique[]) {
    if (pending.value || disposed) return
    pending.value = true
    issue.value = ''
    retryCommand = undefined
    release()
    try {
      let next: TrailCheckpoint
      if (account.value) {
        const result = await syncProgress({
          type: 'expedition',
          action,
          ...(action !== 'open' && { revision: checkpoint.value.revision }),
          ...(action === 'finish' && { frames: frames.slice() }),
          ...(perk && { perk }),
          ...(loadout && { loadout }),
        })
        if (disposed) return
        if (!result?.trail) throw new Error('Save unavailable')
        next = { ...result.trail, state: restore(result.trail.state) }
        if (
          result.xp ||
          result.badges.length ||
          (action === 'finish' && run.value.phase === 'camp' && run.value.zone === 0)
        )
          reward.value = result
      } else next = guest(action, perk, loadout)
      checkpoint.value = next
      best.value = Math.max(best.value, next.state.best)
      if (action === 'open' || action === 'start') embark()
      else if (action === 'buy') sound(320, 840)
      else if (action === 'equip') sound(440, 620)
    } catch {
      issue.value =
        'Не удалось синхронизировать лагерь. Проверь связь. Если играл в другой вкладке, загрузи её сохранение.'
      retryCommand = () => void send(action, perk, loadout)
    } finally {
      pending.value = false
    }
  }
  function reset() {
    if (!pending.value && !issue.value) void send('start')
  }
  function select(key: Perk) {
    if (!pending.value && !issue.value) void send('buy', key)
  }
  function changeBuild(loadout: Technique[]) {
    if (!pending.value && !issue.value) void send('equip', undefined, loadout)
  }
  function climb() {
    if (pending.value || issue.value || run.value.phase !== 'camp') return
    const next = checkpoint.value.state
    release()
    run.value = expedition(next)
    elapsed = 0
    frames.length = 0
    notice.value = status.value = ''
    reward.value = undefined
    sound(340, 870)
    resume()
  }

  function tick() {
    const s = run.value
    let mask = input
    input = 0
    for (const action of keys.values()) mask |= action & held
    for (const action of presses.values()) mask |= action & held
    // Protect the replay budget when the player walks away from an open tab.
    idleTicks = mask ? 0 : idleTicks + 1
    if (idleTicks >= 60 * 60 && s.floor) {
      pause()
      return
    }
    if (account.value && !status.value) {
      if (frames.length && frames[frames.length - 1] === mask) frames[frames.length - 2]++
      else frames.push(1, mask)
      if (frames.length > 2400 || s.tick >= maxTicks)
        status.value = 'Лимит записи исчерпан. Прогресс этого склона не сохранится.'
    }
    const coins = s.gold
    scene?.capture(s)
    advance(s, mask)
    if (s.height > best.value) {
      best.value = s.height
      try {
        localStorage.setItem(localKey(), String(s.height))
      } catch {
        /* optional local record */
      }
    }
    if (s.event) scene?.event(s)
    switch (s.event) {
      case 'jump':
        sound(270, 610)
        break
      case 'land':
        sound(145, 62)
        break
      case 'dash':
        sound(760, 84)
        break
      case 'slash':
        sound(190, 55)
        break
      case 'gem':
        sound(600, 930)
        break
      case 'fall':
        sound(176, 42)
        say('Срыв! Страховка вернула тебя на уступ')
        break
      case 'hurt':
        sound(215, 51)
        break
      case 'hit':
        sound(92, 390)
        break
      case 'kill':
        sound(150, 680)
        break
      case 'flower':
        sound(580, 1240)
        say('Эдельвейс · Лечение и щит')
        break
      case 'chest':
        sound(420, 1090)
        say('Тайник · +' + (s.gold - coins) + ' золота')
        break
      case 'locked':
        say('Победи стража перед флагом')
        break
    }
    if (s.phase !== 'play') {
      release()
      sound(s.phase === 'dead' ? 330 : 385, s.phase === 'dead' ? 47 : 885)
      if (!status.value) void send('finish')
      else issue.value = status.value
    }
  }

  function render(now: number) {
    if (disposed || !scene) return
    raf = requestAnimationFrame(render)
    const dt = last ? Math.max(0, Math.min((now - last) / 1000, 0.1)) : 0
    last = now
    if (blocked()) return
    if (until > 0 && (until -= dt) <= 0) notice.value = ''
    if (started.value) {
      const s = run.value
      const { floor, hp, gold, shield, phase } = s
      elapsed += dt
      while (elapsed + 1e-10 >= 1 / 60 && !blocked()) {
        elapsed = Math.max(0, elapsed - 1 / 60)
        tick()
      }
      if (s.floor !== floor || s.hp !== hp || s.gold !== gold || s.shield !== shield || s.phase !== phase)
        triggerRef(run)
    }
    scene.draw(run.value, dt, elapsed * 60)
  }
  function up(e: PointerEvent) {
    presses.delete(e.pointerId)
  }
  function press(e: PointerEvent, code: number) {
    if (blocked()) return
    begin()
    const button = e.currentTarget as HTMLElement
    button.setPointerCapture(e.pointerId)
    input |= code
    presses.set(e.pointerId, code)
  }
  function key(e: KeyboardEvent) {
    if (e.code === 'Escape' && ready.value) {
      // Repeated native dialog dismissals may stop being cancellable.
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) {
        if (paused.value) resume()
        else pause()
      }
      return
    }
    if (e.altKey || e.ctrlKey || e.metaKey || !ready.value) return
    if (e.code === 'KeyR' && !e.repeat && (paused.value || ['dead', 'summit'].includes(run.value.phase))) {
      e.preventDefault()
      reset()
      return
    }
    if (blocked()) {
      if (!e.repeat && run.value.phase === 'camp' && e.code === 'Enter' && e.target === field.value) climb()
      return
    }
    const action = bindings[e.code]
    if (!action || (e.target !== field.value && e.code === 'Space')) return
    e.preventDefault()
    if (e.repeat) return
    begin()
    keys.set(e.code, action)
    input |= action
  }
  function lift(e: KeyboardEvent) {
    keys.delete(e.code)
  }
  function visibility() {
    if (document.hidden && started.value) pause()
  }
  function blur() {
    if (started.value) pause()
  }
  onMounted(async () => {
    try {
      const n = Number(localStorage.getItem(localKey()))
      if (Number.isSafeInteger(n) && n > 0) best.value = n
    } catch {
      /* private mode */
    }
    window.addEventListener('keyup', lift)
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', visibility)
    try {
      const { expeditionScene } = await import('./expeditionScene')
      if (disposed) return
      scene = await expeditionScene(field.value!)
      if (disposed) {
        scene.destroy()
        return
      }
      await send('open')
      if (disposed) return
      ready.value = true
      focus()
      render(performance.now())
    } catch (error) {
      failed.value = true
      console.warn('Expedition renderer unavailable', error)
    }
  })
  onBeforeUnmount(() => {
    disposed = true
    window.removeEventListener('keyup', lift)
    window.removeEventListener('blur', blur)
    document.removeEventListener('visibilitychange', visibility)
    cancelAnimationFrame(raf)
    scene?.destroy()
    void audio?.close()
  })
  return {
    field,
    ready,
    failed,
    started,
    paused,
    best,
    notice,
    status,
    run,
    reward,
    checkpoint,
    pending,
    issue,
    storageWarning,
    climb,
    retry: () => retryCommand?.(),
    reload: () => send('open'),
    canRetry: () => !!retryCommand,
    up,
    key,
    press,
    pause,
    resume,
    reset,
    select,
    changeBuild,
  }
}
