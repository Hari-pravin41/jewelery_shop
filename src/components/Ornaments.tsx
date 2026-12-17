
/**
 * Temple-art ornaments, all drawn as line-art SVG in `currentColor` so they take
 * the gold (or ink) of whatever they sit in. They live in the margins, cards and
 * sections around the film — never on top of it.
 */

/** Quarter flourish for the corners of a card frame. Rotate with CSS for the other corners. */
export function Corner({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="0.9" className={className} aria-hidden>
      <path d="M1 39 V14 Q1 1 14 1 H39" />
      <path d="M6 39 V16 Q6 6 16 6 H39" strokeWidth="0.5" />
      <path d="M14 14 l4 -4 l4 4 l-4 4 Z" fill="currentColor" stroke="none" />
      <circle cx="26" cy="6" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="6" cy="26" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Inset double-rule frame with corner flourishes. Fills its (relative) parent. */
export function OrnamentFrame({className = ''}: {className?: string}) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-3 ${className}`}>
      <span className="absolute inset-0 rounded-[14px] border border-current opacity-25" />
      <Corner className="absolute top-0 left-0 size-8" />
      <Corner className="absolute top-0 right-0 size-8 [transform:scaleX(-1)]" />
      <Corner className="absolute bottom-0 left-0 size-8 [transform:scaleY(-1)]" />
      <Corner className="absolute right-0 bottom-0 size-8 [transform:scale(-1,-1)]" />
    </div>
  );
}

/** Line · diamond · line. */
export function Divider({className = '', ...rest}: {className?: string} & Record<string, unknown>) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`} {...rest}>
      <span className="h-px flex-1 bg-current opacity-40" />
      <svg width="14" height="14" viewBox="-7 -7 14 14" fill="currentColor">
        <path d="M0 -6 L6 0 L0 6 L-6 0Z" />
        <path d="M0 -2.4 L2.4 0 L0 2.4 L-2.4 0Z" fill="none" stroke="var(--color-ink)" strokeWidth="0.7" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-40" />
    </div>
  );
}
