import { cn } from '@/lib/utils/cn';

/** Small tracked-out label. Used above nearly every section heading. */
export default function Eyebrow({ children, className }: { children: string; className?: string }) {
  return (
    <p
      className={cn(
        'text-[length:var(--text-2xs)] tracking-[0.18em] text-[var(--muted)] uppercase',
        className,
      )}
    >
      {children}
    </p>
  );
}
