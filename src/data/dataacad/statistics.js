// Data Analysis Academy — statistics helpers.
//
// Pure, dependency-free statistics used by the Data Explorer tab and the
// smoke tests. Hand-rolled on purpose so the academy works fully offline.

export function asNumbers(values) {
  return (values || [])
    .map((v) => {
      if (v == null || v === '') return null
      const n = Number(String(v).replace(/,/g, ''))
      return Number.isFinite(n) ? n : null
    })
    .filter((v) => v !== null)
}

export function sum(values) {
  return asNumbers(values).reduce((acc, n) => acc + n, 0)
}

export function countNonEmpty(values) {
  return asNumbers(values).length
}

export function mean(values) {
  const nums = asNumbers(values)
  return nums.length ? sum(nums) / nums.length : null
}

export function median(values) {
  const nums = asNumbers(values).sort((a, b) => a - b)
  if (!nums.length) return null
  const mid = Math.floor(nums.length / 2)
  return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2
}

/** Mode: the most frequent value; returns an array (may have ties). */
export function mode(values) {
  const counts = new Map()
  for (const v of asNumbers(values)) counts.set(v, (counts.get(v) || 0) + 1)
  let best = 0
  let mods = []
  for (const [v, c] of counts) {
    if (c > best) {
      best = c
      mods = [v]
    } else if (c === best) {
      mods.push(v)
    }
  }
  return mods
}

export function minValue(values) {
  const nums = asNumbers(values)
  return nums.length ? Math.min(...nums) : null
}

export function maxValue(values) {
  const nums = asNumbers(values)
  return nums.length ? Math.max(...nums) : null
}

export function range(values) {
  const nums = asNumbers(values)
  return nums.length ? maxValue(nums) - minValue(nums) : null
}

/** Population variance (denominator N) — matches many academic examples. */
export function variance(values) {
  const nums = asNumbers(values)
  if (!nums.length) return null
  const m = mean(nums)
  return sum(nums.map((n) => (n - m) ** 2)) / nums.length
}

/** Sample vs population: use N-1 when working from a sample of a bigger population. */
export function sampleVariance(values) {
  const nums = asNumbers(values)
  if (nums.length < 2) return null
  const m = mean(nums)
  return sum(nums.map((n) => (n - m) ** 2)) / (nums.length - 1)
}

export function stdDev(values) {
  const v = variance(values)
  return v === null ? null : Math.sqrt(v)
}

export function sampleStdDev(values) {
  const v = sampleVariance(values)
  return v === null ? null : Math.sqrt(v)
}

export function quantile(values, q) {
  const nums = asNumbers(values).sort((a, b) => a - b)
  if (!nums.length || q < 0 || q > 1) return null
  const pos = (nums.length - 1) * q
  const base = Math.floor(pos)
  const rest = pos - base
  if (nums[base + 1] !== undefined) return nums[base] + rest * (nums[base + 1] - nums[base])
  return nums[base]
}

/** Pearson correlation coefficient in [-1, 1]; null when uncomputable. */
export function correlation(xs, ys) {
  const x = asNumbers(xs)
  const y = asNumbers(ys)
  const n = Math.min(x.length, y.length)
  if (n < 2) return null
  const xm = mean(x)
  const ym = mean(y)
  let num = 0
  let dx = 0
  let dy = 0
  for (let i = 0; i < n; i++) {
    const a = x[i] - xm
    const b = y[i] - ym
    num += a * b
    dx += a * a
    dy += b * b
  }
  if (dx === 0 || dy === 0) return null
  return num / Math.sqrt(dx * dy)
}

/** Count how many rows fell in each bucket (for quick bar summaries). */
export function bucketize(values, bucketCount = 5) {
  const nums = asNumbers(values)
  if (!nums.length) return []
  const lo = minValue(nums)
  const hi = maxValue(nums)
  if (lo === hi) return [{ from: lo, to: hi, count: nums.length }]
  const width = (hi - lo) / bucketCount
  const buckets = Array.from({ length: bucketCount }, (_, i) => ({
    from: lo + i * width,
    to: lo + (i + 1) * width,
    count: 0,
  }))
  for (const n of nums) {
    const idx = Math.min(bucketCount - 1, Math.floor((n - lo) / width))
    buckets[idx].count += 1
  }
  return buckets
}

export default {
  asNumbers,
  sum,
  countNonEmpty,
  mean,
  median,
  mode,
  minValue,
  maxValue,
  range,
  variance,
  sampleVariance,
  stdDev,
  sampleStdDev,
  quantile,
  correlation,
  bucketize,
}