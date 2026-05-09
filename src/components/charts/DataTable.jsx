import { useEffect, useState } from 'react'
import { fetchRawData, fetchCountries, fetchYears } from '../../api/wildfire'
import { formatArea } from '../../utils/format'
import './DataTable.css'

const PAGE_SIZE = 50

export default function DataTable() {
  const [rows, setRows] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(0)
  const [countries, setCountries] = useState([])
  const [years, setYears] = useState([])
  const [filterCountry, setFilterCountry] = useState('')
  const [filterYear, setFilterYear] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMeta, setLoadingMeta] = useState(true)

  useEffect(() => {
    Promise.all([fetchCountries(), fetchYears()])
      .then(([c, y]) => {
        setCountries(c)
        setYears(y)
      })
      .finally(() => setLoadingMeta(false))
  }, [])

  useEffect(() => {
    setLoading(true)
    fetchRawData({
      page,
      pageSize: PAGE_SIZE,
      entity: filterCountry || null,
      year: filterYear ? Number(filterYear) : null,
    })
      .then(({ data, count }) => {
        setRows(data || [])
        setCount(count || 0)
      })
      .catch(err => console.error('Table error:', err))
      .finally(() => setLoading(false))
  }, [page, filterCountry, filterYear])

  const totalPages = Math.ceil(count / PAGE_SIZE)

  function handleFilter() {
    setPage(0)
  }

  return (
    <section className="chart-card card">
      <div className="chart-section">
        <div className="chart-header">
          <div>
            <div className="section-title">Raw Data Explorer</div>
            <div className="section-subtitle">
              {count.toLocaleString()} rows — filter by country or year
            </div>
          </div>
        </div>

        <div className="bar-filters">
          <div className="filter-group">
            <label className="filter-label">Country / Entity</label>
            <select value={filterCountry} onChange={e => { setFilterCountry(e.target.value); handleFilter() }} disabled={loadingMeta}>
              <option value="">All Entities</option>
              {countries.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Year</label>
            <select value={filterYear} onChange={e => { setFilterYear(e.target.value); handleFilter() }}>
              <option value="">All Years</option>
              {[...years].reverse().map(y => <option key={y} value={String(y)}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="skeleton" style={{ height: 300, borderRadius: 12 }} />
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Entity</th>
                  <th>Type</th>
                  <th>Year</th>
                  <th>Week</th>
                  <th>Area (ha)</th>
                  <th>Normalized</th>
                  <th>Z-Score</th>
                  <th>Outlier</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan="8" className="table-empty">No data found.</td></tr>
                ) : rows.map((row, i) => (
                  <tr key={i} className={row['Is Outlier'] ? 'row-outlier' : ''}>
                    <td className="td-entity">{row.Entity}</td>
                    <td className="td-type">{row.Geo_Type}</td>
                    <td>{row.Year}</td>
                    <td>{row.Week}</td>
                    <td className="td-num">{row.Area != null ? row.Area.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '—'}</td>
                    <td className="td-num">{row['Area Normalized'] != null ? row['Area Normalized'].toFixed(4) : '—'}</td>
                    <td className="td-num">{row['Area Zscore'] != null ? row['Area Zscore'].toFixed(3) : '—'}</td>
                    <td>
                      {row['Is Outlier']
                        ? <span className="badge badge--outlier">Yes</span>
                        : <span className="badge badge--normal">No</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="table-pagination">
            <button
              className="btn"
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
            >← Prev</button>
            <span className="pagination-info">
              Page {page + 1} of {totalPages.toLocaleString()}
            </span>
            <button
              className="btn"
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
            >Next →</button>
          </div>
        )}
      </div>
    </section>
  )
}
