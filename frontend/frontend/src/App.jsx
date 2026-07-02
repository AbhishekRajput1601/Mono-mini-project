import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import SubmitClaimPage from './pages/SubmitClaimPage.jsx'
import ClaimsLedgerPage from './pages/ClaimsLedgerPage.jsx'
import ReviewQueuePage from './pages/ReviewQueuePage.jsx'
import BudgetsPage from './pages/BudgetsPage.jsx'
import SummaryPage from './pages/SummaryPage.jsx'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        <Routes>
          <Route path="/" element={<SubmitClaimPage />} />
          <Route path="/claims" element={<ClaimsLedgerPage />} />
          <Route path="/review" element={<ReviewQueuePage />} />
          <Route path="/budgets" element={<BudgetsPage />} />
          <Route path="/summary" element={<SummaryPage />} />
        </Routes>
      </main>
      <footer className="border-t border-ink/10 py-5">
        <div className="max-w-6xl mx-auto px-6 text-[11px] font-mono uppercase tracking-wide text-ink/35">
          Department Expense Approval System — Mini Project
        </div>
      </footer>
    </div>
  )
}
