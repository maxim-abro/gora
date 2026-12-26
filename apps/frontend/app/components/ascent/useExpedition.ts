import { dayNumber } from '@gora/shared/ascent.mjs'
import { advance, choose, controls, expedition, maxTicks, type Perk } from '@gora/shared/expedition.mjs'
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
  const { account, progress } = useSession()
  const { reward, clearReward, record } = useGameReward()
  const launch = useLaunch('ascent')
  const field = ref<HTMLElement>()
  const ready = ref(false)
  const failed = ref(false)
  const started = ref(false)
  const paused = ref(false)
  const best = ref(0)
  const notice = ref('')
  const status = ref('')
  const fresh = (previous?: number) => {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]
    return expedition(previous === seed ? (seed + 1) >>> 0 : seed)
  }
  const run = shallowRef(fresh())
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
  const blocked = () => paused.value || !ready.value || run.value.phase !== 'play'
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
    last = elapsed = 0
    focus()
  }
  function reset() {
    release()
    run.value = fresh(run.value.seed)
    status.value = notice.value = ''
    frames.length = 0
    started.value = false
    launch.reset()
    clearReward()
    resume()
  }
  function select(key: Perk | 'meal', extra = false) {
    const s = run.value
    if (s.phase !== 'camp') return
    choose(s, key, extra)
    triggerRef(run)
    sound(340, 870)
    if (s.phase === 'camp') {
      nextTick(() => field.value?.parentElement?.querySelector<HTMLButtonElement>('.card')?.focus())
      return
    }
    notice.value = ''
    resume()
  }

  function tick() {
    const s = run.value
    let mask = input
    input = 0
    for (const action of keys.values()) mask |= action & held
    for (const action of presses.values()) mask |= action & held
    if (s.zone === 0 && account.value && !status.value) {
      if (frames.length && frames[frames.length - 1] === mask) frames[frames.length - 2]++
      else frames.push(1, mask)
      if (frames.length > 2400 || s.tick >= maxTicks)
        status.value = 'Запись первого участка слишком длинная для проверки XP. Поход можно продолжить.'
    }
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
        say('Тайник · +5 припасов')
        break
      case 'locked':
        say('Победи стража вершины')
        break
    }
    if (s.phase !== 'play') {
      release()
      sound(s.phase === 'dead' ? 330 : 385, s.phase === 'dead' ? 47 : 885)
      if (s.phase === 'camp' && !s.zone && !status.value) {
        void record({ type: 'expedition', seed: s.seed, day: dayNumber(), frames: frames.slice() })
      }
    }
  }

  function render(now: number) {
    if (disposed || !scene) return
    raf = requestAnimationFrame(render)
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    if (blocked()) return
    if (until > 0 && (until -= dt) <= 0) notice.value = ''
    if (started.value) {
      const s = run.value
      const { floor, hp, gems, shield, phase } = s
      elapsed += dt
      while (elapsed >= 1 / 60 && !blocked()) {
        tick()
        elapsed -= 1 / 60
      }
      if (s.floor !== floor || s.hp !== hp || s.gems !== gems || s.shield !== shield || s.phase !== phase)
        triggerRef(run)
    }
    scene.draw(run.value, dt)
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
      if (!e.repeat && run.value.phase === 'camp' && /^Digit[123]$/.test(e.code)) {
        const pick = run.value.offer[Number(e.code.slice(-1)) - 1]
        if (pick) select(pick)
      }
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
    up,
    key,
    press,
    pause,
    resume,
    reset,
    select,
  }
}
