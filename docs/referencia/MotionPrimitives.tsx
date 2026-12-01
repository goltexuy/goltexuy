'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

/**
 * Isolated microscopic perpetual pulse indicator.
 * Memoized so parent layouts never re-render during infinite status animation.
 */
export const LiveSyncPulse = React.memo(function LiveSyncPulse({
  label,
}: {
  label: string;
}) {
  return (
    <span className="ds-liquid-glass inline-flex items-center gap-2.5 rounded-full bg-pitch-card/85 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary backdrop-blur-md">
      <span className="relative flex h-2 w-2 items-center justify-center">
        <motion.span
          aria-hidden="true"
          className="absolute inline-flex h-full w-full rounded-full bg-primary-container motion-reduce:hidden"
          animate={{ scale: [1, 2.2, 1], opacity: [0.65, 0, 0.65] }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-container" />
      </span>
      <span className="ds-trim-both">{label}</span>
    </span>
  );
});

interface MagneticActionProps {
  children: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  variant?: 'primary' | 'glass';
  className?: string;
  type?: 'button' | 'submit';
}

/**
 * Magnetic micro-physics button driven strictly by Framer Motion values
 * outside the React render cycle (zero useState for cursor tracking).
 */
export function MagneticAction({
  children,
  href,
  target,
  rel,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
}: MagneticActionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 100, damping: 20 });
  const springY = useSpring(rawY, { stiffness: 100, damping: 20 });

  const x = useTransform(springX, (v) => v * 0.22);
  const y = useTransform(springY, (v) => v * 0.22);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    rawX.set(event.clientX - (rect.left + rect.width / 2));
    rawY.set(event.clientY - (rect.top + rect.height / 2));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const baseStyles =
    variant === 'primary'
      ? 'bg-primary-container text-on-primary border border-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_-12px_var(--ds-glass-shadow)] hover:bg-surface-tint'
      : 'ds-liquid-glass bg-pitch-card/80 text-text-primary backdrop-blur-md hover:border-primary-container/70 hover:bg-pitch-card-hover';

  const sharedClasses = `ds-trim-both min-h-12 inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-3 font-display text-[18px] font-bold tracking-[0.03em] transition-colors duration-200 active:scale-[0.98] active:-translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container ${baseStyles} ${className}`;

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block"
    >
      {href ? (
        <a href={href} target={target} rel={rel} className={sharedClasses}>
          {children}
        </a>
      ) : (
        <button type={type} onClick={onClick} className={sharedClasses}>
          {children}
        </button>
      )}
    </motion.div>
  );
}
