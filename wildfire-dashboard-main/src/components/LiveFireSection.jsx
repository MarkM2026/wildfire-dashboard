import { useEffect, useRef, useState, useCallback } from 'react'
import './LiveFireSection.css'

const FIRMS_KEY = import.meta.env.VITE_NASA_FIRMS_KEY
const POLL_INTERVAL = 60_000 // 60 seconds
const FEED_URL = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${FIRMS_KEY}/VIIRS_SNPP_NRT/world/1`

/* ── Parse NASA FIRMS CSV response ── */
function parseCsv(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim())
  return lines.slice(1).map(line => {
    const vals = line.split(',')
    const row = {}
    headers.forEach((h, i) => { row[h] = vals[i]?.trim() ?? '' })
    return row
  }).filter(r => r.latitude && r.longitude)
}

/* ── Confidence label normalizer ── */
function normalizeConf(raw) {
  if (!raw) return 'nominal'
  const v = raw.toLowerCase()
  if (v === 'h' || v === 'high') return 'high'
  if (v === 'l' || v === 'low') return 'low'
  return 'nominal'
}

/* ── Format acq_time "HHMM" → "HH:MM UTC" ── */
function formatTime(acqDate, acqTime) {
  try {
    const t = String(acqTime).padStart(4, '0')
    return `${acqDate} ${t.slice(0, 2)}:${t.slice(2)} UTC`
  } catch { return '—' }
}

/* ── Brightness display ── */
function formatBright(val) {
  const n = parseFloat(val)
  if (isNaN(n)) return '—'
  return `${n.toFixed(0)} K`
}

const CONF_COLOR = { high: '#ef4444', nominal: '#f97316', low: '#facc15' }
const CONF_LABEL = { high: 'High', nominal: 'Nominal', low: 'Low' }

export default function LiveFireSection() {
  const [detections, setDetections] = useState([])
  const [lastUpdated, setLastUpdated] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | live | error
  const [paused, setPaused] = useState(false)
  const [secondsAgo, setSecondsAgo] = useState(0)
  const intervalRef = useRef(null)
  const tickRef = useRef(null)
  const pausedRef = useRef(false)

  const fetchFires = useCallback(async () => {
    if (pausedRef.current) return
    setStatus('loading')
    try {
      const res = await fetch(FEED_URL)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      const rows = parseCsv(text)
      setDetections(rows)
      setLastUpdated(new Date())
      setSecondsAgo(0)
      setStatus('live')
    } catch (err) {
      console.error('FIRMS fetch error:', err)
      setStatus('error')
    }
  }, [])

  // Initial fetch + polling
  useEffect(() => {
    fetchFires()
    intervalRef.current = setInterval(fetchFires, POLL_INTERVAL)

    // Seconds-ago ticker
    tickRef.current = setInterval(() => {
      setSecondsAgo(s => s + 1)
    }, 1000)

    // Pause polling when tab is hidden
    const handleVisibility = () => {
      pausedRef.current = document.hidden
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      clearInterval(intervalRef.current)
      clearInterval(tickRef.current)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [fetchFires])

  function togglePause() {
    const next = !paused
    setPaused(next)
    pausedRef.current = next
    if (!next) fetchFires() // resume → fetch immediately
  }

  // Stats
  const total = detections.length
  const byConf = { high: 0, nominal: 0, low: 0 }
  for (const d of detections) byConf[normalizeConf(d.confidence)]++
  const highPct = total ? Math.round((byConf.high / total) * 100) : 0
  const nomPct  = total ? Math.round((byConf.nominal / total) * 100) : 0
  const lowPct  = total ? Math.round((byConf.low / total) * 100) : 0

  const updatedLabel = (() => {
    if (status === 'loading') return 'Updating…'
    if (status === 'error')   return 'Error fetching'
    if (!lastUpdated)         return 'Waiting…'
    if (secondsAgo < 60)      return `${secondsAgo}s ago`
    return `${Math.floor(secondsAgo / 60)}m ago`
  })()

  // Most recent 200 for the feed (already sorted by API)
  const feed = detections.slice(0, 200)

  return (
    <section className="chart-card card live-section">
      <div className="chart-section">

        {/* Header */}
        <div className="chart-header">
          <div className="live-title-group">
            <div className="section-title">
              🛰️ Live Active Fire Detections
            </div>
            <div className="section-subtitle">
              NASA FIRMS · VIIRS SNPP Near Real-Time · Last 24 hours global · Polls every 60s
            </div>
          </div>
          <div className="live-header-right">
            {status === 'live' && (
              <div className="live-badge">
                <span className="live-dot" />
                LIVE
              </div>
            )}
            {status === 'loading' && (
              <div className="live-badge live-badge--loading">
                <span className="live-spinner" />
                LOADING
              </div>
            )}
            {status === 'error' && (
              <div className="live-badge live-badge--error">⚠ ERROR</div>
            )}
            <button
              className="export-btn"
              onClick={togglePause}
              title={paused ? 'Resume polling' : 'Pause polling'}
            >
              {paused ? '▶ Resume' : '⏸ Pause'}
            </button>
          </div>
        </div>

        {/* KPI strip */}
        <div className="live-kpi-strip">
          <div className="live-kpi">
            <div className="live-kpi__val">{total.toLocaleString()}</div>
            <div className="live-kpi__label">Total Detections</div>
          </div>
          <div className="live-kpi">
            <div className="live-kpi__val" style={{ color: CONF_COLOR.high }}>
              {byConf.high.toLocaleString()}
            </div>
            <div className="live-kpi__label">High Confidence</div>
          </div>
          <div className="live-kpi">
            <div className="live-kpi__val" style={{ color: CONF_COLOR.nominal }}>
              {byConf.nominal.toLocaleString()}
            </div>
            <div className="live-kpi__label">Nominal Confidence</div>
          </div>
          <div className="live-kpi">
            <div className="live-kpi__val" style={{ color: CONF_COLOR.low }}>
              {byConf.low.toLocaleString()}
            </div>
            <div className="live-kpi__label">Low Confidence</div>
          </div>
          <div className="live-kpi">
            <div className="live-kpi__val live-kpi__val--sm">{updatedLabel}</div>
            <div className="live-kpi__label">Last Updated</div>
          </div>
        </div>

        {/* Confidence breakdown bars */}
        {total > 0 && (
          <div className="live-conf-bars">
            <div className="live-conf-row">
              <span className="live-conf-label">High</span>
              <div className="live-conf-track">
                <div className="live-conf-fill" style={{ width: `${highPct}%`, background: CONF_COLOR.high }} />
              </div>
              <span className="live-conf-pct">{highPct}%</span>
            </div>
            <div className="live-conf-row">
              <span className="live-conf-label">Nominal</span>
              <div className="live-conf-track">
                <div className="live-conf-fill" style={{ width: `${nomPct}%`, background: CONF_COLOR.nominal }} />
              </div>
              <span className="live-conf-pct">{nomPct}%</span>
            </div>
            <div className="live-conf-row">
              <span className="live-conf-label">Low</span>
              <div className="live-conf-track">
                <div className="live-conf-fill" style={{ width: `${lowPct}%`, background: CONF_COLOR.low }} />
              </div>
              <span className="live-conf-pct">{lowPct}%</span>
            </div>
          </div>
        )}

        {/* Detection feed */}
        <div className="live-feed-header">
          <span className="live-feed-title">Recent Detections</span>
          <span className="live-feed-sub">Showing latest {feed.length} of {total.toLocaleString()}</span>
        </div>

        {status === 'idle' || (status === 'loading' && total === 0) ? (
          <div className="skeleton" style={{ height: 280, borderRadius: 12 }} />
        ) : status === 'error' && total === 0 ? (
          <div className="live-empty">
            ⚠️ Could not load fire data. Check your NASA FIRMS API key or network.
          </div>
        ) : (
          <div className="live-feed">
            {feed.map((d, i) => {
              const conf = normalizeConf(d.confidence)
              return (
                <div key={i} className="live-feed__row">
                  <span className="live-feed__fire" style={{ color: CONF_COLOR[conf] }}>🔥</span>
                  <span className="live-feed__coords">
                    {parseFloat(d.latitude).toFixed(2)}°, {parseFloat(d.longitude).toFixed(2)}°
                  </span>
                  <span
                    className="live-feed__conf"
                    style={{ color: CONF_COLOR[conf], borderColor: CONF_COLOR[conf] }}
                  >
                    {CONF_LABEL[conf]}
                  </span>
                  <span className="live-feed__bright">{formatBright(d.bright_ti4 || d.brightness)}</span>
                  <span className="live-feed__time">{formatTime(d.acq_date, d.acq_time)}</span>
                </div>
              )
            })}
          </div>
        )}

      </div>
    </section>
  )
}