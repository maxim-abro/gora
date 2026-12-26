import { Sprite, Texture } from 'pixi.js'
import type { Ledge } from '@gora/shared/ascent.mjs'

// Paint at sprite resolution once. Pixi scales the textures with nearest filtering.
export function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  draw(tile.getContext('2d')!)
  const texture = Texture.from(tile, true)
  texture.source.scaleMode = 'nearest'
  return texture
}

export function pixels(rows: string[], palette: Record<string, string>) {
  return paint(rows[0].length, rows.length, ctx => {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (!palette[ch]) return
      ctx.fillStyle = palette[ch]
      ctx.fillRect(x, y, 1, 1)
    }))
  })
}

const coat = {
  k: '#161734', v: '#42355e', r: '#ee3637', m: '#a81736', h: '#ff7652',
  w: '#fffbe6', b: '#4787c5', l: '#5beaff', z: '#234487', o: '#ff901c', y: '#ffdd5f',
}

// The helmet and backpack use the same registration point for every pose.
const jacket = [
    '.......kkk.......',
    '......kwwbk......',
    '......kbybk......',
    '....kkrrrrkk.....',
    '...khhhrrrmrk....',
    '..khrrrrrrrmmk...',
    '..krrmkkkkkkkkk..',
    '..krmkwlllkllwwk.',
    '..kmmkllbbklllbk.',
    '.kkmvkbbbzkbbzzk.',
    'kbbkkvkkkkkkkkk..',
    'klbkkoyyyyyyok...',
    'kbbvkmkoooookk...',
]
const idle = [
  'kbvkrhrkrwrrkrk..',
  'kvvkrmrkmwrrkmk..',
  'kvvkvvkmkmrmkvk..',
  '.kkkkkkkkkkkkk...',
  '....kzzzkzzzk....',
  '...kvvvkkkvvvk...',
  '...kkkkk.kkkkk...',
]
const rising = [
  'kbvkrhrkrwrrkvkk.',
  'kvkvkrmkmwrrkrhk.',
  '.kkrmkkmkmrmkk...',
  '.kvvkzzkkkkkk....',
  '.kkkvkbkvzzkbk...',
  '....kkk..kkkvvk..',
  '..........kkkkk..',
]
export function explorer(flying: boolean) {
  return pixels([...jacket, ...(flying ? rising : idle)], coat)
}

export function travelPoses() {
  const pose = (...legs:string[]) => pixels([...jacket,...legs],coat)
  const run = (a:string,b:string,c:string,d:string,forward:boolean) =>
    pose(forward?'kbvkrhrkrwrrkvkk.':'kbvkrhrkrwrrkrk..',
      forward?'kvkvkrmkmwrrkrhk.':'kvvkrmrkmwrrkmk..',
      forward?'.kkrmkkmkmrmkk...':'kvvkvvkmkmrmkvk..',a,b,c,d)
  const steps=[
    run('...kkzzkkzzzzkk..','..kkzzkk..kzzvk..','.kvvvk....kvvvk..','.kkkkk....kkkkk..',true),
    run('....kzzzkkzzk....','....kvvkkzzk.....','....kkk.kvvvk....','........kkkkk....',true),
    run('....kkzzkzzk.....','....kvvkkzzvk....','....kkk.kvvvk....','........kkkkk....',false),
    run('...kkzzkkzzzzkk..','..kkzzkk..kzzvk..','.kvvvk....kvvvk..','.kkkkk....kkkkk..',false),
    run('....kzzkkzzzk....','....kzzkkvvvk....','....kvvvkkkk.....','....kkkkk........',false),
    run('....kzzkkzzk.....','....kzzvkkvvk....','....kvvvk.kkk....','....kkkkk........',true),
  ]
  const apex = pose('kbvkrhrkrwrrkrhk.','kvkvkrmkmwrrkkk..','.kkrmkkmkmrmkk...',
    '..kvvzzkkzzzzk...','..kkkvvk.kzzvvk..','.....kkk..kkkkk..','.................')
  const fall = pose('kbvkrhrkrwrrkrhk.','kvkkkrmkmwrrkkk..','.kkkvvkmkmrmkk...',
    '....kzzzkzzzk....','....kzzk.kzzk....','...kvvvk.kvvvk...','...kkkkk.kkkkk...')
  return {steps,apex,fall}
}

export function marker(best: boolean) {
  return pixels([
    '.kkk.............',
    '.kyk.............',
    '.kvkkkkkkk...kkk.',
    '.kvkrrrrrkkkkrrk.',
    '.kvkrhhrrrrrrrmk.',
    '.kvkrrrmmmrrrmmk.',
    '.kvkrmmmmmmmmkkk.',
    '.kvkkkkkmmkkk....',
    '.kvk....kk.......',
    ...Array(14).fill('.kvk.............'),
    'kkvkk............',
  ], { ...coat, v: '#decad3', ...(best ? { r: '#ffd448', m: '#f48a26', h: '#ffffb9' } : {}) })
}

export function shelf(p: Ledge) {
  const width = Math.round(p.width / 2)
  const base = !p.level
  const night = Math.floor(p.level / 10) % 2 !== 0
  let seed = p.level + p.x
  const next = (n: number) => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
    return Math.floor(seed / 4294967296 * n)
  }
  const height = base ? 112 : p.camp ? 16 : 20
  const tex = paint(width, height + 10, ctx => {
    function rect(x: number, y: number, w: number, h: number, color: string) {
      ctx.fillStyle = color
      ctx.fillRect(x, y + 10, w, h)
    }
    const ink = '#161833'
    const rock = night ? ['#445282', '#2d325e', '#212244'] : ['#795785', '#4b406a', '#2b2950']
    for (let x = 0; x < width;) {
      const w = 3 + next(6)
      const depth = base ? height : p.camp ? 7 + next(5) : 6 + next(6) + Math.min(7, x, width - x)
      rect(x, 0, w, depth, ink)
      rect(x + 1, 1, w - 1, depth - 3, rock[2])
      rect(x, 4, w - 2, next(Math.max(2, depth - 7)), rock[1])
      rect(x, 4, 1, 1 + next(5), rock[0])
      if (base) {
        for (let y = 8; y < height; y += 6)
          rect(x, y, w - 1, 4 + next(3), y > 32 ? '#171a37' : rock[next(3)])
      }
      x += w
    }
    // A crisp snow lip over a blue shadow and scattered icicles.
    rect(0, 0, width, 5, ink)
    rect(1, 0, width - 2, 4, '#657ad7')
    rect(1, 0, width - 2, 3, '#90daff')
    rect(1, 0, width - 2, 2, '#fffde9')
    for (let x = 2; x < width - 3; x += 3 + next(8)) {
      rect(x, 2, 1 + next(3), 2 + next(2), '#b2ecff')
      if (next(3) === 0) {
        rect(x, 4, 1, 1 + next(5), '#73b0fb')
        rect(x, 3, 1, 3, '#dbfaff')
      }
      if (!next(3)) rect(x, -1, 2 + next(3), 2, '#fffbe8')
    }
    // Scree and alpine scrub stay at the edges of the jumping surface.
    for (const x of [3, width - 9]) {
      if (next(4) === 0) continue
      rect(x, -2, 5, 2, rock[1])
      rect(x + 1, -3, 3, 2, rock[0])
      rect(x + 1, -3, 3, 1, '#deefff')
      rect(x + 5, -1, 2, 1, rock[2])
    }
    if (!p.camp && !next(3)) {
      const x = next(2) ? 5 : width - 8
      for (let y = 0; y < 3; y++) {
        rect(x - y, y * 2 - 7, y * 2 + 1, 2, '#18395a')
        rect(x - y, y * 2 - 7, y + 1, 1, '#53b6bc')
      }
      rect(x, -2, 1, 2, ink)
    }
  })
  const sprite = new Sprite(tex)
  sprite.width = p.width
  sprite.height = tex.height * 2
  sprite.x = p.x - p.width / 2
  sprite.y = -20
  return sprite
}

export function tent() {
  return pixels([
    '..........kk...................',
    '.........kyykkkkkkkkkk.........',
    '........kyyyyyyyyyyyyok........',
    '.......kykyooooooooooook.......',
    '......kykkyyooooooooooook......',
    '.....kykvvkyyooorooooooook.....',
    '....kykvkvkoyyooorooooorook....',
    '...kykvkkkvkoyyooroooooorook...',
    '..kykvkkkkvkroyyoorooooorook...',
    '.kykvkkkkkkvkroyyoroooooorook..',
    'kyovkkkkkkkvkrryyoroooooorook..',
    'kkkvkkkkkkkkvkrroooooooooooook.',
    'kkbkkkkkkkkkkkbbbbbbbbbbbbbbbkk',
    '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
  ], coat)
}

export function guardian() {
  return pixels([
    '..kk........kk..',
    '..kyk......kyk..',
    '..kookkkkkkook..',
    '..krroorroorrk..',
    '.kvrhrrrrrrhrvk.',
    '.kvvvvvvvvvvvvk.',
    'kkvkkkmmmmkkkvkk',
    'kvkkyykkkkyykkvk',
    'kvkkywkkkkwykkvk',
    'kvvkkkkrrkkkkvvk',
    'krrkvmkkkkmvkrrk',
    'kookvvkmmkvvkook',
    '.kkkmmvkkvmmkkk.',
    '...kkk....kkk...',
  ], coat)
}
