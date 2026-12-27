import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { PoolClient } from 'pg';
import type { InterfaceCredit } from '@gora/shared';

const licenses = {
  'GPL-2.0-or-later': 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html',
  'GPL-3.0-only': 'https://www.gnu.org/licenses/gpl-3.0.html',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

// Migration 024. Images are local, pre-cropped WebP files. No third-party
// requests during deployment or play. Credit is revealed only with the answer.
type Screenshot = {
  qid: string;
  source: string;
  author: string;
  license: keyof typeof licenses;
  hint: string;
  note: string;
};
const shots: Screenshot[] = [
  {
    qid: 'Q161234',
    source: '0ad-alpha23.jpg',
    author: 'Wildfire Games',
    license: 'GPL-2.0-or-later',
    hint: 'В этой стратегии можно построить империю римлян или карфагенян. Название похоже на дату, которой не было в календаре.',
    note: 'Выбран римский форум. Рядом с запасом прочности видны очередь найма и кнопка перехода в следующую эпоху.',
  },
  {
    qid: 'Q214142',
    source: 'Wesnoth_full_combat.png',
    author: 'Neofutur и команда Wesnoth',
    license: 'GPL-2.0-or-later',
    hint: 'Эльфы отлично прячутся в лесу, а ветеранов из прошлых сценариев можно призвать за золото. Поле поделено на шестиугольники.',
    note: 'Под мини-картой видна смена времени суток. В этом пошаговом бою ночью одни бойцы получают преимущество, а другие теряют его.',
  },
  {
    qid: 'Q386632',
    source: 'Warzone_2100_-_base.jpg',
    author: 'Bayo · Pumpkin Studios / Pivotal Games / Eidos Interactive',
    license: 'GPL-2.0-or-later',
    hint: 'После ядерной войны ты собираешь боевые машины из трёх частей. Выбираешь корпус, ходовую и вооружение.',
    note: 'Шесть кнопок вокруг центрального атома открывают управление базой. Жёлтая шкала внизу показывает запас энергии.',
  },
  {
    qid: 'Q57206016',
    source: 'Mindustry-v6.png',
    author: 'Stvk Công Cuối (VN) · Anuke и соавторы',
    license: 'GPL-3.0-only',
    hint: 'Пушки молчат? Проследи за конвейером от медного бура до самой турели. Скоро следующая волна.',
    note: 'Это мобильная версия. Справа открыта категория буров, а рядом уже тянется линия конвейеров.',
  },
  {
    qid: 'Q424271',
    source: 'Freeciv-webgl-3d-screenshot.jpg',
    author: 'Nybygger',
    license: 'GPL-2.0-or-later',
    hint: 'Бесплатная пошаговая стратегия с открытым кодом. Можно начать с одного поселенца, а закончить полётом к Альфе Центавра.',
    note: 'Окно World map поверх изометрической карты и флаг рядом с названием города можно увидеть в браузерной версии Freeciv.',
  },
  {
    qid: 'Q1443443',
    source: 'Widelands_Build_19.png',
    author: 'The Widelands Development Team',
    license: 'GPL-2.0-or-later',
    hint: 'Здесь можно играть за атлантов, варваров или Империю. Если лесопилка простаивает, проверь, куда ведут дороги от флажков.',
    note: 'Над нижней панелью видны флажки вдоль дорог. Здесь в этих точках носильщики передают друг другу грузы.',
  },
  {
    qid: 'Q971909',
    source: 'SuperTuxKart_in-race_(2018).png',
    author: 'QwertyChouskie',
    license: 'CC BY-SA 4.0',
    hint: 'Гонка, в которой за руль могут сесть талисманы Linux, Blender и других свободных проектов.',
    note: 'Цветные деления спидометра загораются по мере разгона карта. Большая цифра в центре показывает место в гонке.',
  },
  {
    qid: 'Q596536',
    source: 'Xonotic_Game_Play_-_Silent_Siege.jpg',
    author: 'Greewrfdsfsf · Justin, kuniu the frogg',
    license: 'GPL-2.0-or-later',
    hint: 'Этот арена-шутер вырос из Nexuiz. Чтобы набрать скорость, здесь часто стреляют бластером себе под ноги.',
    note: 'Красный крест и зелёный бронежилет обрамляют две шкалы. Под ними идёт ряд счётчиков боеприпасов.',
  },
  {
    qid: 'Q162028',
    source: 'FreeCol_colony_screen.jpg',
    author: 'The Freecol Team',
    license: 'CC BY-SA 3.0',
    hint: 'В этой свободной версии Colonization поселенцы торгуют с Европой, пока не решат объявить независимость.',
    note: 'Слева жители работают на клетках вокруг колонии. Справа их можно распределять по мастерским, а строительство измеряется в молотках.',
  },
  {
    qid: 'Q5315124',
    source: 'DCSS_Tiles_Screenshot.png',
    author: 'Darkwolf812',
    license: 'CC BY-SA 4.0',
    hint: 'Найди три руны, доберись до сферы Зота, а потом попробуй вынести её из подземелья живым.',
    note: 'Это графическая версия Dungeon Crawl Stone Soup. Выдают её ряды свитков и зелий в инвентаре и цветные вкладки слева.',
  },
];

export async function seedScreenshots(c: PoolClient) {
  for (const { qid, source, author, license, note, hint } of shots) {
    const image = readFileSync(resolve(__dirname, '../../../catalog/interface', qid + '.webp'));
    const credit: InterfaceCredit = {
      source: 'https://commons.wikimedia.org/wiki/File:' + source,
      author,
      license,
      licenseUrl: licenses[license],
    };
    const result = await c.query(
      `INSERT INTO interface_rounds (game_id,image,note,credit,published,hint)
      SELECT id,$2,$3,$4,visible,$5 FROM game_catalog WHERE wikidata_id=$1`,
      [qid, image, note, credit, hint],
    );
    if (result.rowCount !== 1) throw new Error('Missing screenshot game ' + qid);
  }
}
