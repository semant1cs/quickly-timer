export interface ForecastValues {
  totalHours: number
  totalCycles: number
  avgFocusScore: number
  productiveDays: number | null
}

export interface ForecastRecord {
  id: string
  period: 'week' | 'month'
  periodStart: string
  periodEnd: string
  forecastedAt: string
  forecastTotalHours: number
  forecastTotalCycles: number
  forecastAvgScore: number
  forecastProductiveDays: number | null
  actualTotalHours: number | null
  actualTotalCycles: number | null
  actualAvgScore: number | null
  actualProductiveDays: number | null
  accuracy: number | null
}
