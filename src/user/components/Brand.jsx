import { Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/user/lib/utils';
import { brand } from '../content.js';

export default function Brand({ className }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2 text-lg font-bold', className)}>
      <span className="bg-brand flex size-9 items-center justify-center rounded-lg text-white ring-1 ring-white/40">
        <Wrench className="size-5" aria-hidden="true" />
      </span>
      {brand}
    </Link>
  );
}
