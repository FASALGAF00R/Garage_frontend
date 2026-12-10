// "2026-12-04T10:00:00Z" -> "4 Dec 2026"
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// "2026-12-04" -> "4 Dec 2026". For dates without a time, which must not move with the time zone.
export const formatDay = (value) =>
  value ? new Date(`${value}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

// "2026-12-04T10:00:00Z" -> "4 Dec, 3:30 pm"
export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// "18:30" -> "6:30 pm"
export const formatTime = (value) => {
  if (!value) return '';
  const [hours, minutes] = value.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
};

export const formatHours = (opening, closing) =>
  opening && closing ? `${formatTime(opening)} – ${formatTime(closing)}` : '';

// 4030 -> "₹4,030", 4030.5 -> "₹4,030.50"
export const formatMoney = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount ?? 0);

// Today as "YYYY-MM-DD" in India, for date inputs.
export const todayInIndia = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

// The date "days" from today in India, as "YYYY-MM-DD".
export function daysFromToday(days) {
  const date = new Date(`${todayInIndia()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Label and colour name for each status. The colour names are .status classes in styles.css.
export const JOB_STATUS = {
  received: ['Received', 'info'],
  in_progress: ['In progress', 'warn'],
  ready: ['Ready for pickup', 'on'],
  delivered: ['Delivered', 'done'],
  cancelled: ['Cancelled', 'off'],
};

export const BOOKING_STATUS = {
  requested: ['Requested', 'warn'],
  confirmed: ['Confirmed', 'on'],
  declined: ['Declined', 'off'],
  cancelled: ['Cancelled', 'off'],
  checked_in: ['Checked in', 'done'],
};

export const PAYMENT_STATUS = {
  none: ['No bill yet', 'info'],
  unpaid: ['Unpaid', 'off'],
  partial: ['Part paid', 'warn'],
  paid: ['Paid', 'on'],
};

export const PAYMENT_METHODS = [
  ['cash', 'Cash'],
  ['upi', 'UPI'],
  ['card', 'Card'],
  ['bank', 'Bank transfer'],
  ['other', 'Other'],
];
export const methodName = (method) => PAYMENT_METHODS.find(([value]) => value === method)?.[1] ?? method;

export const FUEL_TYPES = [
  ['petrol', 'Petrol'],
  ['diesel', 'Diesel'],
  ['cng', 'CNG'],
  ['electric', 'Electric'],
  ['hybrid', 'Hybrid'],
  ['other', 'Other'],
];
export const GST_RATES = [0, 5, 12, 18, 28];
