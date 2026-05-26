import { useEffect, useRef, useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from 'recharts'
import { fetchContinentAreaByYear, fetchYears } from '../../api/wildfire'
import { formatArea, getContinentColor } from '../../utils/format'
import { exportAsPng } from '../../utils/exportPng'
import './PieChartSection.css'

const RADIAN = Math.PI / 180

function renderCustomLabel({ cx, cy, midAngle, outerRadius, percent, name, area }) {
  if (!area || area === 0) return null
  if (percent < 0.001) return null

  const isSmall = percent < 0.04
  const labelRadius = outerRadius + (isSmall ? 38 : 26)
  const x = cx + labelRadius * Math.cos(-midAngle * RADIAN)
  const y = cy + labelRadius * Math.sin(-midAngle * RADIAN)
  const anchor = x > cx ? 'start' : 'end'

  const lineStartR = outerRadius + 4
  const lineEndR = outerRadius + (isSmall ? 32 : 20)
  const x1 = cx + lineStartR * Math.cos(-midAngle * RADIAN)
  const y1 = cy + lineStartR * Math.sin(-midAngle * RADIAN)
  const x2 = cx + lineEndR * Math.cos(-midAngle * RADIAN)
  const y2 = cy + lineEndR * Math.sin(-midAngle * RADIAN)

  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--text-muted)" strokeWidth={1} />
      <text
        x={x}
        y={y - 6}
        fill="var(--text-primary)"
        textAnchor={anchor}
        dominantBaseline="central"
        style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 600 }}
      >
        {name}
      </text>
      <text
        x={x}
        y={y + 8}
        fill="var(--text-muted)"
        textAnchor={anchor}
        dominantBaseline="central"
        style={{ fontSize: '10px', fontFamily: 'var(--font-body)' }}
      >
        {(percent * 100).toFixed(1)}%
      </text>
    </g>
  )
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const d = payload[0]
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__header">{d.name}</div>
      <div className="chart-tooltip__row">
        <span className="chart-tooltip__dot" style={{ background: d.payload.fill }} />
        <span className="chart-tooltip__val">{formatArea(d.value)} ha</span>
      </div>
      <div style={{ paddingTop: 4, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        {(d.payload.percent * 100).toFixed(2)}% of total
      </div>
    </div>
  )
}

export default function PieChartSection() {
  const [chartData, setChartData] = useState([])
  const [years, setYears] = useState([])
  const [selectedYear, setSelectedYear] = useState('2026')
  const [loading, setLoading] = useState(true)
  const [loadingChart, setLoadingChart] = useState(false)
  const chartRef = useRef(null)

  useEffect(() => {
    fetchYears()
      .then(y => setYears(y))
      .catch(err => console.error('Pie years error:', err))
  }, [])

  useEffect(() => {
    setLoadingChart(true)
    fetchContinentAreaByYear(selectedYear)
      .then(data => {
        setChartData(data.map(d => ({
          ...d,
          fill: getContinentColor(d.name),
        })))
      })
      .catch(err => console.error('Pie chart data error:', err))
      .finally(() => {
        setLoading(false)
        setLoadingChart(false)
      })
  }, [selectedYear])

  return (
    <section className="chart-card card">
      <div ref={chartRef} className="chart-section">
        <div className="chart-header">
          <div>
            <div className="section-title">Burn Area Distribution by Continent</div>
            <div className="section-subtitle">Share of total wildfire area across continents</div>
          </div>
          <button
            className="export-btn"
            onClick={() => exportAsPng(chartRef, `continent-distribution-${selectedYear}`)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export PNG
          </button>
        </div>

        <div className="bar-filters">
          <div className="filter-group">
            <label className="filter-label" htmlFor="pie-year">Year</label>
            <select
              id="pie-year"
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
          <div className="skeleton" style={{ height: 460, borderRadius: 12 }} />
        ) : chartData.length === 0 ? (
          <div className="pie-empty">No data available for this selection.</div>
        ) : (
          <div className="pie-container">
            <ResponsiveContainer width="100%" height={460}>
              <PieChart margin={{ top: 24, right: 64, bottom: 24, left: 64 }}>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius="50%"
                  dataKey="area"
                  labelLine={false}
                  label={renderCustomLabel}
                  isAnimationActive={true}
                  animationDuration={600}
                  animationEasing="ease-out"
                >
                  {chartData.map((entry, i) => (
                    <Cell
                      key={`cell-${i}`}
                      fill={entry.fill}
                      stroke="var(--bg-card)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} wrapperStyle={{ pointerEvents: 'none' }} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pie-legend">
              {chartData.map(d => (
                <div key={d.name} className="pie-legend__item">
                  <span className="pie-legend__dot" style={{ background: d.fill }} />
                  <span className="pie-legend__name">{d.name}</span>
                  <span className="pie-legend__val">{formatArea(d.area)} ha</span>
                  <span className="pie-legend__pct">({(d.percent * 100).toFixed(1)}%)</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
