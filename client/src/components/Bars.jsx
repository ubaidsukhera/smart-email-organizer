// rows are { label, value, mine, description }; mine bars use the darker colour
export function Bars({ rows }) {
  const max = Math.max(...rows.map(r => r.value), 1)
  return rows.map(({ label, value, mine, description }) => (
    <div className="bar" key={label} role={description ? 'group' : undefined} aria-label={description}>
      <span>{label}</span>
      <div>
        <svg className="bar-fill" aria-hidden="true">
          <rect width={`${(value / max) * 100}%`} height="100%" rx="3" className={mine ? 'have' : undefined} />
        </svg>
      </div>
      <b>{value}</b>
    </div>
  ))
}
