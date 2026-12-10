import { useRef, type ReactNode, type PointerEvent, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useBus } from '@/lib/bus';

type Props = {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  strength?: number;
  external?: boolean;
  ariaLabel?: string;
  cursor?: string;
};

export function MagneticButton({ children, to, href, onClick, type = 'button', className = '', strength = 0.35, external, ariaLabel, cursor }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const bus = useBus();

  const move = (e: PointerEvent<HTMLElement>) => {
    if (bus.reducedMotion || e.pointerType === 'touch') return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
    if (inner.current) inner.current.style.transform = `translate3d(${dx * strength * 0.4}px, ${dy * strength * 0.4}px, 0)`;
    bus.lens.x = cx;
    bus.lens.y = cy;
    bus.lens.radius = Math.max(r.width, r.height) * 0.9;
    bus.lens.target = 1;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
    if (inner.current) inner.current.style.transform = '';
    bus.lens.target = 0;
  };

  const cls = `group relative inline-flex items-center justify-center whitespace-nowrap transition-transform duration-500 ease-spring press ${className}`;
  const content = (
    <span ref={inner} className="relative inline-flex items-center gap-3 transition-transform duration-500 ease-spring">
      {children}
    </span>
  );

  if (to) {
    return (
      <Link
        ref={(n) => (ref.current = n)}
        to={to}
        onClick={onClick}
        className={cls}
        onPointerMove={move}
        onPointerLeave={leave}
        aria-label={ariaLabel}
        data-cursor={cursor}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        ref={(n) => (ref.current = n)}
        href={href}
        onClick={onClick}
        className={cls}
        onPointerMove={move}
        onPointerLeave={leave}
        aria-label={ariaLabel}
        data-cursor={cursor}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      ref={(n) => (ref.current = n)}
      type={type}
      onClick={onClick}
      className={cls}
      onPointerMove={move}
      onPointerLeave={leave}
      aria-label={ariaLabel}
      data-cursor={cursor}
    >
      {content}
    </button>
  );
}
