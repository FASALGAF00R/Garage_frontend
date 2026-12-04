import { useEffect, useRef, useState } from 'react';
import { cn } from '@/user/lib/utils';

// Fades its content up the first time it is scrolled into view.
// The "motion-safe:" classes leave everything visible and still for people who turn animations off.
export default function Reveal({ as: Tag = 'div', delay = 0, className, children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      // "delay" (milliseconds) makes neighbouring items appear one after another.
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-out',
        !shown && 'motion-safe:translate-y-8 motion-safe:opacity-0',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
