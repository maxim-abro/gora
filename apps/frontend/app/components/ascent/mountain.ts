import { Application, Assets, Container, Graphics, Sprite, type Texture } from 'pixi.js'
import { position, rise, type Flight, type Landing, type Route } from '@gora/shared/ascent.mjs'
import { explorer, marker, shelf, tent } from './art'

export type Frame = {
  ledge: Route
  feet: Landing
  flight?: Flight
  elapsed: number
  direction: number
  preview?: Flight
  tutorial: boolean
  best: number
}

export async function mountain(host: HTMLElement) {
  const app = new Application()
  const [day, night] = await Promise.all([
    Assets.load<Texture>('/art/ascent.webp'),
    Assets.load<Texture>('/art/ascent-night.webp'),
  ])
  await app.init({
    preference: ['webgl', 'canvas'], autoStart: false, resolution: Math.min(2, devicePixelRatio),
    background: '#314b79', antialias: false, autoDensity: true, eventMode: 'none',
  })
  const canvas = app.canvas
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const skies = [day, night].map(texture => app.stage.addChild(new Sprite(texture)))
  const world = app.stage.addChild(new Container())
  const platforms = world.addChild(new Container())
  const sprites = new Map<number, Sprite>()
  const textures = [explorer(false), explorer(true), marker(false), marker(true), tent()]
  const shelter = world.addChild(new Sprite(textures[4]))
  shelter.anchor.set(0, 1)
  shelter.scale.set(2)
  const fire = world.addChild(new Graphics())
  const camp = world.addChild(new Sprite(textures[2]))
  const record = world.addChild(new Sprite(textures[3]))
  for (const flag of [camp, record]) {
    flag.anchor.set(0, 1)
    flag.scale.set(1.7)
  }
  const flakes = app.stage.addChild(new Graphics())
  const dust = world.addChild(new Graphics())
  const path = world.addChild(new Graphics())
  const scarf = world.addChild(new Graphics())
  const player = world.addChild(new Sprite(textures[0]))
  player.anchor.set(.5, 1)
  let width = 1, height = 1, scale = 1
  let camera = 0, clock = 0, landed = 1
  let drift = 0
  let previous: Route | undefined
  let previousFlight = false

  function resize() {
    width = Math.max(1, host.clientWidth)
    height = Math.max(1, host.clientHeight)
    app.renderer.resize(width, height)
    scale = Math.min(width / 410, height / 366)
    world.scale.set(scale)
    for (const sky of skies) {
      sky.scale.set(Math.max(width / sky.texture.width, height * 1.09 / sky.texture.height))
      sky.x = (width - sky.width) / 2
    }
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  function terrain(ledge: Route, best: number) {
    const low = Math.max(0, Math.floor((camera - height / scale * .25) / rise) - 1)
    const high = Math.ceil((camera + height / scale * .8) / rise) + 1
    for (const [level, sprite] of sprites) {
      if (level < low || level > high || previous !== ledge) {
        sprite.destroy({ texture: true, textureSource: true })
        sprites.delete(level)
      }
    }
    for (let i = low; i <= high; i++) {
      if (sprites.has(i)) continue
      const sprite = shelf(ledge(i))
      sprite.y -= i * rise
      platforms.addChild(sprite)
      sprites.set(i, sprite)
    }
    const base = Math.floor((camera + rise * 2) / (rise * 10)) * 10
    camp.position.set(33, -base * rise)
    shelter.position.set(320, -base * rise)
    fire.position.set(297, -base * rise)
    const flicker = reduced ? 0 : Math.round(Math.sin(clock * 10) * 2)
    fire.clear().circle(0, -6, 12 + flicker).fill({ color: 0xff9a27, alpha: .2 })
      .rect(-7, -4, 14, 4).fill(0x282039)
      .rect(-5, -12, 9, 9).rect(-2, -16 + flicker, 3, 5).fill(0xff5726)
      .rect(-3, -9, 5, 6).rect(-1, -12 - flicker, 2, 4).fill(0xffdc49)
      .rect(-1, -7, 2, 4).fill(0xfffad6)
    record.visible = best > 0 && best >= low && best <= high
    if (record.visible) {
      const p = ledge(best)
      record.position.set(p.x + p.width / 2 - 24, -best * rise)
    }
  }

  function draw(dt: number, frame: Frame) {
    const { ledge, feet, flight, elapsed, preview, tutorial, best, direction } = frame
    const point = flight ? position(flight, elapsed) : { x: feet.x, y: feet.level * rise }
    const windy = ledge(feet.level).wind
    if (previous !== ledge) {
      camera = 0
      previousFlight = false
    }
    // Ignore most of the arc, then ease towards the new floor. Follow long falls closely.
    const target = flight ? Math.min(point.y, flight.y + rise) : point.y
    camera += (target - camera) * (1 - Math.exp(-dt * (reduced ? 24 : 9)))
    camera = Math.min(point.y + 42, camera)
    world.position.set(Math.round(width * .5 - 200 * scale), Math.round(height * .74 + camera * scale))
    terrain(ledge, best)
    previous = ledge
    clock += dt
    if (previousFlight && !flight) landed = 0
    previousFlight = !!flight
    landed += dt
    const phase = camera / (rise * 10)
    const darkness = (1 - Math.cos(Math.PI * phase)) / 2
    skies[1].alpha = darkness
    skies[0].visible = darkness < .999
    for (const sky of skies) {
      sky.y = (height - sky.height) * (.58 - .36 * Math.sin(phase * 2))
    }

    // Only the active trajectory is drawn. No interaction is bound to the sprites.
    path.clear()
    if (preview) {
      const limit = tutorial || feet.level < 5 ? preview.duration : Math.min(preview.duration, feet.level < 10 ? .62 : .46)
      const good = preview.to.level > feet.level
      const end = Math.min(.98, limit)
      for (let t = .1; t < end - .035; t += .058) {
        const { x, y } = position(preview, t)
        const r = tutorial ? 2 : 2.45
        path.circle(x, -y - 10 * (1 - t / end), r + 1.1).fill({ color: 0x142141, alpha: .8 })
        path.circle(x, -y - 10 * (1 - t / end), r).fill(tutorial ? 0xfff9d6 : 0xffffff)
      }
      if (good && limit === preview.duration) {
        const { x, level } = preview.to
        const y = -level * rise - 5
        const radius = reduced ? 6 : 6 + Math.sin(clock * 5)
        path.circle(x, y, radius + 1.5).stroke({ width: 3, color: 0x102e42 })
        path.circle(x, y, radius).stroke({ width: 2.6, color: 0xaaff55 })
        path.circle(x, y, 2).fill(0x102e42)
      }
    }
    dust.clear()
    if (!reduced && landed < .33 && !flight) {
      for (let i = 0; i < 10; i++) {
        const x = point.x + (i % 2 ? 1 : -1) * (3 + landed * (28 + 7 * i))
        dust.rect(x, -point.y - Math.sin(landed * 9.5) * (i + 3), 3, 3)
      }
      dust.fill({ color: 0xe7fbff, alpha: 1 - landed * 3 })
    }
    const crouch = !flight && preview && !tutorial
    const size = 1.95
    const squash = crouch ? .82 : !reduced && landed < .16 ? 1 - Math.sin(landed * 19.6) * .17 : 1
    player.texture = textures[flight ? 1 : 0]
    player.scale.set(direction * size, size * squash)
    const bob = !reduced && !flight && Math.sin(clock * 3) > .25 ? 1 : 0
    player.position.set(point.x, -point.y - (flight ? 0 : bob))
    scarf.clear()
    for (let i = 0; i < 10; i++) {
      const flutter = reduced ? 0 : Math.sin(clock * 8 - i * .55) * i * .28
      const x = point.x - direction * (5 + i * 2)
      const y = -point.y - 17 * squash + flutter + (flight ? -i * .45 : i * .25)
      scarf.rect(x - 1, y - 1, 3, 7).fill(0x562342).rect(x, y, 2, 5).fill(i % 4 ? 0xff9621 : 0xffdd59)
    }
    flakes.clear()
    if (!reduced) {
      drift += dt * (windy * 1.65 + 9)
      for (let i = 0; i < 58; i++) {
        const x = ((i * 197 + drift + Math.sin(clock * .8 + i) * 11) % width + width) % width
        const y = (i * 131 + clock * (9 + i % 19) + camera * .27) % height
        flakes.rect(x, y, 1.5 + i % 2, 1.5 + i % 2)
      }
      flakes.fill({ color: 0xffffff, alpha: .68 })
    }
    app.render()
  }
  return {
    draw,
    destroy() {
      observer.disconnect()
      for (const sprite of sprites.values()) sprite.destroy({ texture: true, textureSource: true })
      app.destroy({ removeView: true }, { children: true })
      for (const texture of textures) texture.destroy(true)
    },
  }
}
