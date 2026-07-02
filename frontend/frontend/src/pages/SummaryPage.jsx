import { useEffect, useState } from 'react'
import { fetchSummary } from '../api/summary'
import { fetchOptions } from '../api/meta'
import { extractErrorMessage } from '../api/client'
import Banner from '../components/Banner.jsx'
import { currency, monthLabel, MONTH_NAMES } from '../utils/format.js'

const now = new Date()

export default function SummaryPage() {
  const [options, setOptions] = useState({ departments: [] })
  const [department, setDepartment] = useState('')
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchOptions().then((o) => {
      setOptions(o)
      if (o.departments?.length) setDepartment(o.departments[0])
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (department) load()
  }, [department]) // eslint-disable-line react-hooks/exhaustive-deps

  const load = async () => {
    if (!department) return
    setLoading(true)
    setError('')
    try {
      const data = await fetchSummary(department, month, year)
      setSummary(data)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const usedPct = summary && summary.monthlyBudget > 0
    ? Math.min(100, (summary.totalApprovedExpense / summary.monthlyBudget) * 100)
    : 0

  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40 mb-1">Reporting</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Monthly Finance Summary</h1>
        <p className="text-sm text-ink/55 mt-1.5">Budget usage and claim counts for a department in a given month.</p>
      </div>

      <div className="ledger-card p-4 mb-6">
        <div className="grid grid-cols-4 gap-3 items-end">
          <div>
            <label className="field-label">Department</label>
            <select className="field-input" value={department} onChange={(e) => setDepartment(e.target.value)}>
              {options.departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Month</label>
            <select className="field-input" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Year</label>
            <input type="number" className="field-input font-mono" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <button onClick={load} className="btn-primary h-[38px]" disabled={loading}>
            {loading ? 'Loading…' : 'View Summary'}
          </button>
        </div>
      </div>

      {error && <div className="mb-4"><Banner type="error" message={error} onClose={() => setError('')} /></div>}

      {summary && (
        <div className="space-y-6">
          <div className="ledger-card p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                {summary.department} — {monthLabel(summary.month)} {summary.year}
              </h2>
              <span className="font-mono text-xs text-ink/40">{usedPct.toFixed(1)}% of budget used</span>
            </div>
            <div className="h-2 rounded-full bg-ink/5 overflow-hidden mb-6">
              <div
                className={`h-full ${usedPct >= 100 ? 'bg-[#A8432E]' : usedPct >= 75 ? 'bg-amber-550' : 'bg-teal-650'}`}
                style={{ width: `${usedPct}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-4">
              <SummaryStat label="Monthly Budget" value={currency(summary.monthlyBudget)} />
              <SummaryStat label="Approved Expense" value={currency(summary.totalApprovedExpense)} accent="teal" />
              <SummaryStat label="Pending Expense" value={currency(summary.totalPendingExpense)} accent="amber" />
              <SummaryStat
                label="Remaining Budget"
                value={currency(summary.remainingBudget)}
                accent={summary.remainingBudget < 0 ? 'red' : undefined}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <CountCard label="Pending Claims" count={summary.pendingClaimsCount} accent="amber" />
            <CountCard label="Approved Claims" count={summary.approvedClaimsCount} accent="teal" />
            <CountCard label="Rejected Claims" count={summary.rejectedClaimsCount} accent="red" />
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryStat({ label, value, accent }) {
  const colors = {
    teal: 'text-teal-650',
    amber: 'text-amber-550',
    red: 'text-[#A8432E]',
  }
  return (
    <div>
      <p className="field-label">{label}</p>
      <p className={`font-mono text-xl font-semibold ${colors[accent] || 'text-ink'}`}>{value}</p>
    </div>
  )
}

function CountCard({ label, count, accent }) {
  const colors = {
    teal: 'border-teal-650/25 bg-teal-650/5',
    amber: 'border-amber-550/25 bg-amber-550/5',
    red: 'border-[#A8432E]/25 bg-[#A8432E]/5',
  }
  return (
    <div className={`ledger-card p-5 border ${colors[accent]}`}>
      <p className="field-label">{label}</p>
      <p className="font-display text-3xl font-semibold text-ink">{count}</p>
    </div>
  )
}
