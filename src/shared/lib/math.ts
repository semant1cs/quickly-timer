export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function round(value: number, decimals = 0): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

export function percentage(part: number, total: number): number {
  if (total === 0) return 0
  return clamp(Math.round((part / total) * 100), 0, 100)
}

export function weightedAverage(values: number[], weights: number[]): number {
  const totalWeight = weights.reduce((a, b) => a + b, 0)
  if (totalWeight === 0) return 0
  const sum = values.reduce((acc, v, i) => acc + v * weights[i], 0)
  return sum / totalWeight
}
