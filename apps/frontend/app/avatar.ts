// Fixed 24 × 24 sprite layers. A dot leaves the previous layer visible.
export const avatarSize = 24
const skins = [
  ['#ffe2bd', '#f4ab87', '#ff9282'], ['#ffc998', '#e58a68', '#ff857d'],
  ['#efa572', '#be6148', '#e67158'], ['#c97e55', '#974741', '#d75750'],
  ['#99553e', '#73333b', '#c6524c'], ['#f9d4b8', '#e59c84', '#fc888e'],
]
const hair = [
  ['#27233f', '#3d3956', '#625a7b'], ['#3b2030', '#733d37', '#b86b46'],
  ['#8c4334', '#e68430', '#ffda68'], ['#48204a', '#b93665', '#ff7995'],
  ['#291e51', '#6c45bc', '#b08aff'], ['#182849', '#185782', '#38bdce'],
  ['#5b5479', '#b4b1ce', '#fff6e3'], ['#7b2438', '#de4730', '#ff9d49'],
  ['#18374b', '#148b84', '#56edbf'], ['#3e2d64', '#dc75bd', '#ffbbd9'],
]
const outfits = [
  ['#422575', '#8d51df', '#c894ff'], ['#145668', '#16b9a2', '#75ffca'],
  ['#8f214f', '#ee4168', '#ff92a0'], ['#244391', '#388deb', '#86dcff'],
  ['#a34430', '#ff922e', '#ffea75'], ['#285634', '#74ca45', '#d1ff71'],
  ['#273653', '#555579', '#abb4d7'],
]
const skies = [
  ['#6248bf', '#9879f5', '#d0a6ff'], ['#128795', '#2bc7be', '#85fae3'],
  ['#225bad', '#449ce7', '#83ddff'], ['#bd417d', '#f078a1', '#ffc397'],
  ['#d96839', '#ffac50', '#ffe588'], ['#318657', '#6ac868', '#c4f575'],
  ['#454aab', '#7478df', '#f29ecf'], ['#753497', '#c35eca', '#ffb8ed'],
]

// Uppercase is the highlight, lowercase the midtone, d and k the shadows.
const fringes = [
  [
    '.......###...##...',
    '....###hHh###h#...',
    '..##HHHhhhhhhhd#..',
    '.#hHHhhhhhhhhhhh#.',
    '.#hhhhhhhhdhhhhhd#',
    '#hHhhhdhhdhhhdhhd#',
    '#hhhhdhhdhhdd.hdd#',
    '#hhd.hdd.dd...dd#.',
    '#hd..d.........d#.',
    '.#d............d#.',
  ],
  [
    '......######......',
    '....##HHHhhh##....',
    '..##HHhhhhhhhH##..',
    '.#hHhhhhhhhhhhhH#.',
    '.#hhhhhhhhhhhhhhd#',
    '#hHHhhHhhhHhhhhhd#',
    '#hhhhhhhhhhhhhhdh#',
    '#hdhhddhhddhhhddh#',
    '#hdd..d...d...ddh#',
    '#hd............dh#',
  ],
  [
    '.....#######......',
    '...##HHHhhhh##....',
    '..#HHhhhhhhhhd##..',
    '.#Hhhhhhhhhhdhhh#.',
    '.#hhhhhhhhhdhhHhh#',
    '#hhHHhhhhd..dhhhh#',
    '#hhhhhhdd....dhhd#',
    '#hhhhhdd......dhd#',
    '#hhddd.........dd#',
    '#hdd...........dd#',
  ],
  [
    '....###..####.....',
    '..##hHh##hHhh##...',
    '.#hHhhHhhhhhHhh##.',
    '.#hhhhhhhdhhhhHhh#',
    '#hHHhhdhhhhddhhhd#',
    '#hhhhdhhHHdhhhhdd#',
    '.#hhd.hhhhd.hhdhh#',
    '#hhd...ddd...ddhd#',
    '#hd............dd#',
    '.#d............d#.',
  ],
  [
    '......######......',
    '....##hhhhhh##....',
    '...#HHhhhHhhhh#...',
    '..#Hhhhhhhhhhhh#..',
    '.#hhhhhhhhhhhhhd#.',
    '.#hhddhhhhddhhdd#.',
    '.#hd..dddd..dddd#.',
    '.#d............d#.',
    '.#d............d#.',
    '.#d............d#.',
  ],
]

const hats = [
  [
    '......######......',
    '....##JJJjjj##....',
    '...#JJjjjjjjjk#...',
    '..#JJjjjjjjjjjk#..',
    '..#Jjjjjjjjjjjk#..',
    '.################.',
    '#JJjJjJjJjJjJjjjk#',
    '#jjjjjjjjjjjjkkjk#',
    '.################.',
  ],
  [
    '......#######.....',
    '....##JJjjjjj##...',
    '...#JJjjjwjjjjk#..',
    '..#JJjjjwwwjjjkk#.',
    '..#Jjjjwwjwwjjkk#.',
    '.#jjjjjjjjjjjkkk#.',
    '.##############k#.',
    '#JJJJjjjjjjjjjk##.',
    '.##############...',
  ],
  [
    '..##..........##..',
    '.#jk#........#kj#.',
    '.#jJk#......#kJj#.',
    '.#jJJk######kJJj#.',
    '.#jjjjjjjjjjjjjk#.',
    '.#jJJjjjjjjjjjjk#.',
    '.#jj##########kk#.',
    '..##..........##..',
  ],
]

// Use the entire public UUID, independent of nickname, email and rendering order.
function picker(id: string) {
  let state = 2166136261
  for (const char of id.toLowerCase()) state = Math.imul(state ^ char.charCodeAt(0), 16777619)
  return (count: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * count)
  }
}

export function avatarLayers(id: string) {
  const pick = picker(id)
  const [s, t, c] = skins[pick(skins.length)]
  const [d, h, H] = hair[pick(hair.length)]
  const [k, j, J] = outfits[pick(outfits.length)]
  const [a, b, g] = skies[pick(skies.length)]
  const palette: Record<string, string> = { s, t, c, d, h, H, k, j, J, a, b, g, '#': '#18142c', w: '#fffcf4' }
  const pixels = Array.from({ length: avatarSize }, (_, y) => Array<string>(avatarSize).fill(y < 9 ? a : y < 16 ? b : g))
  const flip = pick(2)
  function stamp(x: number, y: number, rows: string[]) {
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        const key = row[dx]
        if (key !== '.') pixels[y + dy][flip ? avatarSize - 1 - x - dx : x + dx] = palette[key]
      }
    })
  }
  stamp(1, 3 + pick(4), ['.w.', 'www', '.w.'])
  stamp(21, 2 + pick(5), ['w'])
  stamp(22, 10 + pick(4), ['w'])
  stamp(1, 12 + pick(4), ['g'])

  const fringe = pick(fringes.length)
  const long = fringe === 1 || fringe === 2 || pick(4) === 0
  if (long) {
    for (let y = 10; y < 22; y++) stamp(3, y, ['#hd............dh#'])
    stamp(4, 17, ['hddddddddddddddh', 'hddddddddddddddh', 'dddddddddddddddd', 'dddddddddddddddd'])
  }

  // Jacket and collar, behind the chin.
  stamp(2, 19, [
    '.....##########.....',
    '...##JJ#tttt#Jj##...',
    '..#JJjjj#ss#jjjjk#..',
    '.#Jjjjjjk##kjjjjkk#.',
    '#jjjkjwjjkkjjwjkjkk#',
  ])
  if (pick(3) === 0) stamp(6, 20, ['#JJjjjjjjjk#', '#jjjjjjjkkk#', '.########k#.', '........#jk#'])
  stamp(3, 7, [
    '..##############..',
    '.#tttttttttttttt#.',
    '.#tsssssssssssst#.',
    '.#tsssssssssssst#.',
    '.#ssssssssssssst#.',
    '##ssssssssssssst##',
    '#tsssssssssssssst#',
    '#tssssssssssssstt#',
    '.#tsccsssstsccst#.',
    '..#ssssssssssst#..',
    '..#tssssssssstt#..',
    '...#tssssssstt#...',
    '....##tttttt##....',
    '......######......',
  ])
  stamp(3, 2, fringes[fringe])
  const eyes = pick(7)
  const eye = eyes === 0 ? ['.##.', '#..#', '....'] : eyes === 1 ? ['###.', '.w#.', '.##.'] : ['.w#.', '.##.', '.##.']
  stamp(7, 12, eye)
  stamp(13, 12, eye)
  if (eyes !== 0 && pick(2)) stamp(7, 10, ['.dd....dd.'])
  stamp(10, 16, [
    ['....', '.##.'], ['#..#', '.##.'], ['####', '.cc.'], ['...#', '.##.'],
  ][pick(4)])

  const extra = pick(10)
  if (extra < hats.length) stamp(3, 1, hats[extra])
  if (extra === 3 || extra === 4) {
    stamp(2, 9, ['.#................#.', '.#................#.', '###..............###',
      '#Jj#............#jJ#', '#Jj#............#jJ#', '#jj#............#jj#', '#jk#............#kj#', '.##..............##.'])
  }
  if (extra === 5) stamp(4, 7, ['.w.', 'wJw', '.w.'])
  if (extra === 6) stamp(5, 7, ['JJJ', '...', 'JJJ'])
  if (pick(5) === 0) stamp(5, 11, ['..####..####..', '##....##....##', '.#....##....#.', '.#....##....#.', '..####..####..'])

  // Merge horizontal runs into one SVG path per colour. The same paths power PNG export.
  const paths = new Map<string, string>()
  pixels.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const color = row[x]
      let end = x + 1
      while (end < row.length && row[end] === color) end++
      paths.set(color, (paths.get(color) ?? '') + `M${x} ${y}H${end}v1H${x}Z`)
      x = end
    }
  })
  return Array.from(paths, ([fill, path]) => ({ fill, path }))
}

export function downloadAvatar(id: string) {
  const scale = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = avatarSize * scale
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas unavailable')
  context.scale(scale, scale)
  for (const { fill, path } of avatarLayers(id)) {
    context.fillStyle = fill
    context.fill(new Path2D(path))
  }
  const link = document.createElement('a')
  link.download = 'gora-avatar.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
