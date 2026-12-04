// "18:30" -> "6:30 pm"
const formatTime = (value) => {
  const [hours, minutes] = value.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
};

export const formatHours = (opening, closing) =>
  opening && closing ? `${formatTime(opening)} – ${formatTime(closing)}` : '';
