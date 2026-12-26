import { paint, pixels } from './art'
import type { Rock } from '@gora/shared/expedition.mjs'

const terrain = [
  ['#cbff78', '#80cc42', '#378d42', '#214e41', '#514458', '#362e46', '#211d35'],
  ['#ffe2ff', '#ce89ff', '#9962dd', '#64478a', '#624e8f', '#423564', '#251e42'],
  ['#fbffff', '#b1eeff', '#659ad9', '#394b7e', '#6b80b3', '#3d4979', '#22234b'],
  ['#fff19c', '#ffab42', '#ed5038', '#842b38', '#774152', '#472639', '#26192e'],
  ['#d4ffff', '#67e7ff', '#3496e9', '#394c92', '#5360ad', '#2e3370', '#171b48'],
]

export function crag(p: Rock, zone: number) {
  const w = Math.round(p.w / 2)
  const base = p.kind === 'start' || p.kind === 'arena' || p.kind === 'camp'
  const h = base ? 192 : 45
  const colors = terrain[zone]
  const ink = '#100f27'
  let n = (p.x + 201 * zone) | 0
  const next = (max: number) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return Math.floor((n / 4294967296) * max)
  }
  return paint(w, h + 22, ctx => {
    const rect = (x: number, y: number, a: number, b: number, c: string) => {
      ctx.fillStyle = c
      ctx.fillRect(x, y + 22, a, b)
    }
    if (p.kind === 'lift') {
      rect(0, -1, w, 10, ink)
      rect(2, 0, w - 4, 7, '#386288')
      rect(2, 0, w - 4, 2, '#9bffef')
      for (let x = 3; x < w - 3; x += 7) rect(x, 4, 3, 2, '#1c3556')
      for (const d of [-1, 1]) {
        for (let i = 0; i < 4; i++) rect(w / 2 + d * (8 - i), 2 + i, 2, 2, '#7effee')
        rect(w / 2 + d * 14 - 4, 8, 8, 4, ink)
        rect(w / 2 + d * 14 - 2, 9, 4, 2, '#58ddff')
      }
      return
    }
    for (let x = 1; x < w - 1;) {
      const width = Math.min(5 + next(9), w - x)
      const depth = base ? h : 10 + next(9) + Math.min(10, x, w - x)
      rect(x - 1, 1, width + 1, depth, ink)
      rect(x, 4, width - 1, depth - 5, colors[6])
      rect(x, 4, width - 2, depth * 0.62, colors[5])
      rect(x, 4, 2, 6 + next(6), colors[4])
      for (let y = 11; y < depth - 4; y += 6) {
        const c = y > 30 ? ink : colors[5 + next(2)]
        rect(x + 1, y, width - 2, 3 + next(6), c)
        if (next(3) === 0) rect(x, y - 1, 2 + next(4), 1, colors[4])
      }
      if (!base && next(3) === 0) {
        for (let i = 0; i < 5; i++) {
          rect(x + i, depth + i * 3, 2, 4, colors[3])
          rect(x + i - 1, depth + i * 3, 2, 2, colors[2])
        }
      }
      x += width
    }
    rect(0, -1, w, 7, ink)
    rect(1, 0, w - 2, 5, colors[3])
    for (let x = 1; x < w - 2; x += 3) {
      const drop = next(4)
      rect(x, 1, 3, 3 + drop, colors[3])
      rect(x, 1, 3, 2 + next(3), colors[2])
      rect(x, 0, 3, 1 + next(3), colors[1])
      rect(x, 0, 3, 1, colors[0])
      if (zone === 0 && next(4) === 0) {
        rect(x, -1, 3, 2, colors[1])
        rect(x + 1, -2, 1, 2, colors[0])
      }
      if (x > 6 && x < w - 5 && next(11) === 0) {
        if (zone === 0) {
          rect(x, -5, 1, 5, colors[3])
          rect(x - 1, -6, 3, 2, next(2) ? '#fff7cf' : '#ffaf3d')
          rect(x + 1, -3, 2, 1, colors[1])
        } else {
          const size = next(5) + 2
          rect(x, -size, 3, size, colors[2])
          rect(x, -size, 1, size, colors[1])
          rect(x + 1, -size - 2, 1, 3, colors[0])
        }
      }
    }
    if (p.kind === 'ice') {
      rect(0, -3, w, 10, '#2d73aa')
      rect(0, -2, w, 6, '#64d6ff')
      rect(0, -2, w, 2, '#fbffff')
      for (let x = 2; x < w - 6; x += 8 + next(10)) {
        rect(x, 4, 3, 6 + next(8), '#8aecff')
        rect(x, 4, 1, 6, '#f5feff')
        for (let i = 0; i < 4; i++) rect(x + 5 - i, i, 2, 1, '#c7ffff')
      }
    }
    // A fractured lip remains visible until the shelf gives way.
    if (p.kind === 'crack') {
      rect(0, 0, w, 3, '#ffb75a')
      for (let x = 6; x < w; x += 11) {
        rect(x, 0, 2, 4, ink)
        rect(x - 2, 3, 3, 2, ink)
        rect(x - 2, 5, 1, 4, ink)
      }
    }
  })
}

const palette = {
  k: '#14132a',
  w: '#fffbdc',
  c: '#56f4ff',
  b: '#2caeda',
  d: '#2753a1',
  o: '#db6436',
  y: '#ffce55',
  r: '#a53d33',
  a: '#59324a',
  l: '#c09169',
  t: '#854b39',
  v: '#8452d6',
  p: '#fa93ff',
}
export function equipment() {
  const gem = pixels(
    [
      '..kkkkk..',
      '.kwyyyok.',
      'kwyyooook',
      'kyoywyaok',
      'kyoyyyaok',
      'kyoyyyaok',
      'kyoaaaook',
      '.kyoorok.',
      '..kkkkk..',
    ],
    palette,
  )
  const flower = pixels(
    [
      '.......kkk.......',
      '...kk..kwk..kk...',
      '..kwwkkwwwkkwwk..',
      '..kcwwwcccwwwck..',
      '...kcwwwwwwwck...',
      '.kkkwwkoyokwwkkk.',
      'kwwwcwkyyykwcwwwk',
      '.kkkwwkoyokwwkkk.',
      '...kccwwwwwcck...',
      '..kwwkkwcwkkwwk..',
      '..kkk.kkwkk.kkk..',
      '.......kgk.......',
      '....kk.kgk.kk....',
      '...kggkkgkkggk...',
      '....kggkgkggk....',
      '.....kkkgkkk.....',
    ],
    { ...palette, g: '#7de761' },
  )
  const chest = pixels(
    [
      '..kkkkkkkkkkkk..',
      '.kyyyyyyyyyyyyk.',
      'kyltooooooootlyk',
      'kyltooooooootlyk',
      'kyyyyyyyyyyyyyyk',
      'kkkkkkywwykkkkkk',
      'kyoaakykkykaaoyk',
      'kyoaakyyyykaaoyk',
      'kyoaaakkkkaaaoyk',
      'kyrroooooooorryk',
      'koyyyyyyyyyyyyok',
      '.kkkkkkkkkkkkkk.',
    ],
    palette,
  )
  const sign = pixels(
    [
      '...........kkk.....',
      '.kkkkkkkkkkyywk....',
      'klllllllyyyyyywk...',
      'kttttttttttyywk....',
      '.kkkkkkkkkkywk.....',
      '......ktlk.kk......',
      '......ktlk..kkk....',
      '.....kkkkkkkylwk...',
      '....klllllyyyyywk..',
      '....ktttttttylwk...',
      '.....kkkkkkkywk....',
      '......ktlk..kk.....',
      '......ktlk.........',
      '......ktlk.........',
      '......ktlk.........',
      '.....kkttkk........',
    ],
    palette,
  )
  const wizard = pixels(
    [
      '.......kkk.......',
      '......kpvvkk.....',
      '.....kpvvavk.....',
      '....kpvvvaaak....',
      '...kpvvvvvaaak...',
      '..kkwwwwyyyyykk..',
      '.kvvvvvvvvvvaaak.',
      'kkkkkkkkkkkkkkkkk',
      '..kakcckkkkcckak.',
      '..kvkcckkkkcckvk.',
      '...kvkkkkkkkkvk..',
      '.kkavywwwwyyvakk.',
      'kpkkavvvyyvvakkpk',
      'kvkkavvvyyvvakkvk',
      '.kkavvvvyyvvvakk.',
      '..kavvvvyyvvvvak.',
      '.kaaaaaayyaaavaak',
      'kkkkkkkkkkkkkkkkk',
    ],
    palette,
  )
  const pine = paint(40, 70, c => {
    c.fillStyle = '#19273b'
    c.fillRect(18, 30, 4, 40)
    for (let i = 0; i < 6; i++) {
      for (let r = 0; r < 13 + i; r++) {
        const w = Math.round((r + 1) * (0.46 + i * 0.12))
        c.fillStyle = r > 10 ? '#12223c' : '#183953'
        c.fillRect(20 - w, i * 8 + r, w * 2, 4)
        c.fillStyle = r > 10 ? '#175059' : '#207069'
        c.fillRect(20 - w, i * 8 + r, w, 2)
        c.fillStyle = '#3a9981'
        c.fillRect(20 - w, i * 8 + r, 2, 1)
      }
    }
  })
  return { gem, flower, chest, sign, wizard, pine }
}

// Left-facing silhouettes. Horns, ears and the copper barrel distinguish threats in motion.
export function beasts() {
  const sprite = (rows: string[], colors: Record<string, string> = {}) =>
    pixels(rows, { ...palette, ...colors })
  const boar = sprite([
    '.......kk..kk.k.....',
    '....kkktlkkklklk....',
    '....ktltlolllltk....',
    '...ktttoltttttttkk..',
    '..ktttttttaatttttk.k',
    '..kaaywkaaataatttkkk',
    '.kkkakkrawwaaaaatk..',
    'koorraaawwkaaaaaak..',
    'kkrkrkkwwkaaaaakak..',
    '.kkkkkkkkkakkkkakk..',
    '.....kttkak..ktkak..',
    '.....kkk.kk..kk.kk..',
  ])
  const bat = sprite([
    '.kkk.............kkk.',
    'kvvvkk.k.....k.kkvvvk',
    'kvppvvkkk...kkkvvppvk',
    'kapppvkvvkkkvvkvpppak',
    'kavvvaavvvaavvaavvvak',
    '.kvaakkyykkkyykkaavk.',
    '.kaakkkyykkkyykkkaak.',
    '..kk..kvaaaaavk..kk..',
    '...k...kwwawwk...k...',
    '........kkkkk........',
  ])
  const slime = sprite(
    [
      '......kkkkk.....',
      '....kkgwwggkk...',
      '...kgwwggggggk..',
      '..kgwgggggggggk.',
      '..kgggggggggggk.',
      '.kgkkggkkggggqk.',
      '.kgykggykgggqqk.',
      'kggggggggggqqqqk',
      'kgqgggqqggqqqqqk',
      'kqqqqqqqqqqqqqdk',
      '.kkkddddddddkkk.',
      '....kkkkkkkk....',
    ],
    { g: '#aeff56', q: '#35cb90', y: '#24132d' },
  )
  const turret = sprite([
    '.......kkkkk....',
    '......kywwoyk...',
    '..kkkkkyoorok...',
    '.kwwwwkkrrrrkk..',
    'kyooyyyyyyyookk.',
    'kykkorrorrroork.',
    'kykkorrorrroork.',
    'kyooyyyyyyyookk.',
    '.kkkkkkaaaakk...',
    '.....ktollltk...',
    '....kyltaaatlk..',
    '...kaakkttkkakk.',
    '..kyyoooooorrrok',
    '..kkkkkkkkkkkkkk',
  ])
  const titan = sprite([
    'k.......kk.......k',
    'kk....kkwwkk....kk',
    'kck.kkwccccwkk.kck',
    'kbkkwccccccccwkkbk',
    '.kdbbbccccbbbbbdk.',
    '..kdkkdcccbdkkdk..',
    '..kkyykkbkkkyykk..',
    '..kdkkkbbbdkkkdk..',
    '.kkbddcwwccddbkkk.',
    'kwwkkdbccbdkkkwwk.',
    'kcccbkdddddkbcccbk',
    'kbbbdkkbbdkkdbbbdk',
    'kdddkbcwwccbkddddk',
    '.kkkdbbccbbbdkkkk.',
    '....kcbbkkbbck....',
    '...kbbbdkkdbbbk...',
    '...kkkkk..kkkkk...',
  ])
  return { boar, bat, slime, turret, titan }
}
