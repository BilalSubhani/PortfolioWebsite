import { navItems } from '@/content/profile';
import { paths } from '@/content/system';
import { cn } from '@/lib/cn';

// One System section: a path line (with its number-key shortcut, if it has one), a title,
// an optional intro, then the content. No reveal animations: a tool shows its state at once.
// On a page of its own (e.g. /contact) it's the page's h1 and its path is given directly.
export default function Panel({
  id,
  title,
  intro,
  meta,
  children,
  className,
  as: Heading = 'h2',
  path,
}: {
  id: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  as?: 'h1' | 'h2';
  path?: string;
}) {
  const key = Heading === 'h2' ? navItems.findIndex((n) => n.id === id) + 1 : 0;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('border-t border-line py-20 sm:py-24', className)}>
      <div className="container-x">
        <header className="mb-10 sm:mb-12">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
            <span className="text-accent" title={key ? `Press ${key} to jump here` : undefined}>
              {key ? `[${key}]` : '[·]'}
            </span>
            <span>{path ?? `~/portfolio/${paths[id] ?? id}`}</span>
            {meta && <span className="ml-auto">{meta}</span>}
          </p>
          <Heading
            id={`${id}-title`}
            data-perch
            className={cn(
              'mt-4 max-w-3xl leading-[1.05] font-semibold tracking-[-0.025em]',
              Heading === 'h1' ? 'text-[clamp(2.4rem,5.5vw,4rem)]' : 'text-[clamp(2rem,4.4vw,3.25rem)]',
            )}
          >
            {title}
          </Heading>
          {intro && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
