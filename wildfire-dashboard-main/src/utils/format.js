/**
 * Format area in hectares to human-readable string
 * Rules: 2,000,000 → "2 million", 1,200,000,000 → "1.2 billion"
 */
export function formatArea(value) {
  if (value === null || value === undefined || isNaN(value)) return '—'
  const abs = Math.abs(value)
  if (abs >= 1_000_000_000) {
    const b = value / 1_000_000_000
    return `${parseFloat(b.toFixed(1)).toString()} billion`
  }
  if (abs >= 1_000_000) {
    const m = value / 1_000_000
    return `${parseFloat(m.toFixed(1)).toString()} million`
  }
  if (abs >= 1_000) {
    return `${(value / 1_000).toFixed(1)}k`
  }
  return value.toFixed(0)
}

/**
 * Format area for Y-axis ticks (short form)
 */
export function formatAreaAxis(value) {
  if (value === 0) return '0'
  if (value >= 1_000_000_000) return `${value / 1_000_000_000}B`
  if (value >= 1_000_000) return `${value / 1_000_000}M`
  if (value >= 1_000) return `${value / 1_000}K`
  return `${value}`
}

/**
 * Format full area with "ha" suffix for tooltips
 */
export function formatAreaFull(value) {
  if (value === null || value === undefined || isNaN(value)) return '—'
  return `${formatArea(value)} ha`
}

/**
 * Unique colors for years (2012–2026)
 */
const YEAR_COLORS = [
  '#e8734a', // 2012 - terracotta
  '#f4a261', // 2013 - sandy orange
  '#e9c46a', // 2014 - golden yellow
  '#2a9d8f', // 2015 - teal
  '#52b788', // 2016 - sage green
  '#74c69d', // 2017 - mint
  '#4895ef', // 2018 - sky blue
  '#4361ee', // 2019 - indigo
  '#7209b7', // 2020 - violet
  '#f72585', // 2021 - hot pink
  '#ef476f', // 2022 - rose
  '#06d6a0', // 2023 - emerald
  '#118ab2', // 2024 - ocean blue
  '#ffd166', // 2025 - warm yellow
  '#ff6b35', // 2026 - fire orange
]

export function getYearColor(year) {
  const base = 2012
  const index = (year - base) % YEAR_COLORS.length
  return YEAR_COLORS[Math.max(0, index)]
}

/**
 * Continent colors
 */
export const CONTINENT_COLORS = {
  'Africa': '#e76f51',
  'Asia': '#f4a261',
  'Europe': '#457b9d',
  'North America': '#2a9d8f',
  'South America': '#52b788',
  'Oceania': '#e9c46a',
  'Antarctica': '#a8dadc',
}

export function getContinentColor(name) {
  return CONTINENT_COLORS[name] || '#999'
}

/**
 * Number with commas
 */
export function numberWithCommas(x) {
  if (x === null || x === undefined) return '—'
  return x.toLocaleString('en-US', { maximumFractionDigits: 0 })
}
