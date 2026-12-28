// Run from the repository root with Node 24 and Playwright Chromium when the artwork changes.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { heroes } from '../src/progress/progress.ts';
import frames from '@gora/shared/hero-frames.json' with { type: 'json' };

const directory = 'apps/frontend/public/art/heroes/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const [id, frame] of Object.entries(frames)) {
    const { goal, original } = heroes[id];
    const encoded = await readFile(directory + original, 'base64');
    const mid = (Math.max(...goal) + Math.min(...goal)) / 2;
    const sprite = await page.evaluate(
      async ({ id, frame, mid, encoded }) => {
        const ramp = (v) => Math.max(0, Math.min(1, v));
        const materials = {
          mario: {
            mask: 'M452 750 H881 L988 1110 L961 1320 L1070 1890 H260 L375 1320 L345 1110 Z',
            weight: (r, g, b) => ramp((b - Math.max(r, g) - 5) / 30),
          },
          crash: {
            mask: `M454 597 Q460 562 486 534 Q497 520 525 524 L540 526 L558 545 L576 559
      L602 577 L614 596 Q615 614 587 632 L540 644 L540 656 L516 658 L522 637 L520 614
      Q502 598 481 599 L478 633 Q454 621 454 597 Z
      M508 737 Q508 719 520 692 L527 682 Q551 700 530 736 L523 744 Z`,
            weight: (r, _g, b) => ramp((b - r - 8) / 34),
          },
          scorpion: {
            mask: `M681 1110 L744 866 L828 865 L829 900 L874 883 Q864 996 890 1105 Z
      M892 885 L917 885 L928 981 L914 1009 L937 1009 L966 1109 L927 1109 Q894 1000 892 885 Z
      M1140 889 L1165 887 L1176 990 Z M1132 1011 L1169 1028 L1155 1105 L1111 1105 Z
      M1194 939 L1245 961 L1225 832 L1303 832 L1368 1122 L1190 1110 Z`,
            weight: (r, g, b) => ramp((g - b - 3) / 19) * ramp((r - g) / 10) * ramp((215 - r) / 48),
          },
          rayman: {
            mask: `M157 319 L255 239 L286 263 L325 290 L326 388 L290 377 L292 291
      L277 287 L273 310 Q285 315 280 341 L275 363 L250 360 L254 344
      Q239 339 246 321 Q252 304 265 306 L269 282 C222 277 205 371 264 364 L244 397 L180 371 Z
      M271 262 L278 269 L271 335 L256 335 L263 331 Z`,
            weight: (r, g, b) => ramp((Math.min(b, r) - g - 2) / 10) * ramp((b - r + 12) / 8),
          },
          baron: {
            mask: `M461 474 L566 415 L598 365 L784 267 L679 423 L643 593 L615 652 L599 805
      L562 741 L588 642 L528 584 Z
      M1013 247 L1075 279 L1014 322 Z
      M1111 306 L1251 352 L1299 404 L1440 449 L1280 657 L1185 693 L1144 860 L911 876
      Q932 641 980 475 L1006 415 Z
      M653 854 L1084 855 L995 942 L644 928 Z
      M597 998 L632 1056 L718 1080 L556 1080 Z`,
            weight: (r, g, b) => ramp((r * 0.43 - Math.max(g, b)) / 12) * ramp((r - 10) / 24),
          },
          jimmy: {
            mask: `M220 855 L447 751 L780 583 L866 650 L813 970 L783 1454 L682 1754 L531 1661
      L535 1160 L212 1100 Z M1027 693 L1215 503 L1503 570 L1575 920 L1415 1713
      L1028 1810 L954 1537 L945 1320 L982 1220 L976 958 Z`,
            weight: (r, g, b) =>
              ramp((b - r - 5) / 12) * ramp((11 - Math.abs(g - r)) / 7) * ramp((112 - b) / 24),
          },
          kratos: {
            mask: `M618 0 L698 0 C734 45 735 140 707 220 L692 273 L727 355 L637 390
      Q626 356 563 299 Q636 148 618 0 Z
      M633 390 L745 353 L755 390 L682 396 L633 415 Z
      M660 435 Q717 449 758 411 L799 484 Q756 563 749 619 L711 520 Z
      M789 1152 Q937 897 1070 847 Q1266 894 1361 1037 Q1086 1019 1044 1152 Z`,
            weight: (r, g) => ramp((r - g - 4) / 16),
          },
        };
        const material = materials[id];
        const image = new Image();
        image.src = 'data:image/webp;base64,' + encoded;
        await image.decode();
        const canvas = document.createElement('canvas');
        const size = 900;
        canvas.width = size;
        canvas.height = size * 2;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const [x, y, side] = frame;
        ctx.save();
        ctx.scale(size / side, size / side);
        ctx.translate(-x, -y);
        ctx.drawImage(image, 0, 0);
        const neutral = ctx.getImageData(0, 0, size, size);
        ctx.clearRect(x, y, side, side);
        ctx.fill(new Path2D(material.mask));
        ctx.restore();
        const mask = ctx.getImageData(0, 0, size, size).data;
        const shading = ctx.createImageData(size, size);
        const pixels = neutral.data;
        // Top: portrait at neutral grey. Bottom: per-pixel response to a slider change.
        for (let i = 0; i < pixels.length; i += 4) {
          shading.data[i + 3] = 255;
          if (!mask[i + 3] || !pixels[i + 3]) continue;
          const r = pixels[i],
            g = pixels[i + 1],
            b = pixels[i + 2];
          const weight = (mask[i + 3] / 255) * material.weight(r, g, b);
          if (!weight) continue;
          const level = (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
          const gain = level < mid ? level / mid : (255 - level) / (255 - mid);
          const grey = level + gain * (128 - mid);
          for (let c = 0; c < 3; c++) {
            pixels[i + c] += weight * (grey - pixels[i + c]);
            shading.data[i + c] = weight * gain * 255;
          }
        }
        ctx.putImageData(neutral, 0, 0);
        ctx.putImageData(shading, 0, size);
        return canvas.toDataURL('image/webp', 0.94).split(',')[1];
      },
      { id, frame, mid, encoded },
    );
    await writeFile(directory + id + '-base.webp', Buffer.from(sprite, 'base64'));
  }
} finally {
  await browser.close();
}
