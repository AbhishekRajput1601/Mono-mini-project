import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Submit Claim', end: true },
  { to: '/claims', label: 'Claims Ledger' },
  { to: '/review', label: 'Review Queue' },
  { to: '/budgets', label: 'Department Budgets' },
  { to: '/summary', label: 'Monthly Summary' },
]

export default function NavBar() {
  return (
    <header className="border-b border-ink/10 bg-[#F6F3EC]/95 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-ink text-[#F6F3EC] flex items-center justify-center font-display font-semibold text-sm">
              DE
            </div>
            <div>
              <p className="font-display text-[15px] font-semibold leading-none text-ink">
                Department Expense Approval
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40 mt-1">
                Ledger &amp; Budget Control
              </p>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `px-3 py-2 text-[13px] font-medium rounded-sm transition-colors ${
                    isActive
                      ? 'bg-ink text-white'
                      : 'text-ink/60 hover:text-ink hover:bg-ink/5'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  )
}
