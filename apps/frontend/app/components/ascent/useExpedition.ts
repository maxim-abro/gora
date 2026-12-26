import { dayNumber } from '@gora/shared/ascent.mjs'
import { advance, choose, expedition, grip, height, ledge, maxTicks, pickInput, spacing, type Trail } from '@gora/shared/expedition.mjs'
import { useSession } from '~/account'
import type { expeditionScene } from './expeditionScene'

export function useExpedition(mode: Trail, muted: Ref<boolean>) {
  const { account, progress } = useSession()
  const { reward, clearReward, record } = useGameReward()
  const launch = useLaunch('ascent')
  const hot = mode === 'lava'
  const field = ref<HTMLElement>()
  const ready = ref(false)
  const failed = ref(false)
  const started = ref(false)
  const paused = ref(false)
  const best = ref(0)
  const notice = ref('')
  const status = ref('')
  const landed = ref(0)
  const fresh = () => expedition(mode, dayNumber(), Math.floor(Math.random() * 0x7fffffff))
  const run = shallowRef(fresh())
  const frames: number[] = []
  const keys = new Set<string>()
  const presses = new Map<number, number>()
  let input = 0, raf = 0, last = 0, elapsed = 0, until = 0
  let audio: AudioContext | undefined
  let scene: Awaited<ReturnType<typeof expeditionScene>> | undefined
  let cursor: { x:number; y:number } | null = null
  let target: number | undefined
  let drag: { id:number; x:number; y:number; dx:number; dy:number; start:number } | undefined
  let disposed = false
  let expiry = false
  let kx = 0, ky = 0
  const blocked = () => paused.value || !ready.value || run.value.dead || !!run.value.offer.length
  const localKey = () => 'gora.expedition.' + mode + '.' + (account.value?.publicId ?? 'guest') +
    '.' + (progress.value?.wallet?.resetVersion ?? '0')

  function sound(from: number, to: number) {
    if (muted.value || audio?.state !== 'running') return
    const osc = audio.createOscillator(), gain = audio.createGain()
    const time = audio.currentTime
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(from,time)
    osc.frequency.exponentialRampToValueAtTime(to,time+.11)
    gain.gain.setValueAtTime(.08,time)
    gain.gain.exponentialRampToValueAtTime(.0001,time+.16)
    osc.connect(gain).connect(audio.destination)
    osc.start(time)
    osc.stop(time+.16)
  }
  function focus() { nextTick(() => field.value?.focus({ preventScroll:true })) }
  function begin() {
    focus()
    if (!muted.value && window.AudioContext) {
      try {
        audio ??= new AudioContext()
        if (audio.state === 'suspended') void audio.resume().catch(() => {})
      } catch { /* Silent play is supported. */ }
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
    target = undefined
    input = 0
    cursor = null
    drag = undefined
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
    run.value = fresh()
    status.value = notice.value = ''
    frames.length = landed.value = 0
    expiry = started.value = false
    launch.reset()
    clearReward()
    resume()
  }
  function select(index: number) {
    if (!run.value.offer[index]) return
    choose(run.value, index)
    triggerRef(run)
    sound(340, 870)
    resume()
  }

  function controls() {
    const s = run.value
    if (hot) {
      let action = input
      input = 0
      if (keys.has('KeyA') || keys.has('ArrowLeft')) action |= 1
      if (keys.has('KeyD') || keys.has('ArrowRight')) action |= 2
      for (const finger of presses.values()) action |= finger
      if (target !== undefined) {
        const d = target - s.x
        if (Math.abs(d) < 12 || action & 3) target = undefined
        else action |= d > 0 ? 2 : 1
      }
      return action
    }
    if (drag) {
      if (!s.anchor) return drag.start
      return pickInput(drag.dx, drag.dy)
    }
    if (!keys.has('Space')) return 0
    if (!s.anchor) {
      const p = ledge(s, Math.floor(s.y / spacing) + 1)
      kx = p.x - s.x
      ky = p.y - s.y - 16
    } else {
      const dir = (code: string) => +keys.has('Arrow' + code)
      kx = Math.max(-180, Math.min(180, kx + (dir('Left') - dir('Right')) * 5))
      ky = Math.max(-180, Math.min(180, ky + (dir('Down') - dir('Up')) * 5))
    }
    return pickInput(kx, ky)
  }
  function log(action: number) {
    if (expiry) return
    if (frames.length && frames[frames.length - 1] === action) frames[frames.length - 2]++
    else frames.push(1, action)
    if (frames.length > 2400 || run.value.tick >= maxTicks) {
      expiry = true
      status.value = 'Запись слишком длинная для проверки XP. Начни новый подъём для награды.'
    }
  }
  function tick() {
    const s = run.value
    const action = controls()
    const before = height(s)
    if (before < 100 && account.value) log(action)
    advance(s,action)
    if (s.floor >= 0) landed.value = s.floor * 20
    if (height(s) > best.value) {
      best.value = height(s)
      try { localStorage.setItem(localKey(), String(best.value)) } catch { /* local scores optional */ }
    }
    if (before < 100 && height(s) >= 100 && !expiry) {
      void record({ type:'expedition', mode, day:s.day, frames:frames.slice() })
      if (!hot) say('100 м · Первая сотня!', 2)
    }
    if (s.event) scene?.event(s)
    switch (s.event) {
      case 'hook': sound(920,430); break
      case 'jump': sound(270,610); break
      case 'land': sound(145,62); break
      case 'dash': sound(760,84); break
      case 'quake': sound(110,46); say('Камнепад · Уйди с красной линии!', 1.2); break
      case 'rock': sound(90,36); say('Камнепад!'); break
      case 'hurt': sound(205,55); say('Удар стража'); break
      case 'hit': sound(95,460); say('Попадание!'); break
      case 'revive': say('Феникс вернул тебя на скалу'); break
      case 'chest': sound(485,930); say('Сундук · +1 щит и 2 с льда'); break
    }
    if (s.dead || s.offer.length) {
      release()
      sound(s.dead ? 330 : 385, s.dead ? 47 : 885)
    }
  }

  function render(now: number) {
    if (disposed || !scene) return
    raf = requestAnimationFrame(render)
    const dt = last ? Math.min((now-last)/1000,.1) : 0
    last = now
    if (blocked()) return
    if (until > 0 && (until -= dt) <= 0) notice.value = ''
    if (started.value) {
      elapsed += dt
      while (elapsed >= 1/60 && !blocked()) {
        tick()
        elapsed -= 1/60
      }
      triggerRef(run)
    }
    scene.draw(run.value, dt, cursor)
  }
  function down(e: PointerEvent) {
    if (blocked() || !scene || !e.isPrimary || (e.button !== 0 && !(hot && e.button === 2))) return
    const s = run.value, point = scene.toWorld(e.clientX,e.clientY)
    if (hot) {
      target = point.x
      input |= e.button === 2 ? 8 : 4
    } else {
      const a = grip(s, point.x, point.y)
      if (!a) { say('Выбери край скалы рядом с голубым кольцом'); return }
      const dx = a.x - s.x, dy = a.y - s.y - 16
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, dx, dy, start:pickInput(dx,dy) }
      field.value!.setPointerCapture(e.pointerId)
      notice.value = ''
    }
    begin()
  }
  function move(e: PointerEvent) {
    if (hot || blocked() || !scene) return
    cursor = scene.toWorld(e.clientX,e.clientY)
    if (!drag || drag.id !== e.pointerId) return
    const ratio = 1.18 / scene.unit()
    drag.dx = Math.max(-190, Math.min(190, drag.dx + (e.clientX - drag.x) * ratio))
    drag.dy = Math.max(-190, Math.min(190, drag.dy - (e.clientY - drag.y) * ratio))
    drag.x = e.clientX
    drag.y = e.clientY
    cursor = null
  }
  function up(e: PointerEvent) {
    presses.delete(e.pointerId)
    if (drag?.id === e.pointerId) {
      if (!run.value.high && !run.value.anchor) say('Удерживай зацеп и веди вниз, пока ноги не окажутся выше скалы')
      drag = undefined
      cursor = null
    }
  }
  function press(e: PointerEvent, code: number) {
    if (blocked()) return
    begin()
    const button = e.currentTarget as HTMLElement
    button.setPointerCapture(e.pointerId)
    if (code > 2) input |= code
    else presses.set(e.pointerId,code)
  }
  function key(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || !ready.value) return
    if (e.repeat) {
      if (e.code === 'Space' && e.target === field.value) e.preventDefault()
      return
    }
    if (e.code === 'KeyR') { e.preventDefault(); reset(); return }
    if (blocked()) {
      if (run.value.offer.length && /^Digit[123]$/.test(e.code)) select(Number(e.code.slice(-1))-1)
      return
    }
    if (e.target !== field.value && (e.code === 'Space' || e.code === 'Enter')) return
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyW','ShiftLeft','ShiftRight','KeyX'].includes(e.code)) return
    e.preventDefault()
    if (!hot && e.code !== 'Space' && !keys.has('Space')) return
    begin()
    keys.add(e.code)
    if (hot && ['ArrowUp','KeyW','Space'].includes(e.code)) input |= 4
    if (hot && ['KeyX','ShiftLeft','ShiftRight'].includes(e.code)) input |= 8
  }
  function lift(e: KeyboardEvent) { keys.delete(e.code) }
  function visibility() { if (document.hidden && started.value) pause() }
  function blur() { if (started.value) pause() }
  onMounted(async () => {
    try {
      const n = Number(localStorage.getItem(localKey()))
      if (Number.isSafeInteger(n) && n > 0) best.value = n
    } catch { /* private mode */ }
    window.addEventListener('keyup',lift)
    window.addEventListener('blur',blur)
    document.addEventListener('visibilitychange',visibility)
    try {
      const { expeditionScene } = await import('./expeditionScene')
      if (disposed) return
      scene = await expeditionScene(field.value!, hot)
      if (disposed) { scene.destroy(); return }
      ready.value = true
      focus()
      render(performance.now())
    } catch (error) {
      failed.value = true
      console.warn('Expedition renderer unavailable',error)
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
  return { field, ready, failed, started, paused, best, landed, notice, status, run, reward,
    down, move, up, key, press, pause, resume, reset, select, leave: () => { cursor = null } }
}
