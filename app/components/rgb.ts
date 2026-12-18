export function colorAccuracy(goal: readonly number[], mix: readonly number[]) {
  const maxDifference = 255 * goal.length
  const difference = goal.reduce((sum, value, i) => sum + Math.abs(value - mix[i]), 0)
  // Even a one-step error should stay below 100%.
  return Math.round((maxDifference - difference) * 1000 / maxDifference) / 10
}
