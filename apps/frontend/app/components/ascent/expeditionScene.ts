import { Application, Assets, Container, Graphics, Sprite, type Texture } from 'pixi.js'
import type { Run } from '@gora/shared/expedition.mjs'
import { explorer, guardian, marker, tent } from './art'
import { crag, equipment } from './trailArt'

const backgrounds = ['ascent-forest', 'ascent-mine', 'ascent', 'ascent-lava', 'ascent-night']

export async function expeditionScene(host: HTMLElement) {
  const app = new Application()
  const skies = await Promise.all(backgrounds.map(name => Assets.load<Texture>('/art/' + name + '.webp')))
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
  const sky = app.stage.addChild(new Sprite(skies[0]))
  sky.anchor.set(0.5)
  const veil = app.stage.addChild(new Graphics())
  const world = app.stage.addChild(new Container())
  const land = world.addChild(new Container())
  const ink = world.addChild(new Graphics())
  const gear = {
    ...equipment(),
    idle: explorer(false),
    air: explorer(true),
    guard: guardian(),
    flag: marker(false),
    summit: marker(true),
    tent: tent(),
  }
  const hero = world.addChild(new Sprite(gear.idle))
  hero.anchor.set(0.5, 1)
  const fx = world.addChild(new Graphics())
  const platforms: Sprite[] = [],
    items: Sprite[] = [],
    enemies: Sprite[] = []
  const sparks: { x: number; y: number; vx: number; vy: number; life: number; color: number }[] = []
  let w = 0,
    h = 0,
    scale = 1,
    camX = 0,
    camY = 0,
    look = 0.36,
    clock = 0,
    bump = 0
  let last: Run | undefined, previous: Run['rocks'] | undefined

  function resize() {
    w = Math.max(1, host.clientWidth)
    h = Math.max(1, host.clientHeight)
    app.renderer.resize(w, h)
    scale = Math.min(w / 516, h / 410, Math.max(w / 904, h / 575))
    world.scale.set(scale)
    veil.clear().rect(0, 0, w, h).fill({ color: 0x10102b, alpha: 0.16 })
    if (last) draw(last, 0)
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
    previous = s.rocks
    sky.texture = skies[s.zone]
    look = 0.36
    camX = s.x
    camY = s.y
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
    for (const m of s.mobs) enemies.push(place(m.kind === 'mage' ? gear.wizard : gear.guard, m.x, m.y))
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
          ? 0x71ffff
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

  function draw(s: Run, dt: number) {
    last = s
    if (previous !== s.rocks) build(s)
    clock += dt
    const view = w / scale,
      depth = h / scale
    // Follow the ledges rather than oscillating with every jump.
    const blend = 1 - Math.exp(-dt * 9)
    camX += (s.x - camX) * blend
    const foot = s.floor?.y ?? Math.min(s.safe.y, s.y + 115)
    camY += (foot - camY) * blend
    if (s.vx) look += ((s.vx < 0 ? 0.58 : 0.36) - look) * (1 - Math.exp(-dt * 2.7))
    const left = Math.max(0, Math.min(s.camp.x + 130 - view, camX - view * look))
    const top = Math.max(
      s.y - depth * 0.86,
      Math.min(s.y - depth * 0.24, camY - depth * (depth > view ? 0.59 : 0.65)),
    )
    world.position.set(Math.round(-left * scale + bump * Math.sin(clock * 149)), Math.round(-top * scale))
    bump = Math.max(0, bump - dt * 28)
    sky.scale.set(Math.max(w / sky.texture.width, h / sky.texture.height) * 1.12)
    sky.position.set(w / 2 - (s.x / s.camp.x - 0.5) * w * 0.1, h / 2 + (s.y / s.camp.y - 0.5) * h * 0.085)
    ink.clear()
    fx.clear()
    const visible = (x: number) => x >= left - 140 && x < left + view + 140

    for (const p of s.rocks) {
      const tile = platforms[p.id]
      tile.visible = p.timer >= 0
      if (p.kind === 'crack') {
        tile.x = p.x + (p.timer > 0 && !reduced ? Math.sin(clock * 65) * 2 : 0)
        if (!tile.visible && visible(p.x))
          ink.rect(p.x - p.w / 2, p.y, p.w, 3).fill({ color: 0xffae64, alpha: 0.4 })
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
      obj.visible = !v.taken && visible(v.x)
      if (!obj.visible) return
      if (v.kind === 'gem') {
        obj.y = v.y + (reduced ? 0 : Math.sin(clock * 4 + i) * 3)
        ink.circle(v.x, obj.y - 8, 15).fill({ color: 0x5dfbff, alpha: 0.13 })
      } else if (v.kind === 'flower') {
        ink.circle(v.x, v.y - 20, 32 + Math.sin(clock * 4) * 3).fill({ color: 0xffe778, alpha: 0.25 })
      } else {
        const locked = s.mobs.some(m => m.p === v.p && m.hp)
        obj.alpha = locked ? 0.65 : 1
        if (!locked) ink.circle(v.x, v.y - 14, 27).fill({ color: 0xffd645, alpha: 0.15 })
      }
    })
    s.mobs.forEach((m, i) => {
      const obj = enemies[i]
      obj.visible = !!m.hp && visible(m.x)
      if (!obj.visible) return
      const size = m.kind === 'boss' ? 4.9 : 2.1
      obj.scale.set(size * -m.direction, size)
      obj.position.set(
        m.x,
        m.y - (m.kind === 'mage' ? 4 + Math.sin(clock * 4) * 3 : Math.abs(Math.sin(clock * 8)) * 2),
      )
      obj.tint = m.stun > 6 ? 0xffafb0 : 0xffffff
      const x = m.x,
        y = obj.y - obj.height - 9
      const width = m.kind === 'boss' ? 78 : 30
      ink.roundRect(x - width / 2 - 2, y - 2, width + 4, 8, 2).fill(0x17142f)
      ink.rect(x - width / 2, y, (width * m.hp) / m.max, 4).fill(0xff595e)
      if (m.kind !== 'guard' && m.cooldown < 28) {
        ink.circle(x, y - 13, 5 + Math.sin(clock * 24)).fill(0xff904d)
        ink.circle(x, y - 13, 3).fill(0xffffbf)
      }
    })
    for (const b of s.shots) {
      ink.circle(b.x, b.y, 10).fill({ color: 0xff6742, alpha: 0.44 })
      ink.circle(b.x, b.y, 6).fill(0xff4526).circle(b.x, b.y, 3).fill(0xffff93)
    }

    const { x, y, facing } = s
    const stride = s.floor && Math.abs(s.vx) > 1
    hero.texture = !s.floor || (stride && Math.cos(clock * 23) > 0) ? gear.air : gear.idle
    hero.position.set(x, y - (stride ? Math.abs(Math.sin(clock * 13)) * 3 : 0))
    hero.scale.set(facing * 2.15, 2.15 + (s.floor?.id === 0 ? Math.sin(clock * 3) * 0.035 : 0))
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
    if (s.slash > 11) {
      const t = (20 - s.slash) / 8
      const angle = (a: number) => (facing > 0 ? a : Math.PI - a)
      const a = angle(-1.32 + t * 2.1)
      const blade = (r: number) => [x + Math.cos(a) * r, y - 17 + Math.sin(a) * r]
      const [x0, y0] = blade(10),
        [x1, y1] = blade(52)
      fx.arc(x, y - 17, 49, angle(-1.35), a, facing < 0).stroke({ width: 9, color: 0x70efff, alpha: 0.62 })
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
    draw,
    event,
    destroy() {
      observer.disconnect()
      clear()
      app.destroy({ removeView: true }, { children: true })
      Object.values(gear).forEach(texture => texture.destroy(true))
    },
  }
}
