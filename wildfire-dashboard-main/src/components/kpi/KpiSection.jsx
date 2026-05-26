import { useEffect, useState } from 'react'
import {
  fetchGlobalKpis,
  fetchTop5AllTime,
  fetchTop5Year,
} from '../../api/wildfire'
import { formatArea } from '../../utils/format'
import './KpiSection.css'

function KpiCard({ label, value, sub, icon, delay = 0, wide = false }) {
  return (
    <div
      className={`kpi-card card fade-in-up ${wide ? 'kpi-card--wide' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="kpi-card__icon">{icon}</div>
      <div className="kpi-card__label">{label}</div>
      <div className="kpi-card__value">{value}</div>
      {sub && <div className="kpi-card__sub">{sub}</div>}
    </div>
  )
}

function SkeletonCard({ wide }) {
  return (
    <div className={`kpi-card card ${wide ? 'kpi-card--wide' : ''}`}>
      <div className="skeleton" style={{ width: 32, height: 32, borderRadius: 8, marginBottom: 12 }} />
      <div className="skeleton" style={{ width: '60%', height: 14, marginBottom: 10 }} />
      <div className="skeleton" style={{ width: '80%', height: 28, marginBottom: 8 }} />
      <div className="skeleton" style={{ width: '50%', height: 12 }} />
    </div>
  )
}

function Top5Table({ data, label }) {
  if (!data) return <div className="skeleton" style={{ height: 120, borderRadius: 8 }} />
  return (
    <div className="top5">
      <div className="top5__label">{label}</div>
      {data.map((item, i) => (
        <div key={item.name} className="top5__row">
          <span className="top5__rank">{i + 1}</span>
          <span className="top5__name">{item.name}</span>
          <span className="top5__area">{formatArea(item.area)} ha</span>
        </div>
      ))}
    </div>
  )
}

export default function KpiSection() {
  const [kpis, setKpis] = useState(null)
  const [top5All, setTop5All] = useState(null)
  const [top52026, setTop52026] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [k, t5all, t52026] = await Promise.all([
          fetchGlobalKpis(),
          fetchTop5AllTime(),
          fetchTop5Year(2026),
        ])
        setKpis(k)
        setTop5All(t5all)
        setTop52026(t52026)
      } catch (err) {
        console.error('KPI fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <section className="kpi-section">
      <div className="kpi-section__header">
        <h2 className="section-title">Overview</h2>
        <p className="section-subtitle">Global wildfire burn area statistics since 2012</p>
      </div>
      <div className="kpi-grid">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard wide />
          </>
        ) : (
          <>
            <KpiCard
              delay={0}
              icon="🌍"
              label="Total Area Burned (All Time)"
              value={<span className="kpi-val">{formatArea(kpis?.totalArea)} <span className="kpi-unit">ha</span></span>}
              sub="Global cumulative since 2012"
            />
            <KpiCard
              delay={80}
              icon="📅"
              label="Avg. Area Burned Per Year"
              value={<span className="kpi-val">{formatArea(kpis?.avgPerYear)} <span className="kpi-unit">ha</span></span>}
              sub="Annual global average"
            />
            <KpiCard
              delay={160}
              icon="🔥"
              label="Total Area Burned in 2026"
              value={<span className="kpi-val">{formatArea(kpis?.total2026)} <span className="kpi-unit">ha</span></span>}
              sub="Year-to-date global total"
            />
            <div
              className="kpi-card kpi-card--wide card fade-in-up"
              style={{ animationDelay: '240ms' }}
            >
              <div className="kpi-card__icon">🏆</div>
              <div className="kpi-card__label">Top 5 Countries by Burned Area</div>
              <div className="top5-grid">
                <Top5Table data={top5All} label="All Years (2012–2026)" />
                <Top5Table data={top52026} label="This Year (2026)" />
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
