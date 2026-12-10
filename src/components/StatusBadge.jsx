// A small coloured label. "map" is one of JOB_STATUS, BOOKING_STATUS or PAYMENT_STATUS.
export default function StatusBadge({ map, value }) {
  const [label, color] = map[value] ?? [value, 'info'];
  return <span className={`status ${color}`}>{label}</span>;
}
