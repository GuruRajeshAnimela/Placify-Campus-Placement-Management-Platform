import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ value = 0 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let rafId;
    const duration = 550;
    const start = performance.now();
    const from = 0;

    const step = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (elapsed < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return <span>{display.toLocaleString()}</span>;
}

export function StatCard({ label, value, hint, icon: Icon, highlight = false }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 transition-colors hover:border-[#343B46]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#8B949E]">{label}</p>
          <p className={`mt-2.5 text-3xl font-semibold tracking-tight ${highlight ? 'text-[#9EFF00]' : 'text-white'}`}>
            {typeof value === 'number' ? <AnimatedCounter value={value} /> : value}
          </p>
          {hint && <p className="mt-1.5 text-xs text-[#6E7681]">{hint}</p>}
        </div>
        {Icon && (
          <div className={`rounded-lg border p-2.5 ${highlight ? 'border-[#84F40C]/30 bg-[#84F40C]/10 text-[#9EFF00]' : 'border-[#252A32] bg-[#121417] text-[#8B949E]'}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || '').toUpperCase();
  let cls = 'border-[#252A32] bg-[#121417] text-[#8B949E]';

  if (['APPROVED', 'SELECTED', 'ELIGIBLE', 'PLACED', 'OPEN', 'COMPLETED'].includes(s)) {
    cls = 'border-[#84F40C]/30 bg-[#84F40C]/10 text-[#9EFF00]';
  } else if (['SHORTLISTED', 'CURRENT', 'SCHEDULED'].includes(s)) {
    cls = 'border-[#84F40C]/25 bg-[#84F40C]/8 text-[#84F40C]';
  } else if (['PENDING', 'IN_PROGRESS'].includes(s)) {
    cls = 'border-amber-500/25 bg-amber-500/10 text-amber-300';
  } else if (['REJECTED', 'NOT_SELECTED', 'NOT_ELIGIBLE', 'CLOSED', 'CANCELLED'].includes(s)) {
    cls = 'border-rose-500/25 bg-rose-500/10 text-rose-300';
  }

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide ${cls}`}>
      {s.replaceAll('_', ' ')}
    </span>
  );
}

export function SkeletonCard({ rows = 3 }) {
  return (
    <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-3 animate-pulse">
      <div className="h-3.5 w-1/3 rounded bg-[#252A32]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-3 w-full rounded bg-[#252A32]/70" />
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 w-full ${maxWidth} max-h-[88vh] overflow-y-auto rounded-2xl border border-[#252A32] bg-[#121417] p-6 shadow-2xl`}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#252A32]">
              <div>
                <h3 className="text-base font-semibold text-white">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-[#8B949E]">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="rounded-lg border border-[#252A32] bg-[#1C2026] p-1.5 text-[#8B949E] hover:text-white transition-colors"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-xl border border-dashed border-[#252A32] bg-[#121417]/60 px-6 py-12 text-center">
      {Icon && (
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#252A32] bg-[#1C2026] text-[#8B949E]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h4 className="text-sm font-medium text-white">{title}</h4>
      <p className="mt-1 text-xs text-[#8B949E] max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
