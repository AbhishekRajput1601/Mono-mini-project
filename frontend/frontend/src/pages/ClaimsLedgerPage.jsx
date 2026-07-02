import { useEffect, useState } from 'react'
import { fetchClaims } from '../api/claims'
import { fetchOptions } from '../api/meta'
import { extractErrorMessage } from '../api/client'
import StatusPill from '../components/StatusPill.jsx'
import Banner from '../components/Banner.jsx'
import { currency, formatDate, MONTH_NAMES } from '../utils/format.js'

const now = new Date()

export default function ClaimsLedgerPage() {
  const [options, setOptions] = useState({ departments: [], categories: [] })
  const [filters, setFilters] = useState({ department: '', month: '', year: '', status: '', category: '' })
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOptions().then(setOptions).catch(() => {})
  }, [])

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const cleaned = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
      const data = await fetchClaims(cleaned)
      setClaims(data)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const update = (field) => (e) => setFilters((f) => ({ ...f, [field]: e.target.value }))

  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40 mb-1">All Records</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Claims Ledger</h1>
        <p className="text-sm text-ink/55 mt-1.5">Filter expense claims by department, month, status, and category.</p>
      </div>

      <div className="ledger-card p-4 mb-6">
        <div className="grid grid-cols-5 gap-3 items-end">
          <div>
            <label className="field-label">Department</label>
            <select className="field-input" value={filters.department} onChange={update('department')}>
              <option value="">All</option>
              {options.departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Month</label>
            <select className="field-input" value={filters.month} onChange={update('month')}>
              <option value="">All</option>
              {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Year</label>
            <input
              type="number"
              className="field-input font-mono"
              placeholder={String(now.getFullYear())}
              value={filters.year}
              onChange={update('year')}
            />
          </div>
          <div>
            <label className="field-label">Status</label>
            <select className="field-input" value={filters.status} onChange={update('status')}>
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div>
            <label className="field-label">Category</label>
            <select className="field-input" value={filters.category} onChange={update('category')}>
              <option value="">All</option>
              {options.categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={load} className="btn-primary" disabled={loading}>
            {loading ? 'Loading…' : 'Apply Filters'}
          </button>
        </div>
      </div>

      {error && <div className="mb-4"><Banner type="error" message={error} onClose={() => setError('')} /></div>}

      <div className="ledger-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left font-mono text-[11px] uppercase tracking-wide text-ink/45">
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Remark</th>
            </tr>
          </thead>
          <tbody>
            {claims.length === 0 && !loading && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-ink/40 text-sm">No claims found for the selected filters.</td></tr>
            )}
            {claims.map((c) => (
              <tr key={c.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
                <td className="px-4 py-3 font-medium text-ink">{c.employeeName}</td>
                <td className="px-4 py-3 text-ink/70">{c.department}</td>
                <td className="px-4 py-3 text-ink/70">{c.expenseCategory}</td>
                <td className="px-4 py-3 text-ink/70 font-mono text-xs">{formatDate(c.expenseDate)}</td>
                <td className="px-4 py-3 text-right font-mono">{currency(c.amount)}</td>
                <td className="px-4 py-3"><StatusPill status={c.status} /></td>
                <td className="px-4 py-3 text-ink/50 text-xs max-w-[180px] truncate" title={c.reviewRemark || ''}>
                  {c.reviewRemark || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
