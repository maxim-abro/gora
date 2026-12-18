import type { Hero, RGB } from './heroes'

// Prepare once per round. The original and the path share a single crop transform.
export function createPainter(canvas: HTMLCanvasElement, image: HTMLImageElement, hero: Hero) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Canvas unavailable')
  const { width, height } = canvas
  const [x, y, side] = hero.frame
  const scale = width / side
  ctx.save()
  ctx.clearRect(0, 0, width, height)
  ctx.scale(scale, scale)
  ctx.translate(-x, -y)
  ctx.drawImage(image, 0, 0)
  const source = ctx.getImageData(0, 0, width, height)
  ctx.clearRect(x, y, side, side)
  ctx.fill(new Path2D(hero.mask))
  ctx.restore()

  const mask = ctx.getImageData(0, 0, width, height).data
  const frame = ctx.createImageData(width, height)
  const pixels = source.data
  frame.data.set(pixels)
  const [red, green, blue] = hero.goal
  const high = Math.max(red, green, blue)
  const low = Math.min(red, green, blue)
  const mid = (high + low) / 2
  const offsets: number[] = []
  const weights: number[] = []
  const gains: number[] = []
  const lights: number[] = []

  // Only update the material. Preserve its shadows, highlights and texture.
  for (let i = 0; i < pixels.length; i += 4) {
    if (!mask[i + 3] || !pixels[i + 3]) continue
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2]
    const weight = mask[i + 3] / 255 * (hero.weight?.(r, g, b) ?? 1)
    if (!weight) continue
    const level = (Math.max(r, g, b) + Math.min(r, g, b)) / 2
    const gain = level < mid ? level / mid : (255 - level) / (255 - mid)
    offsets.push(i)
    weights.push(weight)
    gains.push(gain)
    lights.push(level - gain * mid)
  }

  return (color: RGB | null) => {
    if (!color) return ctx.putImageData(source, 0, 0)
    const [r, g, b] = color
    const distance = Math.max(Math.abs(r - red), Math.abs(g - green), Math.abs(b - blue))
    // Restore slight hue variations near the target. An exact match is pixel-identical.
    const restore = Math.max(0, 1 - distance / Math.min(40, (high - low) / 2))
    const tones = [r - red * restore, g - green * restore, b - blue * restore]
    for (let j = 0; j < offsets.length; j++) {
      const i = offsets[j]
      for (let c = 0; c < 3; c++) {
        const base = pixels[i + c]
        const change = gains[j] * tones[c] + (lights[j] - base) * (1 - restore)
        frame.data[i + c] = base + weights[j] * change
      }
    }
    ctx.putImageData(frame, 0, 0)
  }
}
