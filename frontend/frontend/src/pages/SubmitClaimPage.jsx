import { useEffect, useState } from 'react'
import { submitClaim } from '../api/claims'
import { fetchOptions } from '../api/meta'
import { extractErrorMessage } from '../api/client'
import Banner from '../components/Banner.jsx'

const today = () => new Date().toISOString().slice(0, 10)

const emptyForm = {
  employeeName: '',
  department: '',
  expenseCategory: '',
  amount: '',
  expenseDate: today(),
  description: '',
}

export default function SubmitClaimPage() {
  const [options, setOptions] = useState({ departments: [], categories: [] })
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchOptions().then(setOptions).catch(() => {})
  }, [])

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.employeeName || !form.department || !form.expenseCategory || !form.amount || !form.expenseDate) {
      setError('Please fill in all required fields.')
      return
    }
    if (Number(form.amount) <= 0) {
      setError('Amount must be greater than zero.')
      return
    }

    setSubmitting(true)
    try {
      const claim = await submitClaim({ ...form, amount: Number(form.amount) })
      setSuccess(`Claim #${claim.id} submitted successfully and is now Pending review.`)
      setForm(emptyForm)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40 mb-1">Employee · New Entry</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Submit an Expense Claim</h1>
        <p className="text-sm text-ink/55 mt-1.5">
          Every claim is recorded as <span className="font-mono text-amber-550">Pending</span> until the
          Finance Manager reviews it against the department's monthly budget.
        </p>
      </div>

      <div className="ledger-card p-6 space-y-5">
        {error && <Banner type="error" message={error} onClose={() => setError('')} />}
        {success && <Banner type="success" message={success} onClose={() => setSuccess('')} />}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Employee Name *</label>
              <input
                className="field-input"
                placeholder="e.g. Priya Sharma"
                value={form.employeeName}
                onChange={update('employeeName')}
              />
            </div>
            <div>
              <label className="field-label">Department *</label>
              <select className="field-input" value={form.department} onChange={update('department')}>
                <option value="">Select department</option>
                {options.departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Expense Category *</label>
              <select className="field-input" value={form.expenseCategory} onChange={update('expenseCategory')}>
                <option value="">Select category</option>
                {options.categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Amount (₹) *</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className="field-input font-mono"
                placeholder="0.00"
                value={form.amount}
                onChange={update('amount')}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Expense Date *</label>
            <input
              type="date"
              className="field-input"
              value={form.expenseDate}
              onChange={update('expenseDate')}
            />
          </div>

          <div>
            <label className="field-label">Description</label>
            <textarea
              className="field-input min-h-[90px] resize-y"
              placeholder="Brief note about this expense"
              value={form.description}
              onChange={update('description')}
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <p className="text-xs text-ink/40 font-mono">Status on submit: PENDING</p>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
