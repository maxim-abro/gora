import frames from '@gora/shared/hero-frames.json'
import type { Hero, RGB } from './heroes'

// The sprite contains a neutral portrait and a monochrome shading map below it.
export function createPainter(canvas: HTMLCanvasElement, sprite: HTMLImageElement, hero: Hero) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const { width, height } = canvas
  if (!ctx || sprite.naturalWidth !== width || sprite.naturalHeight !== height * 2) {
    throw new Error('Invalid portrait')
  }
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(sprite, 0, -height)
  const map = ctx.getImageData(0, 0, width, height).data
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(sprite, 0, 0)
  const frame = ctx.getImageData(0, 0, width, height)
  const base = frame.data.slice()
  const offsets: number[] = []
  // Ignore compression noise outside the material.
  for (let i = 0; i < map.length; i += 4) {
    if (map[i] > 4 && base[i + 3]) offsets.push(i)
  }
  return (mix: RGB, original?: HTMLImageElement) => {
    if (original) {
      const [x, y, side] = frames[hero.id]
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(original, x, y, side, side, 0, 0, width, height)
      return
    }
    for (const i of offsets) {
      const gain = map[i] / 255
      for (let c = 0; c < 3; c++) {
        frame.data[i + c] = base[i + c] + gain * (mix[c] - 128)
      }
    }
    ctx.putImageData(frame, 0, 0)
  }
}
