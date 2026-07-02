import { useEffect, useState } from 'react'
import { fetchBudgets, createBudget, updateBudget, deleteBudget } from '../api/budgets'
import { fetchOptions } from '../api/meta'
import { extractErrorMessage } from '../api/client'
import Banner from '../components/Banner.jsx'
import { currency, monthLabel } from '../utils/format.js'

const now = new Date()

const emptyForm = {
  department: '',
  budgetMonth: now.getMonth() + 1,
  budgetYear: now.getFullYear(),
  budgetAmount: '',
}

export default function BudgetsPage() {
  const [options, setOptions] = useState({ departments: [] })
  const [budgets, setBudgets] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchOptions().then(setOptions).catch(() => {})
    load()
  }, [])

  const load = async () => {
    try {
      const data = await fetchBudgets()
      setBudgets(data)
    } catch (err) {
      setError(extractErrorMessage(err))
    }
  }

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const startEdit = (b) => {
    setEditingId(b.id)
    setForm({
      department: b.department,
      budgetMonth: b.budgetMonth,
      budgetYear: b.budgetYear,
      budgetAmount: b.budgetAmount,
    })
    setError('')
    setSuccess('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.department || !form.budgetMonth || !form.budgetYear || !form.budgetAmount) {
      setError('All fields are required.')
      return
    }
    if (Number(form.budgetAmount) <= 0) {
      setError('Budget amount must be greater than zero.')
      return
    }

    const payload = {
      department: form.department,
      budgetMonth: Number(form.budgetMonth),
      budgetYear: Number(form.budgetYear),
      budgetAmount: Number(form.budgetAmount),
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await updateBudget(editingId, payload)
        setSuccess('Budget updated successfully.')
      } else {
        await createBudget(payload)
        setSuccess('Budget created successfully.')
      }
      cancelEdit()
      await load()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    setError('')
    setSuccess('')
    try {
      await deleteBudget(id)
      setSuccess('Budget removed.')
      await load()
    } catch (err) {
      setError(extractErrorMessage(err))
    }
  }

  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40 mb-1">Finance Manager</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Department Budgets</h1>
        <p className="text-sm text-ink/55 mt-1.5">
          Each department can have exactly one budget per month/year. Approvals are blocked once this limit is reached.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="ledger-card p-5 col-span-1 h-fit">
          <h2 className="font-display text-base font-semibold mb-4">
            {editingId ? `Edit Budget #${editingId}` : 'New Monthly Budget'}
          </h2>

          {error && <div className="mb-3"><Banner type="error" message={error} onClose={() => setError('')} /></div>}
          {success && <div className="mb-3"><Banner type="success" message={success} onClose={() => setSuccess('')} /></div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">Department *</label>
              <select className="field-input" value={form.department} onChange={update('department')}>
                <option value="">Select department</option>
                {options.departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label">Month *</label>
                <input type="number" min="1" max="12" className="field-input font-mono" value={form.budgetMonth} onChange={update('budgetMonth')} />
              </div>
              <div>
                <label className="field-label">Year *</label>
                <input type="number" min="2000" className="field-input font-mono" value={form.budgetYear} onChange={update('budgetYear')} />
              </div>
            </div>
            <div>
              <label className="field-label">Budget Amount (₹) *</label>
              <input type="number" min="0.01" step="0.01" className="field-input font-mono" value={form.budgetAmount} onChange={update('budgetAmount')} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving…' : editingId ? 'Update Budget' : 'Create Budget'}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit} className="px-4 py-2.5 text-sm rounded-sm border border-ink/15 text-ink/60 hover:bg-ink/5">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="ledger-card col-span-2 overflow-hidden h-fit">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left font-mono text-[11px] uppercase tracking-wide text-ink/45">
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3 text-right">Budget</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {budgets.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-ink/40 text-sm">No budgets defined yet.</td></tr>
              )}
              {budgets.map((b) => (
                <tr key={b.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
                  <td className="px-4 py-3 font-medium text-ink">{b.department}</td>
                  <td className="px-4 py-3 text-ink/70">{monthLabel(b.budgetMonth)} {b.budgetYear}</td>
                  <td className="px-4 py-3 text-right font-mono">{currency(b.budgetAmount)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => startEdit(b)} className="text-xs font-mono uppercase text-ink/50 hover:text-ink mr-3">edit</button>
                    <button onClick={() => handleDelete(b.id)} className="text-xs font-mono uppercase text-[#A8432E]/70 hover:text-[#A8432E]">delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
