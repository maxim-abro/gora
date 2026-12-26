import { dayNumber, jump, route, start, type Flight } from '@gora/shared/ascent.mjs'
import { useSession } from '~/account'
import type { mountain } from './mountain'

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export function useAscent() {
  const { account, progress } = useSession()
  const launch = useLaunch('ascent')
  const { reward, clearReward, record } = useGameReward()
  const field = ref<HTMLElement>()
  const day = ref(dayNumber())
  const best = ref(0)
  const level = ref(0)
  const attempts = ref(0)
  const paused = ref(false)
  const ready = ref(false)
  const failed = ref(false)
  const muted = ref(false)
  const aiming = ref(false)
  const angle = ref(18)
  const power = ref(100)
  const wind = ref(0)
  const notice = ref('')
  const flying = ref(false)
  const high = ref(0)
  const tutorial = computed(() => !level.value && !flying.value && !aiming.value)
  const target = computed(() => (Math.floor(level.value / 10) + 1) * 100)
  const recordKey = () => 'gora.ascent.v1.' + (account.value?.publicId ?? 'guest') +
    '.' + (progress.value?.wallet?.resetVersion ?? '0')
  let ledge = route(day.value)
  let feet = start
  let guide = jump(ledge, start, 8899)
  let flight: Flight | undefined
  let elapsed = 0, direction = 1
  let drag: { id: number; x: number; y: number; distance: number } | undefined
  let board: Awaited<ReturnType<typeof mountain>> | undefined
  let frame = 0, last = 0, until = 0, disposed = false
  let audio: AudioContext | undefined
  const inputs: number[] = []

  function restoreBest() {
    try {
      const n = Number(localStorage.getItem(recordKey()))
      best.value = Number.isSafeInteger(n) && n > 0 ? n : 0
    } catch { /* Local scores are optional, never used for XP. */ }
  }

  function enableAudio() {
    if (muted.value || !window.AudioContext) return
    try {
      audio ??= new AudioContext()
      if (audio.state === 'suspended') void audio.resume().catch(() => {})
    } catch { /* Can play without audio. */ }
  }
  function fx(up: boolean) {
    if (muted.value || audio?.state !== 'running') return
    const at = audio.currentTime
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(up ? 270 : 185, at)
    tone.frequency.exponentialRampToValueAtTime(up ? 680 : 54, at + .13)
    gain.gain.setValueAtTime(.085, at)
    gain.gain.exponentialRampToValueAtTime(.0001, at + .17)
    tone.connect(gain).connect(audio.destination)
    tone.start()
    tone.stop(at + .18)
  }

  function announce(text: string, duration = 1.8) {
    notice.value = text
    until = duration
  }

  function land(to: Flight['to']) {
    const diff = to.level - feet.level
    feet = to
    level.value = to.level
    wind.value = ledge(to.level).wind
    flight = undefined
    flying.value = false
    fx(false)
    if (to.level > best.value) {
      best.value = to.level
      try { localStorage.setItem(recordKey(), String(best.value)) } catch { /* private browser */ }
    }
    if (diff < 0) announce('Срыв  −' + Math.abs(diff) * 10 + ' м', 1.2)
    if (to.level > high.value) {
      high.value = to.level
      if (to.level === 10) void record({ type: 'ascent', day: day.value, jumps: [...inputs] })
      if (to.level % 10 === 0) announce('Лагерь на высоте ' + to.level * 10 + ' м', 3)
      else if (to.level === 5) announce('Дальше прицел короче', 2)
    }
    if (!to.level) {
      // A missed jump can leave us on either side of the first ledge.
      const offset = ledge(1).x - to.x
      const angle = clamp(Math.round(offset / 6), -32, 32)
      guide = jump(ledge, to, (angle + 70) * 100 + 99)
      if (diff === 0) announce('Тяни дальше, пока на уступе не появится кольцо', 2)
    }
  }

  const input = () => (angle.value + 70) * 100 + power.value - 1
  function aim(angleDeg: number, strength: number) {
    angle.value = clamp(Math.round(angleDeg), -70, 70)
    power.value = clamp(Math.round(strength), 1, 100)
    aiming.value = true
    if (angle.value !== 0) direction = Math.sign(angle.value)
  }
  function shoot() {
    if (!aiming.value || flight || paused.value) return
    enableAudio()
    fx(true)
    launch.start()
    const code = input()
    if (high.value < 10) {
      if (inputs.length >= 1024) {
        inputs.length = 0
        feet = start
        level.value = 0
        aiming.value = false
        announce('Новая попытка из базового лагеря')
        return
      }
      inputs.push(code)
    }
    flight = jump(ledge, feet, code)
    elapsed = 0
    attempts.value++
    flying.value = true
    aiming.value = false
    notice.value = ''
  }
  function cancel() {
    if (drag && field.value?.hasPointerCapture(drag.id)) field.value.releasePointerCapture(drag.id)
    drag = undefined
    aiming.value = false
  }
  function down(e: PointerEvent) {
    if (!ready.value || flight || paused.value || drag || !e.isPrimary || e.button !== 0) return
    const host = field.value!
    host.focus({ preventScroll: true })
    host.setPointerCapture(e.pointerId)
    enableAudio()
    aiming.value = false
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY,
      distance: Math.min(126, host.clientWidth * .23, host.clientHeight * .215) }
  }
  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return
    const dx = drag.x - e.clientX, dy = e.clientY - drag.y
    const length = Math.hypot(dx, dy)
    if (length < 9 || dy < 2) { aiming.value = false; return }
    // A diagonal pull should still clear the first ledge, even on a small phone.
    aim(Math.atan2(dx * .6, dy) * 180 / Math.PI, 100 * (length / drag.distance) ** .75)
  }
  function up(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return
    move(e)
    drag = undefined
    if (aiming.value) shoot()
    else announce('Тяни вниз и в сторону, как рогатку')
  }
  function key(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || drag || !ready.value || paused.value) return
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)) return
    e.preventDefault()
    if (flight) return
    if (e.key === ' ' || e.key === 'Enter') {
      if (!e.repeat) { aiming.value = true; shoot() }
      return
    }
    const step = e.shiftKey ? 1 : 3
    const x = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
    const y = e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0
    aim(angle.value + x, power.value + y)
  }

  function draw(dt: number) {
    if (flight) {
      elapsed += dt
      if (elapsed >= flight.duration) land(flight.to)
    }
    if (until > 0 && (until -= dt) <= 0) notice.value = ''
    const preview = aiming.value ? jump(ledge, feet, input()) :
      tutorial.value ? guide : undefined
    board?.draw(dt, { ledge, feet, flight, elapsed, direction, preview, tutorial: tutorial.value, best: best.value })
  }
  function tick(now: number) {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0
    last = now
    draw(dt)
    frame = requestAnimationFrame(tick)
  }
  function pause() {
    cancel()
    paused.value = true
    cancelAnimationFrame(frame)
  }
  function resume() {
    if (!paused.value || !ready.value) return
    paused.value = false
    last = 0
    frame = requestAnimationFrame(tick)
    nextTick(() => field.value?.focus({ preventScroll: true }))
  }
  function restart() {
    day.value = dayNumber()
    ledge = route(day.value)
    guide = jump(ledge, start, 8899)
    feet = start
    direction = 1
    angle.value = 18
    power.value = 100
    level.value = high.value = wind.value = attempts.value = 0
    flight = undefined
    inputs.length = 0
    flying.value = false
    notice.value = ''
    launch.reset()
    clearReward()
    resume()
  }
  function visibility() {
    if (document.hidden && ready.value) pause()
  }

  onMounted(async () => {
    restoreBest()
    document.addEventListener('visibilitychange', visibility)
    try {
      const { mountain } = await import('./mountain')
      if (disposed) return
      board = await mountain(field.value!)
      if (disposed) { board.destroy(); return }
      draw(0)
      ready.value = true
      field.value?.focus({ preventScroll: true })
      frame = requestAnimationFrame(tick)
    } catch (error) {
      failed.value = true
      console.warn('Ascent renderer unavailable', error)
    }
  })
  onBeforeUnmount(() => {
    disposed = true
    document.removeEventListener('visibilitychange', visibility)
    cancelAnimationFrame(frame)
    board?.destroy()
    void audio?.close()
  })
  return { field, level, attempts, best, paused, ready, failed, muted, aiming, angle,
    power, notice, flying, wind, target, tutorial, reward, day,
    down, move, up, key, cancel, pause, resume, restart }
}
