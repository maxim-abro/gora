import type { PoolClient } from 'pg';

// Original diagrams. Only these static constants are rendered as SVG.
// No catalog fields, administrator input or external resources are interpolated.
const gold = '#f9ca72',
  mint = '#68eebe',
  ice = '#7fcfff',
  white = '#f4f3ed',
  red = '#ff7775';
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const text = (x: number, y: number, s: string, size = 23, color = white, center = false) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${center ? 'middle' : 'start'}">${s}</text>`;
const path = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const circle = (x: number, y: number, r: number, color: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const bar = (x: number, y: number, w: number, f: number, color: string, h = 15) =>
  rect(x, y, w, h, '#101722') + rect(x, y, w * f, h, color);
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('');
const group = (x: number, y: number, body: string) =>
  `<g transform="translate(${x} ${y})">${body}</g>`;
const gem =
  path('M0 -21L19 -11V9L0 22L-19 9V-11Z', '#228caa') +
  path('M0 -21L19 -11L0 0L-19 -11Z', '#bbfcff') +
  path('M0 0L19 -11V9L0 22Z', '#55e6ef');
const hex = (c: string) => path('M0 -41L36 -21V21L0 41L-36 21V-21Z', c);
const star = path('M0 -23L6 -7L23 -7L10 4L14 21L0 12L-14 21L-10 4L-23 -7L-6 -7Z', 'currentColor');
const rounds = [
  [
    'Q49740',
    'Три алмаза и две палки на верстаке дают алмазную кирку.',
    'monospace',
    '#3e5257',
    text(98, 51, 'Создание', 27) +
      repeat(9, (i) =>
        group(
          101 + (i % 3) * 84,
          74 + Math.floor(i / 3) * 84,
          rect(0, 0, 76, 76, '#adbec2', 0) +
            rect(0, 0, 72, 72, '#536973', 0) +
            rect(4, 4, 68, 68, '#75888f', 0) +
            (i < 3
              ? group(38, 38, gem)
              : i % 3 === 1
                ? path('M18 53L51 20L59 28L26 61Z', '#59331b') +
                  path('M18 53L51 20L55 24L22 57Z', '#d4a976')
                : ''),
        ),
      ) +
      path('M390 176H460V151L513 196L460 241V216H390Z', white) +
      rect(551, 105, 182, 182, '#6e868c', 0) +
      rect(561, 115, 162, 162, '#243444', 0) +
      path('M583 244L669 158L683 172L597 258Z', '#b8783b') +
      path('M599 148H627V138H667V150H686V169H699V217H683V191H667V178H650V162H599Z', '#4cd2e2') +
      rect(627, 138, 40, 9, '#bbfdff', 0) +
      bar(579, 260, 125, 0.92, mint, 7),
  ],
  [
    'Q17452',
    'У каждого из трёх героев своя особая способность. У Франклина она замедляет время за рулём.',
    'sans-serif',
    '#313d47',
    rect(38, 45, 359, 237, '#51676d') +
      path('M38 60L164 85L192 195L150 282H38Z', '#286689') +
      '<g fill="none" stroke="#bcc8bf" stroke-width="10"><path d="M167 45L255 282M244 45L329 282M348 45L397 166M159 156L397 69M174 228L397 149M247 282L397 225"/></g>' +
      '<path d="M234 195L304 168L279 107L364 78" stroke="#be7bff" stroke-width="10" fill="none"/>' +
      path('M211 211L237 167L253 216L234 207Z', white) +
      circle(364, 78, 11, gold) +
      repeat(3, (i) => bar(38 + 122 * i, 291, 115, [0.83, 0.57, 1][i], [mint, ice, gold][i])) +
      repeat(5, (i) =>
        group(502 + 60 * i, 76, '<g color="' + (i < 3 ? white : '#526272') + '">' + star + '</g>'),
      ) +
      text(492, 168, '$ 2 046 150', 44, mint) +
      text(492, 232, 'ФРАНКЛИН', 28) +
      text(492, 272, 'Вождение', 21, gold) +
      bar(492, 291, 260, 0.92, gold),
  ],
  [
    'Q131007',
    'Полосы здоровья и маны, панель заклинаний и задание в Элвиннском лесу выдают World of Warcraft.',
    'serif',
    '#28334c',
    circle(109, 115, 78, gold) +
      circle(109, 115, 73, '#141e38') +
      text(109, 132, '12', 56, gold, true) +
      text(210, 73, 'Паладин', 34, gold) +
      bar(211, 92, 242, 0.85, '#49be76', 32) +
      bar(211, 131, 242, 0.66, '#4e8bf7', 25) +
      text(273, 116, '268 / 315', 20) +
      text(283, 151, 'Мана', 18) +
      text(513, 71, 'Элвиннский лес', 31, gold) +
      text(513, 116, 'Разыскивается', 23) +
      text(513, 158, 'Дробитель   0 / 1', 23, ice) +
      repeat(10, (i) =>
        group(
          34 + i * 78,
          231,
          rect(0, 0, 70, 75, '#9b7954') +
            rect(3, 3, 64, 69, '#141e38') +
            circle(35, 34, 21, ['#389dbe', '#9c572d', '#6546a2'][i % 3]) +
            path('M38 11L17 39H32L27 57L53 27H38Z', [ice, gold, white][i % 3]) +
            text(48, 68, String((i + 1) % 10), 18),
        ),
      ),
  ],
  [
    'Q771541',
    'Силы Света и Тьмы, добитые крипы и быстрая покупка с доставкой курьером.',
    'serif',
    '#313a43',
    rect(30, 36, 780, 96, '#131d23') +
      text(60, 93, 'СИЛЫ СВЕТА', 26, mint) +
      text(294, 99, '27', 43, mint) +
      text(419, 94, '32:08', 31, white, true) +
      text(501, 99, '19', 43, red) +
      text(584, 93, 'СИЛЫ ТЬМЫ', 25, red) +
      text(47, 197, 'У / С / П', 24, ice) +
      text(46, 235, '8 / 2 / 11', 30) +
      text(47, 300, 'Крипы   216 / 9', 25, gold) +
      text(337, 194, 'Быстрая покупка', 25, gold) +
      repeat(3, (i) =>
        group(
          336 + i * 91,
          216,
          rect(0, 0, 83, 73, '#15222d') +
            group(
              41,
              36,
              i === 1
                ? gem
                : circle(0, 0, 22, i === 0 ? '#ab503c' : '#8562ac') +
                    path('M-16 13L12 -21L18 -13L-8 19Z', gold),
            ),
        ),
      ) +
      text(639, 237, '1 570', 34, gold) +
      text(639, 286, 'Курьер', 24),
  ],
  [
    'Q4267401',
    'В бою можно быстро выбрать один из пяти ведьмачьих знаков или арбалет. В третьей части появился арбалет.',
    'serif',
    '#4d3a33',
    circle(290, 178, 150, '#987850') +
      circle(290, 178, 147, '#151921') +
      circle(290, 178, 80, '#3e2d27') +
      text(290, 191, 'ИГНИ', 35, gold, true) +
      ['Игни', 'Квен', 'Ирден', 'Аксий', 'Аард']
        .map((s, i) =>
          group(
            290 + 119 * Math.sin(i * 1.257),
            178 - 119 * Math.cos(i * 1.257),
            rect(-53, -20, 106, 40, i ? '#212935' : '#85481b') +
              text(0, 8, s, 25, [gold, gold, '#e1a3ff', mint, ice][i], true),
          ),
        )
        .join('') +
      text(538, 100, 'ЗНАКИ', 35, gold) +
      rect(538, 120, 223, 2, '#907752') +
      text(538, 167, 'Выносливость', 24) +
      bar(538, 184, 222, 0.78, gold) +
      text(538, 259, 'Арбалет', 25) +
      text(538, 295, 'Болты   ∞', 23, ice),
  ],
  [
    'Q12579896',
    'Настроение «Вдохновение», симолеоны и шесть потребностей сима — подсказки к четвёртой части.',
    'sans-serif',
    '#457196',
    rect(27, 30, 786, 292, '#e1eff8', 30) +
      circle(159, 132, 72, '#a0dffc') +
      circle(159, 132, 51, '#2d7197') +
      group(159, 132, '<g color="#ffe473">' + star + '</g>') +
      text(159, 245, 'Вдохновение', 26, '#15587e', true) +
      text(159, 280, '1 850 §', 24, '#15815b', true) +
      ['Питание', 'Общение', 'Досуг', 'Гигиена', 'Энергия', 'Естественная нужда']
        .map((s, i) =>
          group(
            294 + 244 * (i % 2),
            94 + 86 * Math.floor(i / 2),
            text(0, 0, s, 20, '#234673') +
              rect(0, 14, 214, 21, '#b4d2e8', 11) +
              rect(
                0,
                14,
                [177, 115, 143, 199, 57, 171][i],
                21,
                i === 4 ? '#eb8056' : '#42bc6d',
                11,
              ),
          ),
        )
        .join(''),
  ],
  [
    'Q2632206',
    'Route Advisor показывает доставку между городами Европы, остаток времени и ближайший отдых.',
    'sans-serif',
    '#243646',
    rect(24, 28, 426, 296, '#25323a') +
      '<path d="M28 144L167 167L225 88L450 122M120 320L100 243L341 193L400 320" stroke-width="15" stroke="#5b6b70" fill="none"/>' +
      '<path d="M171 251L126 179L267 147L305 71L421 78" stroke-width="16" stroke="#ef9a25" fill="none"/>' +
      text(205, 259, 'Praha', 24) +
      text(155, 76, 'Dresden', 24) +
      path('M150 274L155 222L192 255L168 254Z', ice) +
      circle(384, 250, 42, red) +
      circle(384, 250, 34, white) +
      text(384, 261, '80', 32, '#25272a', true) +
      text(485, 73, 'Route Advisor', 30, gold) +
      text(485, 135, '78 км/ч', 44) +
      text(485, 190, '126 км    •    1 ч 52 мин', 24, ice) +
      text(485, 242, 'Груз    18 т древесины', 23) +
      text(485, 284, 'Оплата   3 420 €', 23, gold),
  ],
  [
    'Q23013817',
    'В Пеликан-Тауне весна длится 28 дней. Время, энергия и золото помогают распланировать день на ферме.',
    'monospace',
    '#3a775d',
    rect(43, 38, 333, 178, '#894726', 1) +
      rect(51, 46, 317, 162, '#f8ce81', 1) +
      circle(113, 108, 38, '#f49025') +
      circle(113, 108, 28, '#ffec82') +
      text(169, 94, 'Пн, 8 весны', 26, '#663316') +
      text(169, 140, '06:10', 33, '#663316') +
      text(78, 187, 'Год 1       501g', 26, '#663316') +
      text(428, 96, 'Пеликан-Таун', 32, gold) +
      text(428, 151, 'Энергия   265 / 270', 25) +
      bar(428, 178, 349, 0.98, mint, 20) +
      repeat(12, (i) =>
        group(
          42 + 63 * i,
          248,
          rect(0, 0, 60, 62, i === 0 ? red : '#96532a', 1) +
            rect(4, 4, 52, 54, '#f7cd8b', 1) +
            (i < 4
              ? path('M9 46L41 14L47 20L15 52Z', '#894726') +
                path('M25 14H49V34H39V26H25Z', '#68717a')
              : i < 6
                ? circle(30, 31, 16, i === 4 ? '#d74126' : '#88b233')
                : ''),
        ),
      ),
  ],
  [
    'Q111165107',
    'Закупка по категориям, комплекты оружия по пять слотов и первая половина до 12 раундов указывают на CS2.',
    'sans-serif',
    '#37455d',
    text(46, 70, 'ЗАКУПКА', 34) +
      text(288, 70, '$ 4 750', 34, mint) +
      text(528, 69, 'Время покупки   00:17', 23, gold) +
      ['Снаряжение', 'Пистолеты', 'Промежут.', 'Винтовки', 'Гранаты']
        .map((s, i) =>
          group(
            43 + i * 152,
            127,
            text(72, 0, s, 19, ice, true) +
              repeat(5, (k) => rect(k * 29, 16, 24, 5, k === 0 ? gold : '#637289', 1)) +
              rect(0, 34, 144, 107, '#192534', 3) +
              (i === 0
                ? path('M42 59L58 53L70 68L83 53L102 59L96 80L99 117H45L48 80Z', ice)
                : i === 4
                  ? circle(72, 95, 24, mint) + rect(62, 60, 20, 19, white, 2)
                  : path(
                      'M12 73H91V78H128V84H91L82 89L90 109H76L64 89H49L45 108H32L35 88H12Z',
                      i === 3 ? gold : white,
                    )) +
              text(
                72,
                172,
                ['$ 1 000', '$ 700', '$ 1 250', '$ 2 700', '$ 300'][i],
                21,
                white,
                true,
              ),
          ),
        )
        .join('') +
      text(48, 334, 'ПЕРВАЯ ПОЛОВИНА    •    РАУНД  8 / 12', 17, gold),
  ],
  [
    'Q24050047',
    'Отдельные ветки технологий и социальных институтов, эврики и районы на шестиугольных клетках — признаки шестой части.',
    'serif',
    '#233e61',
    text(45, 63, 'ХОД  73 / 500', 28, gold) +
      text(46, 126, 'Письменность', 29, ice) +
      text(46, 158, 'Эврика!  Знакомство с цивилизацией', 19) +
      bar(47, 176, 348, 0.72, ice) +
      text(45, 248, 'Политическая философия', 26, '#e3b2fb') +
      bar(47, 269, 348, 0.39, '#c7a2eb') +
      repeat(15, (i) =>
        group(
          472 + 75 * (i % 5),
          80 + 87 * Math.floor(i / 5) + 37 * ((i % 5) % 2),
          hex(['#64875e', '#3f8199', '#487265', '#a6874f'][i % 4]) +
            (i === 7
              ? path(
                  'M-26 -8L0 -25L26 -8H-26M-20 0H-13V15H-20M-4 0H4V15H-4M13 0H20V15H13M-24 19H24V24H-24Z',
                  white,
                )
              : circle(-9, 0, 6, gold) + circle(9, 0, 6, mint)),
        ),
      ),
  ],
];

export async function seedInterface(c: PoolClient) {
  for (const [qid, note, font, bg, body] of rounds) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="352" viewBox="0 0 840 352" font-family="${font}" font-weight="bold"><defs><linearGradient id="g" x2="95%" y2="100%"><stop stop-color="${bg}"/><stop offset="1" stop-color="#0c121c"/></linearGradient></defs><rect width="840" height="352" fill="url(#g)"/>${body}</svg>`;
    const result = await c.query(
      `INSERT INTO interface_rounds(game_id,image,vector,published,note)
      SELECT id,$2,true,true,$3 FROM game_catalog WHERE wikidata_id=$1`,
      [qid, Buffer.from(svg), note],
    );
    if (result.rowCount !== 1) throw new Error('Missing starter game ' + qid);
  }
}
