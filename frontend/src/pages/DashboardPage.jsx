import { useCallback, useEffect, useState } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

export default function DashboardPage() {
  const { refreshUser } = useAuth()
  const [summary, setSummary] = useState(null)
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadSummary = useCallback(async () => {
    const data = await api.dashboardSummary()
    setSummary(data)
    await refreshUser()
  }, [refreshUser])

  useEffect(() => {
    loadSummary().catch((err) => setError(err.message))
  }, [loadSummary])

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const response = await api.predict({ text })
      setResult(response)
      setText('')
      await loadSummary()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const doughnutData = {
    labels: ['Real', 'Fake'],
    datasets: [
      {
        data: [summary?.real_count ?? 0, summary?.fake_count ?? 0],
        backgroundColor: ['#2f7d56', '#b24a2e'],
        borderWidth: 0,
      },
    ],
  }

  const barData = {
    labels: summary?.chart_labels ?? [],
    datasets: [
      {
        label: 'Searches',
        data: summary?.chart_values ?? [],
        backgroundColor: '#c96a2f',
        borderRadius: 12,
      },
    ],
  }

  return (
    <div className="dashboard-grid-shell">
      <section className="panel analyzer-panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Analyzer</p>
            <h2>Run a new check</h2>
          </div>
          <span className="pill ready">{summary?.credits_remaining ?? '--'} credits left</span>
        </div>
        <form className="form" onSubmit={submit}>
          <label>Text to analyze</label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} />
          <div className="actions">
            <button className="primary" disabled={loading || text.trim().length < 20}>{loading ? 'Analyzing...' : 'Analyze text'}</button>
          </div>
        </form>
        {error && <p className="error">{error}</p>}
        {result && (
          <div className={`result-score ${result.label.toLowerCase()}`}>
            <strong>{result.label}</strong>
            <span>{Math.round(result.confidence * 100)}% confidence</span>
            <p>{result.reason}</p>
          </div>
        )}
      </section>

      <section className="panel metrics-panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Analytics</p>
            <h2>Search patterns</h2>
          </div>
        </div>
        <div className="chart-grid">
          <div className="chart-card"><Doughnut data={doughnutData} /></div>
          <div className="chart-card"><Bar data={barData} /></div>
        </div>
      </section>

      <section className="panel history-panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">History</p>
            <h2>Recent searches</h2>
          </div>
        </div>
        <div className="history-list">
          {(summary?.recent_searches ?? []).map((item) => (
            <article key={item.id} className="history-item">
              <div className={`history-badge ${item.label.toLowerCase()}`}>{item.label}</div>
              <p>{item.text}</p>
              <small>{new Date(item.created_at).toLocaleString()}</small>
            </article>
          ))}
          {!summary && <p>Loading your dashboard...</p>}
        </div>
      </section>
    </div>
  )
}
