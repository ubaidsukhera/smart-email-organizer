// rows are { label, value, mine }; mine bars use the darker colour
export function Bars({ rows }) {
  const max = Math.max(...rows.map(r => r.value), 1)
  return rows.map(({ label, value, mine }) => (
    <div className="bar" key={label}>
      <span>{label}</span>
      <div>
        {/* the width comes from the data, so it cannot be a fixed class */}
        <i style={{ width: `${(value / max) * 100}%` }} className={mine ? 'have' : undefined} />
      </div>
      <b>{value}</b>
    </div>
  ))
}
