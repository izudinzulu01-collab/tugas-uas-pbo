export default function Stars({ value = 0, count }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className="relative inline-block whitespace-nowrap tracking-widest text-neutral-300" aria-label={`Rating ${value} dari 5`}>
        <span className="absolute inset-y-0 left-0 overflow-hidden text-brand" style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>★★★★★
      </span>
      {count != null && <span className="text-neutral-500">{count ? `${value} (${count})` : 'Belum ada rating'}</span>}
    </span>
  )
}
