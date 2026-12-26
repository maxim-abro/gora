import { Application, Assets, Container, Graphics, Sprite, type Texture } from 'pixi.js'
import { center, enemy, grip, intact, ledge, reach, spacing, width, type Hold, type Run } from '@gora/shared/expedition.mjs'
import { basalt, explorer, guardian, marker, shelf } from './art'

export async function expeditionScene(host: HTMLElement, hot: boolean) {
  const app = new Application()
  const bg = await Assets.load<Texture>(hot ? '/art/ascent-lava.webp' : '/art/ascent-night.webp')
  await app.init({
    preference: ['webgl', 'canvas'], eventMode: 'none', autoStart: false,
    autoDensity: true, resolution: Math.min(2, devicePixelRatio), background: '#0a0c22',
  })
  app.canvas.setAttribute('aria-hidden', 'true')
  host.append(app.canvas)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sky = app.stage.addChild(new Sprite(bg))
  const shade = app.stage.addChild(new Graphics())
  const world = app.stage.addChild(new Container())
  const walls = world.addChild(new Graphics())
  const terrain = world.addChild(new Container())
  const marks = world.addChild(new Graphics())
  const gear = [explorer(false), explorer(true), guardian(), marker(true)]
  const player = world.addChild(new Sprite(gear[0]))
  player.anchor.set(.5, 1)
  const effects = world.addChild(new Graphics())
  const rocks = new Map<number, { group: Container; tile: Sprite; mob?: Sprite }>()
  const particles: { x:number; y:number; vx:number; vy:number; life:number; color:number }[] = []
  let w = 0, h = 0, scale = 1, cam = 0, clock = 0, bump = 0, land = 0
  let previous: Run | undefined

  function resize() {
    w = host.clientWidth
    h = host.clientHeight
    app.renderer.resize(w, h)
    scale = Math.max(.1, Math.min(w / (width + 4), h / 392))
    world.scale.set(scale)
    sky.scale.set(Math.max(w / bg.width, h * 1.12 / bg.height))
    sky.x = (w - sky.width) / 2
    shade.clear().rect(0, 0, w, h).fill({ color: hot ? 0x190c33 : 0x091343, alpha: hot ? .27 : .11 })
    // The side walls mark the actual playable width on wide displays.
    const extra = (w / scale - width) / 2
    walls.clear()
    if (extra <= 0) return
    for (const sign of [-1, 1]) {
      const start = sign < 0 ? 0 : width
      for (let i = -4; i < 38; i++) {
        const y = i * 18
        const lip = 4 + Math.abs((i * 13 + sign * 11) % 18)
        walls.rect(start, y, sign * (extra + 1), 18).fill({ color: 0x0b1027, alpha: .68 })
        walls.rect(start, y, sign * lip, 18).fill(hot ? 0x412244 : 0x233d67)
        walls.rect(start, y, sign * 3, 13).fill(hot ? 0xb4544a : 0x78b5c9)
      }
    }
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  function event(s: Run) {
    if (reduced) return
    if (s.event === 'land') land = .13
    if (['hurt', 'revive', 'hit', 'quake', 'rock'].includes(s.event)) bump = .19
    if (!['land','jump','dash','chest','hook','hit','hurt','revive'].includes(s.event)) return
    const a = s.event === 'hook' ? s.anchor : null
    for (let k = 0; k < (bump ? 18 : 8); k++) {
      particles.push({ x: a?.x ?? s.x, y: a?.y ?? s.y, vx: (Math.random() - .5) * 195,
        vy: 30 + Math.random() * 120, life: .24 + Math.random() * .24,
        color: hot ? (k % 2 ? 0xffae38 : 0xfff0a0) : 0xbfffff })
    }
  }
  function drop(i: number) {
    const entry = rocks.get(i)!
    entry.tile.destroy({ texture: true, textureSource: true })
    entry.group.destroy({ children: true })
    rocks.delete(i)
  }
  function drawTerrain(s: Run, hint: Hold | null) {
    const low = Math.max(0, Math.floor((cam - h / scale * .42) / spacing) - 1)
    const high = Math.ceil((cam + h / scale * .8) / spacing) + 1
    for (const i of rocks.keys()) if (i < low || i > high) drop(i)
    for (let i = low; i <= high; i++) {
      const p = ledge(s, i)
      let entry = rocks.get(i)
      if (!entry) {
        const group = terrain.addChild(new Container())
        const tile = group.addChild(hot ? basalt(p.span, p.kind, i) :
          shelf({ level: i, x: p.x, width: p.span, camp: i === 0, wind: 0 }))
        tile.x = -p.span / 2
        if (p.kind === 'flag' || p.kind === 'boss') {
          const flag = group.addChild(new Sprite(gear[3]))
          flag.position.set(-p.span / 2 + 5, -33)
          flag.scale.set(1.45)
        }
        const mob = p.hp ? group.addChild(new Sprite(gear[2])) : undefined
        mob?.anchor.set(.5, 1)
        entry = { group, tile, mob }
        rocks.set(i, entry)
      }
      const { group, mob } = entry
      const x = center(s, p), y = -p.y
      group.position.set(x, y)
      group.visible = intact(s, p)
      if (!group.visible) continue
      if (p.broken > s.tick && !reduced) group.x += Math.sin(s.tick * 2) * 2
      if (p.chest) {
        marks.roundRect(x-14,y-20,28,20,3).fill(0x291339)
          .rect(x-12,y-18,24,16).fill(0xd85b15).rect(x-12,y-17,24,4).fill(0xffcc45)
          .rect(x-12,y-10,24,3).fill(0x652548).rect(x-3,y-12,6,8).fill(0xffed56)
        const sy = y-28+Math.sin(clock*4)*2
        marks.rect(x-1,sy-4,2,8).rect(x-4,sy-1,8,2).fill(0xfffbab)
      }
      if (mob) {
        mob.visible = p.hp > 0
        mob.x = enemy(s,p) - x
        mob.scale.set(p.kind === 'boss' ? 2.65 : 1.6)
        if (p.hp && p.kind === 'boss') {
          marks.rect(0,y-76,width,4).fill({color:0xff4639,alpha:.6})
          for (let j = 0; j < p.hp; j++) marks.rect(x+mob.x-10+j*12,y-45,9,4).fill(0xffe682)
        }
      }
      if (!hot && !s.anchor && i && p.y > s.y - 16) {
        const a = grip(s, x, p.y)
        if (a?.i === i) {
          const focus = hint?.i === i
          const cx = focus ? hint.x : a.x
          const color = focus ? 0xb6ff50 : 0x69f5ff
          const size = 8 + Math.sin(clock*4)
          marks.circle(cx,y-3,size+2).fill(0x132144).circle(cx,y-3,size).stroke({color,width:2})
            .circle(cx,y-3,3).fill(color)
        }
      }
    }
  }
  function drawHazard(s: Run) {
    const m = s.meteor
    if (!m) return
    const x = m.x, y = -m.y, top = -world.y / scale + 66 / scale
    if (m.warning > 0) {
      effects.rect(x - 15, top, 30, h / scale).fill({ color:0xff3021, alpha:.16 })
        .rect(x - 1, top, 2, h / scale).fill({ color:0xffb661, alpha:.6 })
        .circle(x, top, 12).fill(0xc02e24).circle(x,top,12).stroke({color:0xffef99,width:2})
        .rect(x - 1.5,top - 8,3,10).rect(x - 1.5,top + 4,3,3).fill(0xfff8b1)
    } else {
      effects.poly([x-9,y,x-5,y-37,x,y-23,x+4,y-42,x+10,y]).fill(0xff7621)
        .circle(x,y,13).fill(0xffda58).circle(x,y,10).fill(0x592433)
        .rect(x-6,y-6,9,7).fill(0xc04b31)
    }
  }

  function drawLava(s: Run) {
    const y = -s.lava
    const left = Math.min(0, (width - w / scale) / 2)
    const wide = width - 2 * left
    if (y * scale + world.y > h + 55) return
    for (let i = 0; i < 5; i++) {
      effects.rect(left,y - (i+1)*8,wide,8).fill({color:0xff4309,alpha:.22-i*.041})
    }
    effects.rect(left,y+4,wide,h/scale+70).fill(0xb11829)
    for (let x = left; x < width-left; x+=9) {
      const tip = y + Math.sin(x*.074 + clock*4)*2.6 + Math.sin(x*.17-clock*6)*1.8
      effects.rect(x,tip,9.3,25).fill(0xec3421)
        .rect(x,tip,9.3,11+Math.sin(x+clock*3)*6).fill(0xff7910)
        .rect(x,tip,9.3,4).fill(s.ice ? 0x80faff : 0xffed61)
      if (Math.cos(x+clock*3) > .6) effects.rect(x,tip+20+Math.cos(x)*7,11,3).fill(0xff6314)
    }
    for (let i=0; i<35; i++) {
      const t = (clock * (29+i%7*4)+i*67)%80
      const x = i*113 % width + Math.sin(i+clock)*4
      effects.rect(x,y-t,3,3).fill({ color: i%2 ? 0xff8122 : 0xffec6a, alpha: 1-t/80 })
    }
  }

  function draw(s: Run, dt: number, cursor: {x:number;y:number} | null) {
    if (previous !== s) {
      for (const i of rocks.keys()) drop(i)
      cam = bump = land = 0
      particles.length = 0
      previous = s
    }
    if (!reduced) clock += dt
    land = Math.max(0, land - dt)
    bump = Math.max(0, bump - dt)
    // Keep an upward view for the next hold, but follow catastrophic falls.
    const target = hot ? Math.max(0, Math.min(s.y, s.high * spacing + 32)) : s.y
    cam += (target - cam) * (1 - Math.exp(-dt * (reduced ? 24 : 9)))
    cam = Math.max(0, Math.min(cam, s.y+58), s.y-132)
    const base = h * (h > w ? .695 : .745)
    const shake = bump * Math.sin(s.tick*2) * 17
    world.position.set(Math.round(w/2-width*scale/2+shake),Math.round(base+cam*scale))
    walls.y = -world.y / scale + (cam%54)
    sky.y = (h - sky.height) * (.5 - .45*Math.sin(cam*.0015))
    marks.clear()
    effects.clear()
    const hint = !hot && !s.anchor && cursor ? grip(s, cursor.x, cursor.y) : null
    if (world.y + 200*scale < h) marks.rect(0, 200, width, h/scale).fill(0x171a37)
    drawTerrain(s, hint)
    if (!hot) {
      const suggested = ledge(s, Math.floor(s.y / spacing)+1)
      const point = s.anchor || hint || cursor || suggested
      const dx = point.x - s.x, dy = point.y - s.y - 16
      const len = Math.max(1, Math.hypot(dx, dy))
      const length = s.anchor || hint ? len : Math.min(len, cursor ? reach : 50)
      const x = s.x + dx / len * length, y = -s.y - 16 - dy / len * length
      const px = dy / len, py = dx / len
      const line = (thick: number, color: number) => marks.moveTo(s.x,-s.y-16)
        .lineTo(x,y).stroke({ width:thick, color })
      line(5,0x141328)
      line(2.4,s.anchor ? 0xffb93f : 0xadd7ec)
      const head = (width: number, color: number) => effects.moveTo(x-px*10,y-py*10).lineTo(x,y)
        .lineTo(x+px*10,y+py*10).lineTo(x+px*11-dx/len*5,y+py*11+dy/len*5).stroke({width,color})
      head(6,0x17203d)
      head(3,s.anchor ? 0xffc662 : 0xebfdff)
      if (s.anchor) effects.circle(x,y,4).fill(0xfff097)
    }
    const flying = s.floor < 0
    const run = !flying && Math.abs(s.vx)>50
    player.texture = gear[flying || (run && s.tick % 12 >= 6) ? 1 : 0]
    const facing = s.anchor ? (s.anchor.x < s.x ? -1 : 1) : s.facing
    const size = 1.8
    player.scale.set(facing*size,size*(1-.18*Math.sin(land*24)))
    player.position.set(s.x, -s.y - (!flying && Math.sin(clock*(run?22:4))>0?1:0))
    player.rotation = s.dash ? facing*.45 : Math.min(.25, Math.max(-.25, s.vx*.00045))
    player.alpha = s.invincible && s.tick%6 < 3 ? .55 : 1
    for (let i=0; i<11; i++) {
      const x = s.x-facing*(7+i*(s.dash?4:2)), y = -s.y-15 + Math.sin(clock*10-.5*i)*i*.25 - (flying?i*.42:0)
      marks.rect(x-1,y-1,4,6).fill(0x612439).rect(x,y,2,4).fill(i%3 ? 0xff832a : 0xffea66)
    }
    if (s.shields) effects.circle(s.x,-s.y-17,24).stroke({width:1.75,color:0x79ffea,alpha:.9})
    if (s.dash) {
      for (let i=0; i<5; i++) marks.rect(s.x-facing*6,-s.y-5-i*5,-facing*(43+12*(i%3)),2).fill(0xfff68b)
    }
    for (let i=particles.length-1;i>=0;i--) {
      const p = particles[i]
      p.life -= dt
      if (p.life<=0) { particles.splice(i,1); continue }
      p.x += p.vx*dt
      p.vy -= 410*dt
      p.y += p.vy*dt
      effects.rect(p.x,-p.y,3,3).fill({color:p.color,alpha:Math.min(1,p.life*6)})
    }
    if (hot) { drawHazard(s); drawLava(s) }
    else if (!reduced) {
      for (let i=0; i<60;i++) {
        const x = (i*97+clock*10)%width
        const y = (i*51+clock*(12+i%13)+cam*.6)%(h/scale)
        effects.rect(x, y-world.y/scale, 1.8, 1.8)
      }
      effects.fill({color:0xfaffff,alpha:.68})
    }
    app.render()
  }
  return {
    draw, event,
    toWorld(x: number, y: number) {
      const box = host.getBoundingClientRect()
      return { x: (x-box.left-world.x)/scale, y: (world.y+box.top-y)/scale }
    },
    unit: () => scale,
    destroy() {
      observer.disconnect()
      for (const i of rocks.keys()) drop(i)
      app.destroy({ removeView:true }, { children:true })
      gear.forEach(texture => texture.destroy(true))
    },
  }
}
