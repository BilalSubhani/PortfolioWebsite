'use client';

import { useRef, useState } from 'react';
import { chapters, epilogue } from '@/content/story';
import { cn } from '@/lib/cn';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';
import { useRole } from '@/lib/role';
import { scrollToEl } from '@/lib/scroll';

const MARKS = [...chapters.map((c, i) => ({ id: c.id, mark: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i], title: c.title })), { id: epilogue.id, mark: 'E', title: epilogue.title }];

// A quiet table of contents in the margin (wide screens): where you are in the story,
// and a way to jump to any chapter.
export default function StoryRail() {
  const role = useRole();
  const [active, setActive] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (role !== 'plain') return;
      MARKS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(id),
          onLeaveBack: () => id === MARKS[0].id && setActive(null),
        });
      });
    },
    { dependencies: [role], revertOnUpdate: true },
  );

  return (
    <nav ref={root} aria-label="Chapters" className="story-rail fixed top-1/2 left-6 z-30 hidden -translate-y-1/2 2xl:block">
      <ol className="space-y-1.5">
        {MARKS.map(({ id, mark, title }) => {
          const on = active === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => scrollToEl(document.getElementById(id))}
                aria-current={on ? 'true' : undefined}
                className={cn('group flex items-center gap-3 py-1 font-serif text-sm transition-colors', on ? 'text-accent' : 'text-muted/60 hover:text-fg')}
              >
                <span className="w-6 text-right tabular-nums italic">{mark}</span>
                <span
                  className={cn(
                    'whitespace-nowrap transition-[opacity,transform] duration-300',
                    on ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
                  )}
                >
                  {title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
