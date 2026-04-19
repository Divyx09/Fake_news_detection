import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'

export default function HistoryPage() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(12)
  const [label, setLabel] = useState('all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize])

  const loadHistory = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.dashboardHistory({ page, pageSize, label })
      setItems(response.items)
      setTotal(response.total)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [label, page, pageSize])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  return (
    <section className="history-explorer">
      <header className="history-header">
        <div>
          <p className="panel-kicker">Search Archive</p>
          <h2>History Explorer</h2>
          <p className="history-subtitle">Review all predictions with timestamps, confidence, and model rationale.</p>
        </div>

        <div className="history-controls">
          <label htmlFor="history-label">Filter</label>
          <select
            id="history-label"
            value={label}
            onChange={(event) => {
              setPage(1)
              setLabel(event.target.value)
            }}
          >
            <option value="all">All results</option>
            <option value="real">Real only</option>
            <option value="fake">Fake only</option>
          </select>
        </div>
      </header>

      <div className="history-meta">
        <strong>{total}</strong>
        <span>Total searches</span>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="history-table-wrap">
        <table className="history-table">
          <thead>
            <tr>
              <th>Result</th>
              <th>Confidence</th>
              <th>News Text</th>
              <th>Reason</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={5} className="history-empty">No history found for this filter.</td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <span className={`history-badge ${item.label.toLowerCase()}`}>{item.label}</span>
                </td>
                <td>{Math.round(item.confidence * 100)}%</td>
                <td className="cell-text">{item.text}</td>
                <td className="cell-reason">{item.reason}</td>
                <td>{new Date(item.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="history-pagination">
        <button
          type="button"
          className="secondary"
          disabled={page <= 1 || loading}
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
        >
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          type="button"
          className="secondary"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
        >
          Next
        </button>
      </footer>
    </section>
  )
}
