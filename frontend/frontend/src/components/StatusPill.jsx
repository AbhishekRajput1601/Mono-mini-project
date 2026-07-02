export default function StatusPill({ status }) {
  const styles = {
    PENDING: 'bg-amber-550/10 text-amber-550 border-amber-550/30',
    APPROVED: 'bg-teal-650/10 text-teal-650 border-teal-650/30',
    REJECTED: 'bg-[#A8432E]/10 text-[#A8432E] border-[#A8432E]/30',
  }
  return (
    <span className={`status-pill ${styles[status] || 'bg-ink/5 text-ink/60 border-ink/15'}`}>
      {status}
    </span>
  )
}
