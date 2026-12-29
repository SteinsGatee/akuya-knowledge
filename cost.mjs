// Published example, in USD. Rate is expressed in percentage points.
export function monthlyCost(rate) {
  const volume = 10000
  const rework = 4
  const baseline = volume * (0.5 + 0.05 * rework)
  const next = Math.round(volume * (0.2 + (rate / 100) * rework))
  return { next, savings: baseline - next }
}
