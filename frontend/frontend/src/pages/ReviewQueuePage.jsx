import { useEffect, useState } from 'react'
import { fetchClaims, reviewClaim } from '../api/claims'
import { extractErrorMessage } from '../api/client'
import StatusPill from '../components/StatusPill.jsx'
import Banner from '../components/Banner.jsx'
import { currency, formatDate } from '../utils/format.js'

export default function ReviewQueuePage() {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [remarks, setRemarks] = useState({})
  const [busyId, setBusyId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchClaims({ status: 'PENDING' })
      setClaims(data)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const decide = async (id, decision) => {
    setBusyId(id)
    setError('')
    setSuccess('')
    try {
      await reviewClaim(id, { decision, reviewRemark: remarks[id] || '' })
      setSuccess(`Claim #${id} marked as ${decision}.`)
      await load()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40 mb-1">Finance Manager</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Review Queue</h1>
        <p className="text-sm text-ink/55 mt-1.5">
          Approvals are checked against the department's monthly budget automatically. Rejected claims never count against budget usage.
        </p>
      </div>

      {error && <div className="mb-4"><Banner type="error" message={error} onClose={() => setError('')} /></div>}
      {success && <div className="mb-4"><Banner type="success" message={success} onClose={() => setSuccess('')} /></div>}

      {loading && <p className="text-sm text-ink/40 font-mono">Loading pending claims…</p>}

      {!loading && claims.length === 0 && (
        <div className="ledger-card p-10 text-center text-ink/40 text-sm">
          No pending claims. The review queue is clear.
        </div>
      )}

      <div className="space-y-3">
        {claims.map((c) => (
          <div key={c.id} className="ledger-card p-5">
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="font-display text-base font-semibold text-ink">{c.employeeName}</span>
                  <StatusPill status={c.status} />
                  <span className="text-xs text-ink/40 font-mono">#{c.id}</span>
                </div>
                <div className="text-sm text-ink/60 flex flex-wrap gap-x-4 gap-y-1">
                  <span><span className="text-ink/40">Dept:</span> {c.department}</span>
                  <span><span className="text-ink/40">Category:</span> {c.expenseCategory}</span>
                  <span><span className="text-ink/40">Date:</span> {formatDate(c.expenseDate)}</span>
                  <span className="font-mono font-semibold text-ink">{currency(c.amount)}</span>
                </div>
                {c.description && <p className="text-sm text-ink/55 mt-2">{c.description}</p>}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-ink/5 flex items-end gap-3">
              <div className="flex-1">
                <label className="field-label">Review Remark</label>
                <input
                  className="field-input"
                  placeholder="Optional note for this decision"
                  value={remarks[c.id] || ''}
                  onChange={(e) => setRemarks((r) => ({ ...r, [c.id]: e.target.value }))}
                />
              </div>
              <button
                className="btn-approve"
                disabled={busyId === c.id}
                onClick={() => decide(c.id, 'APPROVED')}
              >
                Approve
              </button>
              <button
                className="btn-reject"
                disabled={busyId === c.id}
                onClick={() => decide(c.id, 'REJECTED')}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
