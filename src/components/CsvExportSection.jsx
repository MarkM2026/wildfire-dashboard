import { useRef, useState } from 'react'
import { fetchAllRowsForCsv } from '../api/wildfire'
import './CsvExportSection.css'

function rowsToCsv(rows) {
  if (!rows.length) return ''
  const headers = [
    'id', 'Entity', 'Code', 'Geo_Type', 'Year', 'Week',
    'Area', 'Area Normalized', 'Area Zscore', 'Area Log', 'Is Outlier'
  ]
  const escape = (val) => {
    if (val === null || val === undefined) return ''
    const str = String(val)
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str
  }
  const lines = [headers.join(',')]
  for (const row of rows) {
    lines.push([
      escape(row.id),
      escape(row.Entity),
      escape(row.Code),
      escape(row.Geo_Type),
      escape(row.Year),
      escape(row.Week),
      escape(row.Area),
      escape(row['Area Normalized']),
      escape(row['Area Zscore']),
      escape(row['Area Log']),
      escape(row['Is Outlier']),
    ].join(','))
  }
  return lines.join('\n')
}

export default function CsvExportSection() {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [rowCount, setRowCount] = useState(null)
  const abortRef = useRef(false)

  async function handleExport() {
    setStatus('loading')
    setProgress(0)
    abortRef.current = false

    try {
      const rows = await fetchAllRowsForCsv((pct) => {
        if (!abortRef.current) setProgress(pct)
      })

      if (abortRef.current) return

      setRowCount(rows.length)
      const csv = rowsToCsv(rows)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `wildfire_data_${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      URL.revokeObjectURL(url)
      setStatus('done')
    } catch (err) {
      console.error('CSV export error:', err)
      setStatus('error')
    }
  }

  function handleReset() {
    abortRef.current = true
    setStatus('idle')
    setProgress(0)
    setRowCount(null)
  }

  return (
    <section className="chart-card card csv-section">
      <div className="chart-section">
        <div className="csv-inner">
          <div className="csv-icon">📥</div>
          <div className="csv-text">
            <div className="section-title">Download Raw Data</div>
            <div className="section-subtitle">
              Export the full wildfire dataset as a CSV file directly from Supabase.
              Includes all countries, continents, and global rows from 2012 to 2026.
            </div>
          </div>
          <div className="csv-action">
            {status === 'idle' && (
              <button className="csv-btn" onClick={handleExport}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export CSV
              </button>
            )}
            {status === 'loading' && (
              <div className="csv-progress-wrap">
                <div className="csv-progress-bar">
                  <div className="csv-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <span className="csv-progress-label">Fetching… {progress}%</span>
              </div>
            )}
            {status === 'done' && (
              <div className="csv-done">
                <span className="csv-done__text">
                  ✅ Downloaded {rowCount?.toLocaleString()} rows
                </span>
                <button className="export-btn" onClick={handleReset}>Export again</button>
              </div>
            )}
            {status === 'error' && (
              <div className="csv-done">
                <span style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>
                  ❌ Export failed. Check console.
                </span>
                <button className="export-btn" onClick={handleReset}>Retry</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
