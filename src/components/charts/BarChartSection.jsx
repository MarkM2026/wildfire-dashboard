import { useEffect, useRef, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { fetchCountryWeeklyArea, fetchCountries, fetchYears } from '../../api/wildfire'
import { formatArea, formatAreaAxis, getYearColor } from '../../utils/format'
import { exportAsPng } from '../../utils/exportPng'
import './BarChartSection.css'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__header">Week {label}</div>
      <div className="chart-tooltip__row">
        <span className="chart-tooltip__dot" style={{ background: 'var(--accent)' }} />
        <span className="chart-tooltip__year" style={{ color: 'var(--accent)' }}>Area</span>
        <span className="chart-tooltip__val">{formatArea(payload[0]?.value)} ha</span>
      </div>
    </div>
  )
}

function guessCountry() {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale
    if (locale.includes('PH') || locale.includes('ph')) return 'Philippines'
    if (locale.includes('US')) return 'United States'
    if (locale.includes('AU')) return 'Australia'
    if (locale.includes('CA')) return 'Canada'
    if (locale.includes('IN')) return 'India'
    if (locale.includes('BR')) return 'Brazil'
  } catch (_) {}
  return 'Philippines'
}

/**
 * Given a max value, compute a clean tick increment and ceiling.
 * Rounds up to the nearest "clean" step: 1, 2, 5, 10, 20, 50, 100, 200, 500, ...
 */
function computeYAxis(maxVal) {
  if (!maxVal || maxVal <= 0) return { ticks: [0], domain: [0, 10] }

  const TARGET_TICKS = 8 // aim for ~8 ticks
  const rawStep = maxVal / TARGET_TICKS

  // Find the magnitude and clean step
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const normalized = rawStep / magnitude

  let cleanStep
  if (normalized <= 1) cleanStep = 1
  else if (normalized <= 2) cleanStep = 2
  else if (normalized <= 5) cleanStep = 5
  else cleanStep = 10

  const step = cleanStep * magnitude
  const ceiling = Math.ceil(maxVal / step) * step + step // one extra step of headroom

  const ticks = []
  for (let v = 0; v <= ceiling; v += step) {
    ticks.push(Math.round(v))
  }

  return { ticks, domain: [0, ceiling] }
}

const xTicks = Array.from({ length: 13 }, (_, i) => (i + 1) * 4)

export default function BarChartSection() {
  const [chartData, setChartData] = useState([])
  const [countries, setCountries] = useState([])
  const [years, setYears] = useState([])
  const [selectedCountry, setSelectedCountry] = useState('')
  const [selectedYear, setSelectedYear] = useState('2026')
  const [loading, setLoading] = useState(true)
  const [loadingChart, setLoadingChart] = useState(false)
  const chartRef = useRef(null)

  // Load countries and years once
  useEffect(() => {
    async function loadMeta() {
      try {
        const [c, y] = await Promise.all([fetchCountries(), fetchYears()])
        setCountries(c)
        setYears(y)

        const guess = guessCountry()
        const found = c.find(cc =>
          cc.name.toLowerCase().includes(guess.toLowerCase()) ||
          guess.toLowerCase().includes(cc.name.toLowerCase())
        )
        setSelectedCountry(found ? found.name : (c[0]?.name || ''))
      } catch (err) {
        console.error('Bar chart meta error:', err)
      } finally {
        setLoading(false)
      }
    }
    loadMeta()
  }, [])

  // Load chart data when country/year changes
  useEffect(() => {
    if (!selectedCountry) return
    setLoadingChart(true)
    fetchCountryWeeklyArea(selectedCountry, selectedYear)
      .then(setChartData)
      .catch(err => console.error('Bar chart data error:', err))
      .finally(() => setLoadingChart(false))
  }, [selectedCountry, selectedYear])

  const maxVal = Math.max(...chartData.map(d => d.area), 0)
  const { ticks, domain } = computeYAxis(maxVal)
  const barColor = selectedYear === 'All' ? 'var(--accent)' : getYearColor(Number(selectedYear))

  return (
    <section className="chart-card card">
      <div ref={chartRef} className="chart-section">
        <div className="chart-header">
          <div>
            <div className="section-title">Weekly Area Burned by Country</div>
            <div className="section-subtitle">Non-cumulative weekly burn area for a selected country and year</div>
          </div>
          <button
            className="export-btn"
            onClick={() => exportAsPng(chartRef, `weekly-burn-${selectedCountry}-${selectedYear}`)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export PNG
          </button>
        </div>

        {/* Filters */}
        <div className="bar-filters">
          <div className="filter-group">
            <label className="filter-label" htmlFor="bar-country">Country</label>
            <select
              id="bar-country"
              value={selectedCountry}
              onChange={e => setSelectedCountry(e.target.value)}
              disabled={loading}
            >
              {countries.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label" htmlFor="bar-year">Year</label>
            <select
              id="bar-year"
              value={selectedYear}
              onChange={e => setSelectedYear(e.target.value)}
            >
              <option value="All">All Years</option>
              {[...years].reverse().map(y => (
                <option key={y} value={String(y)}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        {loading || loadingChart ? (
          <div className="skeleton" style={{ height: 380, borderRadius: 12 }} />
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 64 }} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="week"
                  ticks={xTicks}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                  label={{ value: 'Week of Year', position: 'insideBottom', offset: -8, fontSize: 11, fill: 'var(--text-muted)' }}
                />
                <YAxis
                  ticks={ticks}
                  domain={domain}
                  tickFormatter={formatAreaAxis}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'var(--accent-subtle)' }}
                  wrapperStyle={{ pointerEvents: 'none' }}
                />
                <Bar
                  dataKey="area"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationDuration={500}
                  animationEasing="ease-out"
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={barColor}
                      fillOpacity={entry.area === 0 ? 0.15 : 0.85}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  )
}

