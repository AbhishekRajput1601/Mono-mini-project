export default function Banner({ type = 'error', message, onClose }) {
  if (!message) return null
  const styles = {
    error: 'bg-[#A8432E]/8 border-[#A8432E]/30 text-[#A8432E]',
    success: 'bg-teal-650/8 border-teal-650/30 text-teal-650',
  }
  return (
    <div className={`border rounded-sm px-4 py-3 text-sm flex items-start justify-between gap-4 ${styles[type]}`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="text-xs font-mono uppercase tracking-wide opacity-60 hover:opacity-100">
          dismiss
        </button>
      )}
    </div>
  )
}
