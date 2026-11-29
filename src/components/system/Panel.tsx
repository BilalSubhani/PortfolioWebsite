import { navItems } from '@/content/profile';
import { paths } from '@/content/system';
import { cn } from '@/lib/cn';

// One System section: a path line (with its number-key shortcut, if it has one), a title,
// an optional intro, then the content. No reveal animations: a tool shows its state at once.
export default function Panel({
  id,
  title,
  intro,
  meta,
  children,
  className,
}: {
  id: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const key = navItems.findIndex((n) => n.id === id) + 1;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('border-t border-line py-20 sm:py-24', className)}>
      <div className="container-x">
        <header className="mb-10 sm:mb-12">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
            <span className="text-accent" title={key ? `Press ${key} to jump here` : undefined}>
              {key ? `[${key}]` : '[·]'}
            </span>
            <span>~/portfolio/{paths[id] ?? id}</span>
            {meta && <span className="ml-auto">{meta}</span>}
          </p>
          <h2 id={`${id}-title`} data-perch className="mt-4 max-w-3xl text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.025em]">
            {title}
          </h2>
          {intro && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
