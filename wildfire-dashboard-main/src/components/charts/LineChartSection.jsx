import { useEffect, useRef, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { fetchGlobalWeeklyByYear } from '../../api/wildfire'
import { formatArea, getYearColor } from '../../utils/format'
import { exportAsPng } from '../../utils/exportPng'
import './LineChartSection.css'

/* ── Custom Tooltip ── */
function CustomTooltip({ active, payload, label, selectedYear }) {
  if (!active || !payload || !payload.length) return null
  const items = selectedYear === 'All'
    ? [...payload].sort((a, b) => b.value - a.value)
    : payload.filter(p => String(p.dataKey) === String(selectedYear))

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__header">Week {label}</div>
      <div className="chart-tooltip__list">
        {items.map(item => (
          <div key={item.dataKey} className="chart-tooltip__row">
            <span className="chart-tooltip__dot" style={{ background: item.color }} />
            <span className="chart-tooltip__year" style={{ color: item.color }}>{item.dataKey}</span>
            <span className="chart-tooltip__val">{formatArea(item.value)} ha</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LineChartSection() {
  const [chartData, setChartData] = useState([])
  const [years, setYears] = useState([])
  const [selectedYear, setSelectedYear] = useState('All')
  const [loading, setLoading] = useState(true)
  const chartRef = useRef(null)

  useEffect(() => {
    async function load() {
      try {
        const { data, years: yrs } = await fetchGlobalWeeklyByYear()
        setChartData(data)
        setYears(yrs)
      } catch (err) {
        console.error('Line chart fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Y axis: 0 to 500 million, ticks every 50 million → 11 ticks
  const Y_MAX = 500_000_000
  const Y_TICK = 50_000_000
  const yTicks = Array.from({ length: 11 }, (_, i) => i * Y_TICK)

  // X axis: weeks 1–52, tick every 4
  const xTicks = Array.from({ length: 13 }, (_, i) => (i + 1) * 4)

  const formatYAxis = (v) => {
    if (v === 0) return '0'
    if (v >= 1_000_000_000) return `${v / 1_000_000_000}B`
    return `${v / 1_000_000}M`
  }

  return (
    <section className="chart-card card">
      <div ref={chartRef} className="chart-section">
        <div className="chart-header">
          <div>
            <div className="section-title">Cumulative Global Burn Area by Week</div>
            <div className="section-subtitle">Running total of area burned globally each week of the year</div>
          </div>
          <button
            className="export-btn"
            onClick={() => exportAsPng(chartRef, 'cumulative-global-weekly')}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export PNG
          </button>
        </div>

        {/* Year filter buttons */}
        <div className="year-filter-scroll">
          <div className="year-filter">
            {['All', ...years].map((yr) => (
              <button
                key={yr}
                className={`btn ${selectedYear === String(yr) ? 'active' : ''}`}
                style={
                  selectedYear === String(yr) && yr !== 'All'
                    ? { background: getYearColor(yr), borderColor: getYearColor(yr), color: '#fff' }
                    : {}
                }
                onClick={() => setSelectedYear(String(yr))}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="skeleton" style={{ height: 420, borderRadius: 12 }} />
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={420}>
              <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 60 }}>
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
                  ticks={yTicks}
                  domain={[0, Y_MAX]}
                  tickFormatter={formatYAxis}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                />
                <Tooltip
                  content={<CustomTooltip selectedYear={selectedYear} />}
                  cursor={{ stroke: 'var(--border)', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                  wrapperStyle={{ pointerEvents: 'none' }}
                />
                {years.map((yr) => {
                  const isSelected = selectedYear === 'All' || selectedYear === String(yr)
                  const color = getYearColor(yr)
                  return (
                    <Line
                      key={yr}
                      type="monotone"
                      dataKey={String(yr)}
                      stroke={color}
                      strokeWidth={selectedYear === String(yr) ? 3 : selectedYear === 'All' ? 1.5 : 1}
                      strokeOpacity={
                        selectedYear === 'All' ? 0.85
                          : selectedYear === String(yr) ? 1
                          : 0.12
                      }
                      dot={false}
                      activeDot={
                        isSelected
                          ? { r: 5, fill: color, stroke: 'var(--bg-card)', strokeWidth: 2 }
                          : false
                      }
                      isAnimationActive={true}
                      animationDuration={600}
                      animationEasing="ease-out"
                    />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  )
}
