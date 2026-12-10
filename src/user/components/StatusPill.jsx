import { cn } from '@/user/lib/utils';
import { BOOKING_STATUS, JOB_STATUS, PAYMENT_STATUS } from '../../format.js';

// Colours for the colour names in format.js. Green, amber and red keep their meaning.
const colors = {
  info: 'bg-secondary text-secondary-foreground',
  warn: 'bg-amber-100 text-amber-900',
  on: 'bg-green-100 text-green-900',
  off: 'bg-red-100 text-red-900',
  done: 'bg-primary text-primary-foreground',
};

const maps = { job: JOB_STATUS, booking: BOOKING_STATUS, payment: PAYMENT_STATUS };

// kind: "job", "booking" or "payment"
export default function StatusPill({ kind, value, className }) {
  const [label, color] = maps[kind][value] ?? [value, 'info'];
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', colors[color], className)}>
      {label}
    </span>
  );
}
