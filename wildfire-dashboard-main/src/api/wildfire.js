import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

const TABLE = 'weekly_wildfire_data'

/* ── KPI: All three global KPIs in one RPC call ── */
export async function fetchGlobalKpis() {
  const { data, error } = await supabase.rpc('get_global_kpis')
  if (error) throw error
  const row = data?.[0] || {}
  return {
    totalArea: row.total_area || 0,
    avgPerYear: row.avg_per_year || 0,
    total2026: row.total_2026 || 0,
  }
}

/* ── KPI: Top 5 countries all time ── */
export async function fetchTop5AllTime() {
  const { data, error } = await supabase.rpc('get_top_countries_alltime', { n: 5 })
  if (error) throw error
  return (data || []).map(r => ({ name: r.entity, area: r.total_area }))
}

/* ── KPI: Top 5 countries for a specific year ── */
export async function fetchTop5Year(year = 2026) {
  const { data, error } = await supabase.rpc('get_top_countries_year', { n: 5, target_year: year })
  if (error) throw error
  return (data || []).map(r => ({ name: r.entity, area: r.total_area }))
}

/* ── Line Chart: cumulative weekly global area by year ── */
export async function fetchGlobalWeeklyByYear() {
  const { data, error } = await supabase.rpc('get_global_weekly_by_year')
  if (error) throw error

  // Build { year: { week: area } }
  const byYear = {}
  for (const row of data || []) {
    const y = String(row.year)
    const w = Number(row.week)
    if (!byYear[y]) byYear[y] = {}
    byYear[y][w] = (byYear[y][w] || 0) + (row.area || 0)
  }

  const years = Object.keys(byYear).sort()

  // Build cumulative per week per year
const currentYear = String(new Date().getFullYear())
const currentWeek = (() => {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 1)
  return Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7)
})()

const result = Array.from({ length: 52 }, (_, i) => {
  const w = i + 1
  const point = { week: w }
  for (const year of years) {
    // Find last week that has actual data for this year
    const weekKeys = Object.keys(byYear[year]).map(Number).filter(n => byYear[year][n] > 0)
    const lastWeekWithData = weekKeys.length ? Math.max(...weekKeys) : 0

    if (year === currentYear && w > lastWeekWithData) {
      point[year] = undefined  // use undefined instead of null — Recharts drops undefined points
    } else {
      let cumulative = 0
      for (let ww = 1; ww <= w; ww++) {
        cumulative += byYear[year][ww] || 0
      }
      point[year] = cumulative
    }
  }
  return point
})

return { data: result, years }
}

/* ── Bar Chart: weekly area for a country/year ── */
export async function fetchCountryWeeklyArea(entity, year) {
  let rows
  if (year === 'All') {
    const { data, error } = await supabase.rpc('get_country_weekly_all', { country_name: entity })
    if (error) throw error
    rows = data || []
  } else {
    const { data, error } = await supabase.rpc('get_country_weekly_year', {
      country_name: entity,
      target_year: Number(year),
    })
    if (error) throw error
    rows = data || []
  }

  const byWeek = {}
  for (const row of rows) {
    byWeek[Number(row.week)] = row.area || 0
  }

  return Array.from({ length: 52 }, (_, i) => ({
    week: i + 1,
    area: byWeek[i + 1] || 0,
  }))
}

/* ── Countries dropdown ── */
export async function fetchCountries() {
  const { data, error } = await supabase.rpc('get_all_countries')
  if (error) throw error
  return (data || []).map(r => ({ name: r.entity, code: r.code }))
}

/* ── Pie Chart: continent area by year ── */
export async function fetchContinentAreaByYear(year) {
  let rows
  if (year === 'All') {
    const { data, error } = await supabase.rpc('get_continent_area_all')
    if (error) throw error
    rows = data || []
  } else {
    const { data, error } = await supabase.rpc('get_continent_area_year', { target_year: Number(year) })
    if (error) throw error
    rows = data || []
  }

  const total = rows.reduce((s, r) => s + (r.total_area || 0), 0)
  return rows
    .filter(r => (r.total_area || 0) > 0)
    .map(r => ({ name: r.entity, area: r.total_area, percent: r.total_area / total }))
}

/* ── Available years ── */
export async function fetchYears() {
  const { data, error } = await supabase.rpc('get_all_years')
  if (error) throw error
  return (data || []).map(r => Number(r.year))
}

/* ── CSV Export: stream all rows paginated ── */
export async function fetchAllRowsForCsv(onProgress) {
  const PAGE = 1000
  let from = 0
  const allRows = []

  // Get total count first
  const { count } = await supabase
    .from(TABLE)
    .select('*', { count: 'exact', head: true })

  while (true) {
    const { data, error } = await supabase
      .from(TABLE)
      .select('id, Entity, Code, Geo_Type, Year, Week, Area, "Area Normalized", "Area Zscore", "Area Log", "Is Outlier"')
      .order('Year', { ascending: true })
      .order('Week', { ascending: true })
      .range(from, from + PAGE - 1)

    if (error) throw error
    if (!data || data.length === 0) break

    allRows.push(...data)
    from += PAGE

    if (onProgress && count) onProgress(Math.min(100, Math.round((allRows.length / count) * 100)))
    if (data.length < PAGE) break
  }

  return allRows
}
