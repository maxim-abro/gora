export function percentages(left: number, right: number) {
  if (!left && !right) return [0, 0]
  const percent = Math.round(100 * left / (left + right))
  return [percent, 100 - percent]
}
