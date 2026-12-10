// "2026-12-04T10:00:00Z" -> "4 Dec 2026"
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// "18:30" -> "6:30 pm"
const formatTime = (value) => {
  const [hours, minutes] = value.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
};

export const formatHours = (opening, closing) =>
  opening && closing ? `${formatTime(opening)} – ${formatTime(closing)}` : '';
