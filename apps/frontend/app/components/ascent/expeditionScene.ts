import { Application, Assets, Container, Graphics, Sprite, Text, Texture } from 'pixi.js'
import { blastRadius, exposedTicks, protectedByArmour, type Run } from '@gora/shared/expedition.mjs'
import { explorer, guardian, marker, tent, travelPoses } from './art'
import { trailMotion, trailCamera } from './trailMotion'
import { beasts, crag, equipment } from './trailArt'

const backgrounds = ['ascent-forest', 'ascent-mine', 'ascent', 'ascent-lava', 'ascent-night']

export async function expeditionScene(host: HTMLElement) {
  const app = new Application()
  await app.init({
    preference: ['webgl', 'canvas'],
    eventMode: 'none',
    autoStart: false,
    autoDensity: true,
    resolution: Math.min(2, devicePixelRatio),
    background: '#0c1530',
  })
  app.canvas.setAttribute('aria-hidden', 'true')
  host.append(app.canvas)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sky = app.stage.addChild(new Sprite(Texture.WHITE))
  sky.anchor.set(0.5)
  let currentZone = -1
  const skies = new Map<number, Promise<Texture | undefined>>()
  function loadSky(zone: number) {
    if (!skies.has(zone)) {
      skies.set(zone, Assets.load<Texture>('/art/' + backgrounds[zone] + '.webp').catch(() => undefined))
    }
    return skies.get(zone)!
  }
  async function showSky(zone: number) {
    currentZone = zone
    sky.texture = Texture.WHITE
    sky.tint = [0x204448, 0x33244d, 0x274168, 0x522536, 0x142649][zone]!
    const texture = await loadSky(zone)
    if (currentZone !== zone) return
    if (texture) {
      sky.texture = texture
      sky.tint = 0xffffff
      if (last) draw(last, 0, lastAlpha)
    }
    if (zone + 1 < backgrounds.length) void loadSky(zone + 1)
  }
  const veil = app.stage.addChild(new Graphics())
  const world = app.stage.addChild(new Container())
  const land = world.addChild(new Container())
  const ink = world.addChild(new Graphics())
  const gear = {
    ...equipment(),
    ...beasts(),
    idle: explorer(false),
    air: explorer(true),
    guard: guardian(),
    flag: marker(false),
    summit: marker(true),
    tent: tent(),
  }
  const motion = trailMotion()
  const camera = trailCamera()
  const poses = travelPoses()
  const hero = world.addChild(new Sprite(gear.idle))
  hero.anchor.set(0.5, 1)
  const fx = world.addChild(new Graphics())
  const crit = world.addChild(
    new Text({
      text: '',
      style: {
        fontFamily: 'sans-serif',
        fontWeight: '900',
        fontSize: 20,
        fill: 0xffe26b,
        stroke: { color: 0x301c32, width: 5, join: 'round' },
      },
    }),
  )
  crit.anchor.set(0.5, 1)
  const platforms: Sprite[] = [],
    items: Sprite[] = [],
    enemies: Sprite[] = []
  const sparks: { x: number; y: number; vx: number; vy: number; life: number; color: number }[] = []
  let w = 0,
    h = 0,
    scale = 1,
    lastAlpha = 1,
    clock = 0,
    bump = 0
  let last: Run | undefined, previous: Run['rocks'] | undefined

  function zoom(zone: number) {
    // A long leap needs both banks in view, even on a portrait screen.
    scale = Math.min(w / (zone >= 3 ? 755 : 516), h / 410, Math.max(w / 904, h / 575))
    world.scale.set(scale)
  }
  function resize() {
    w = Math.max(1, host.clientWidth)
    h = Math.max(1, host.clientHeight)
    app.renderer.resize(w, h)
    zoom(last?.zone ?? 0)
    veil.clear().rect(0, 0, w, h).fill({ color: 0x10102b, alpha: 0.16 })
    if (last) draw(last, 0, lastAlpha)
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(host)

  function clear() {
    for (const tile of platforms) tile.texture.destroy(true)
    platforms.length = items.length = enemies.length = sparks.length = 0
    for (const sprite of land.removeChildren()) sprite.destroy()
  }

  function place(t: Texture, x: number, y: number, size = 2) {
    const obj = land.addChild(new Sprite(t))
    obj.anchor.set(0.5, 1)
    obj.position.set(x, y)
    obj.scale.set(size)
    return obj
  }
  function build(s: Run) {
    clear()
    zoom(s.zone)
    previous = s.rocks
    void showSky(s.zone)
    camera.reset(s.x, s.y)
    bump = 0
    for (const p of s.rocks) {
      if (p.kind === 'start') {
        if (s.zone === 0 || s.zone === 2) {
          place(gear.pine, 15, 0, 2.7)
          place(gear.pine, 77, 0, 1.8)
        }
        place(gear.flag, 214, p.y, 2.6)
        place(gear.tent, 48, 0, 2.6)
      }
      if (p.kind === 'fork') place(gear.sign, p.x + 46, p.y, 2.35)
      if (p.kind === 'camp') {
        if (s.zone < 4) place(gear.tent, p.x + 41, p.y, 3)
        place(gear.summit, p.x - 7, p.y, 3.8)
      }
      const tile = place(crag(p, s.zone), p.x, p.y)
      tile.anchor.set(0.5, 0)
      tile.y = p.y - 44
      tile.width = p.w
      platforms.push(tile)
    }
    for (const item of s.loot)
      items.push(place(gear[item.kind], item.x, item.y, item.kind === 'gem' ? 1.9 : 2.4))
    const keeper = [gear.boar, gear.wizard, gear.titan, gear.wizard, gear.guard][s.zone]
    for (const m of s.mobs) {
      const t = m.kind === 'boss' ? keeper : m.kind === 'mage' ? gear.wizard : gear[m.kind]
      enemies.push(place(t, m.x, m.y))
    }
  }
  function event(s: Run) {
    if (reduced) return
    const impact = ['kill', 'fall', 'hurt', 'hit'].includes(s.event)
    if (impact) bump = s.event === 'hurt' ? 6 : 2.5
    if (!impact && !['jump', 'dash', 'land', 'gem', 'chest', 'flower'].includes(s.event)) return
    const color = impact
      ? 0xff794a
      : ['flower', 'chest'].includes(s.event)
        ? 0xffdf62
        : s.event === 'gem'
          ? 0xffce36
          : 0xe6fbff
    for (let i = 0; i < (impact ? 14 : 7); i++) {
      sparks.push({
        x: s.eventX,
        y: s.eventY,
        vx: (Math.random() - 0.5) * 140,
        vy: -Math.random() * 124,
        life: 0.17 + Math.random() * 0.22,
        color,
      })
    }
  }

  function draw(s: Run, dt: number, alpha = 1) {
    lastAlpha = alpha
    last = s
    if (previous !== s.rocks) build(s)
    clock += dt
    const view = w / scale,
      depth = h / scale
    const frame = motion.sample(s, alpha)
    const { x, y, xOf, yOf } = frame
    if (frame.snap) camera.reset(x, y)
    const { left, top } = camera.follow(s, frame, view, depth, dt)
    world.position.set(-left * scale + bump * Math.sin(clock * 149), -top * scale)
    bump = Math.max(0, bump - dt * 28)
    sky.scale.set(Math.max(w / sky.texture.width, h / sky.texture.height) * 1.12)
    sky.position.set(w / 2 - (x / s.camp.x - 0.5) * w * 0.1, h / 2 + (y / s.camp.y - 0.5) * h * 0.085)
    ink.clear()
    fx.clear()
    const visible = (x: number) => x >= left - 140 && x < left + view + 140

    for (const p of s.rocks) {
      const tile = platforms[p.id]
      tile.visible =
        p.timer >= 0 &&
        p.x + p.w / 2 >= left &&
        p.x - p.w / 2 <= left + view &&
        p.y > top - 430 &&
        p.y < top + depth + 44
      if (tile.visible && p.jump === 'dash') {
        // Double chevron at the takeoff edge.
        for (const dx of [-11, 0]) {
          const edge = p.x + p.w / 2 - 13 + dx
          ink
            .moveTo(edge, p.y - 22)
            .lineTo(edge + 7, p.y - 16)
            .lineTo(edge, p.y - 10)
            .stroke({ color: 0x17203c, width: 7 })
          ink
            .moveTo(edge, p.y - 22)
            .lineTo(edge + 7, p.y - 16)
            .lineTo(edge, p.y - 10)
            .stroke({ color: 0xffde6d, width: 4 })
        }
      }
      if (p.kind === 'lift') {
        tile.x = xOf(p)
        ink.rect(p.home - p.w / 2 - 36, p.y + 5, p.w + 72, 3).fill({ color: 0x8defff, alpha: 0.4 })
      }
      if (p.kind === 'crack') {
        tile.x = p.x + (p.timer > 0 && !reduced ? Math.sin(clock * 65) * 2 : 0)
        if (p.timer < 0 && visible(p.x))
          ink.rect(p.x - p.w / 2, p.y, p.w, 3).fill({ color: 0xffae64, alpha: 0.4 })
      }
    }
    for (const { x, p, height, warning, kind } of s.traps) {
      if (!visible(x)) continue
      const y = p.y
      const hot = kind === 'vent'
      ink.rect(x - 22, y - 4, 44, 10).fill(0x21142b)
      ink.rect(x - 20, y - 2, 40, 5).fill(warning ? 0xffc241 : 0xa93642)
      if (warning) {
        const lift = reduced ? 0 : Math.sin(clock * 20) * 2
        ink.circle(x, y - 17, 10).fill(0x331422)
        ink
          .rect(x - 2, y - 24 + lift, 4, 8)
          .rect(x - 2, y - 14 + lift, 4, 3)
          .fill(0xffed63)
      }
      if (hot) {
        ink.rect(x - 17, y, 34, 2).fill(0xff8c35)
        if (height > 0) {
          ink.rect(x - 22, y - height, 44, height).fill({ color: 0xff5414, alpha: 0.36 })
          for (let i = -2; i <= 2; i++) {
            const h = height * (reduced ? 1 : 0.92 + 0.08 * Math.sin(clock * 17 + i * 3))
            ink.rect(x + i * 7 - 4, y - h, 8, h).fill(0xff4924)
            ink.rect(x + i * 7 - 3, y - h * 0.85, 6, h * 0.85).fill(0xffac20)
            ink.rect(x + i * 7 - 2, y - h * 0.67, 4, h * 0.67).fill(0xfff89e)
          }
        }
      } else {
        for (let i = -1.5; i < 2; i++) {
          const a = x + i * 10,
            b = y - Math.max(4, height)
          ink.poly([a - 6, y, a, b - 3, a + 6, y]).fill(0x291832)
          ink.poly([a - 4, y, a, b, a + 4, y]).fill(0xff485c)
          ink.poly([a - 4, y, a, b, a + 1, y - 4]).fill(0xfff7dc)
        }
      }
    }
    if (visible(s.camp.x) && s.zone < 4) {
      const x = s.camp.x - 61,
        y = s.camp.y
      ink.circle(x, y - 14, 32).fill({ color: 0xff9827, alpha: 0.18 })
      for (let i = -3; i <= 3; i++) {
        const a = 12 + 9 * Math.sin(clock * 14 + i) + 9 - Math.abs(i) * 3
        ink.rect(x + i * 3, y - a, 4, a).fill(0xff5729)
        ink.rect(x + i * 3, y - a * 0.6, 3, a * 0.6).fill(0xffe786)
      }
      ink.roundRect(x - 14, y - 5, 28, 5, 2).fill(0x74342c)
    }
    s.loot.forEach((v, i) => {
      const obj = items[i]
      obj.x = xOf(v.p)
      obj.visible = !v.taken && visible(v.x)
      if (!obj.visible) return
      if (v.kind === 'gem') {
        obj.y = v.y + (reduced ? 0 : Math.sin(clock * 4 + i) * 3)
        ink.circle(obj.x, obj.y - 8, 15).fill({ color: 0xffca36, alpha: 0.13 })
      } else if (v.kind === 'flower') {
        ink.circle(v.x, v.y - 20, 32 + Math.sin(clock * 4) * 3).fill({ color: 0xffe778, alpha: 0.25 })
      } else {
        const locked = !s.active.bomb && s.mobs.some(m => m.p === v.p && m.hp)
        obj.alpha = locked ? 0.65 : 1
        if (!locked) ink.circle(v.x, v.y - 14, 27).fill({ color: 0xffd645, alpha: 0.15 })
      }
    })
    s.mobs.forEach((m, i) => {
      const obj = enemies[i]
      obj.visible = !!m.hp && visible(m.x)
      if (!obj.visible) return
      const boss = m.kind === 'boss',
        bat = m.kind === 'bat'
      const size = (boss ? 64 : bat ? 23 : m.kind === 'slime' ? 25 : 30) / obj.texture.height
      const factor = reduced
        ? 1
        : bat
          ? 1 + 0.17 * Math.sin(clock * 20)
          : m.kind === 'slime' && m.age % 99 > 84
            ? 0.72
            : 1
      obj.scale.set(size * -m.direction, size * factor)
      const float =
        m.kind === 'mage'
          ? 4 + Math.sin(clock * 4) * 3
          : m.kind === 'turret' || bat
            ? 0
            : Math.abs(Math.sin(clock * 8)) * 2
      obj.position.set(xOf(m), yOf(m) - (reduced ? 0 : float))
      obj.tint =
        m.stun > 6 ? 0xffafb0 : boss ? [0xc8bdff, 0xffd5ff, 0xbbffff, 0xff7432, 0xffcb69][s.zone] : 0xffffff
      if (m.action && !reduced) {
        for (let k = 1; k < 4; k++)
          ink
            .rect(
              m.x - m.direction * (obj.width * 0.46 + 12 * k),
              m.y - 2 - obj.height * k * 0.2,
              -m.direction * 16,
              3,
            )
            .fill({ color: 0xffba70, alpha: 0.75 })
      }
      const x = obj.x,
        y = obj.y - obj.height - 9
      const width = m.kind === 'boss' ? 78 : 30
      ink.roundRect(x - width / 2 - 2, y - 2, width + 4, 8, 2).fill(0x17142f)
      ink.rect(x - width / 2, y, (width * m.hp) / m.max, 4).fill(0xff595e)
      if (m.armoured) {
        const left = x - width / 2 - 13
        const colour = protectedByArmour(m) ? 0x85e8ff : 0xffc475
        ink
          .poly([left - 7, y - 5, left + 7, y - 5, left + 6, y + 5, left, y + 11, left - 6, y + 5])
          .fill(0x10213f)
          .stroke({ color: colour, width: 2 })
        if (m.exposed) {
          ink
            .moveTo(left - 2, y - 5)
            .lineTo(left + 2, y)
            .lineTo(left - 2, y + 3)
            .lineTo(left + 1, y + 9)
            .stroke({ color: colour, width: 2 })
          ink.rect(x - width / 2, y + 7, (width * m.exposed) / exposedTicks, 3).fill(colour)
        } else ink.rect(x - width / 2, y + 7, width, 3).fill(colour)
      }
      if (
        !m.action &&
        m.kind !== 'guard' &&
        m.kind !== 'slime' &&
        m.cooldown <= 25 &&
        Math.abs(m.x - s.x) < (boss ? 380 : 305) &&
        Math.abs(m.y - s.y) < 229
      ) {
        if (protectedByArmour(m)) {
          ink.roundRect(x - width / 2 - 4, y - 4, width + 8, 16, 4).stroke({ color: 0xffe26e, width: 2 })
          for (const sign of [-1, 1]) {
            const edge = x + sign * 22
            ink
              .moveTo(edge, y - 19)
              .lineTo(edge - sign * 8, y - 13)
              .lineTo(edge, y - 7)
              .stroke({ color: 0xffe26e, width: 4 })
          }
        }
        ink.circle(x, y - 13, reduced ? 5 : 5 + Math.sin(clock * 24)).fill(0xff904d)
        ink.circle(x, y - 13, 3).fill(0xffffbf)
      }
    })
    for (const b of s.shots) {
      const bx = xOf(b),
        by = yOf(b)
      if (b.heavy) ink.circle(bx, by, 12).stroke({ color: 0x85e8ff, width: 2 })
      ink.circle(bx, by, 10).fill({ color: 0xff6742, alpha: 0.44 })
      ink.circle(bx, by, 6).fill(0xff4526).circle(bx, by, 3).fill(0xffff93)
    }

    const { facing, active, blast } = s
    if (blast && s.tick - blast.tick < 16) {
      const t = (s.tick - blast.tick + frame.t) / 16
      const color = blast.kind === 'bomb' ? 0xffb94a : 0x74f4ff
      const radius = blastRadius * (reduced ? 1 : Math.sqrt(t))
      fx.circle(blast.x, blast.y, radius).stroke({ width: 4, color, alpha: 1 - t })
      if (!reduced) ink.circle(blast.x, blast.y, radius).fill({ color, alpha: 0.22 * (1 - t) })
    }
    if (active.combo) meter(3, s.hits % 3, 0xff8777, y - 53)
    const hit = s.critical
    crit.visible = !!hit && s.tick - hit.tick < 38
    if (hit && crit.visible) {
      const t = (s.tick - hit.tick + frame.t) / 38
      crit.text = 'КРИТ ' + hit.power
      crit.scale.set(Math.max(1, 0.78 / scale))
      crit.position.set(hit.x, hit.y - (reduced ? 0 : t * 32))
      crit.alpha = Math.min(1, (1 - t) * 3)
    }
    function meter(size: number, pips: number, color: number, top: number) {
      for (let i = 0; i < size; i++) {
        fx.circle(x + (i - (size - 1) / 2) * 7, top, 2.6)
          .fill(i < pips ? color : 0x324161)
          .stroke({ color: 0xffffff, width: 0.7 })
      }
    }
    if (s.gilded)
      fx.circle(x + facing * 18, y - 28, 5)
        .fill(0xffcd39)
        .circle(x + facing * 18, y - 28, 2)
        .fill(0xffffff)
    if (s.lightning)
      fx.moveTo(x - 15, y - 33)
        .lineTo(x - 21, y - 20)
        .lineTo(x - 13, y - 22)
        .lineTo(x - 20, y - 9)
        .stroke({ color: 0x9fffff, width: 3 })
    const stride = s.floor && Math.abs(s.vx) > 1
    const step = frame.step / 7
    if (s.dash) hero.texture = gear.air
    else if (!s.floor) hero.texture = s.vy < -2 ? gear.air : s.vy < 2 ? poses.apex : poses.fall
    else hero.texture = stride ? poses.steps[Math.floor(step) % poses.steps.length] : gear.idle
    const bob = stride && !reduced ? 1 - Math.cos((step * Math.PI * 2) / 3) : 0
    hero.position.set(x, y - bob)
    hero.scale.set(facing * 2.15, 2.15)
    hero.rotation = s.dash ? facing * 0.33 : 0
    hero.alpha = s.hurt && !reduced && s.tick % 10 < 4 ? 0.45 : 1
    ink.ellipse(x, y + 1, 19, 3).fill({ color: 0x120c2e, alpha: s.floor ? 0.53 : 0 })
    for (let i = 0; i < 8; i++) {
      const tx = x - facing * (10 + i * 3),
        ty = y - 19 + Math.sin(i * 0.65 - clock * 8) * 3
      ink.rect(tx, ty, 5, 5).fill(i > 4 ? 0xdc2434 : 0xff6231)
      if (s.dash) ink.rect(x - facing * i * 9 - 9, y - 7 - (i % 3) * 10, 22, 3).fill(0x80faff)
    }
    if (s.shield) fx.circle(x, y - 20, 29).stroke({ color: 0x8befff, width: 2 })
    if (s.slash > 15) {
      const t = (24 - s.slash + frame.t) / 9
      const range = 48 + s.perks.reach * 13
      const angle = (a: number) => (facing > 0 ? a : Math.PI - a)
      const a = angle(-1.32 + t * 2.1)
      const blade = (r: number) => [x + Math.cos(a) * r, y - 17 + Math.sin(a) * r]
      const [x0, y0] = blade(10),
        [x1, y1] = blade(range + 3)
      const color = s.gilded ? 0xffcd39 : 0x70efff
      fx.arc(x, y - 17, range, angle(-1.35), a, facing < 0).stroke({ width: 9, color, alpha: 0.62 })
      if (active.sweep)
        fx.arc(x, y - 17, range, angle(-1.35) + Math.PI, a + Math.PI, facing < 0).stroke({
          width: 7,
          color,
          alpha: 0.62,
        })
      fx.moveTo(x0, y0).lineTo(x1, y1).stroke({ width: 6, color: 0xffffff })
      fx.circle(x0, y0, 5).fill(0xffc044)
    }
    if (!reduced) {
      for (let i = 0; i < 37; i++) {
        const px = left + ((i * 137 + clock * 10 + view - ((left * 0.18) % view)) % view)
        const py = top + ((i * 69 + clock * (12 + (i % 13)) + depth - ((top * 0.18) % depth)) % depth)
        fx.rect(px, py, 2.3, 2.3)
      }
      fx.fill({ color: [0xfffab5, 0xf2aaff, 0xffffff, 0xff963c, 0xc0fbff][s.zone], alpha: 0.72 })
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const a = sparks[i]
      a.life -= dt
      a.x += a.vx * dt
      a.y += a.vy * dt
      a.vy += dt * 310
      if (a.life <= 0) sparks.splice(i, 1)
      else fx.rect(a.x, a.y, 4, 4).fill({ color: a.color, alpha: Math.min(1, a.life * 6) })
    }
    app.render()
  }
  return {
    capture: motion.capture,
    draw,
    event,
    destroy() {
      currentZone = -1
      observer.disconnect()
      clear()
      app.destroy({ removeView: true }, { children: true })
      for (const t of [...Object.values(gear), ...poses.steps, poses.apex, poses.fall]) t.destroy(true)
    },
  }
}
