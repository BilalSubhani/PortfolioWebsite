'use client';

import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

// A number the reader scrolls through: it starts at the "before" value and climbs (or
// shrinks) to the "after" value as the block passes, held in place by a sticky frame.
// The server renders the final value, so without JS or with reduced motion it's simply
// the answer.
export default function StoryNumber({
  kind,
  from,
  to,
  unit,
  caption,
}: {
  kind: 'count' | 'shrink';
  from: number;
  to: number;
  unit: string;
  caption: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  const fmt = (v: number) =>
    kind === 'shrink' ? (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2)) : Math.round(v).toLocaleString('en-US');
  // The bar shows the value against the bigger of the two, on a straight scale: that's
  // what makes 50 next to 16,000 (or 0.25 s next to 20 s) look as small as it is.
  const share = (v: number) => v / Math.max(from, to);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const state = { p: 0 };
      // Geometric, not linear: every bit of scroll multiplies the value by the same amount,
      // so the climb reads evenly from 50 all the way to 16,000.
      const value = (p: number) => from * Math.pow(to / from, p);
      const render = () => {
        const v = value(state.p);
        num.current!.textContent = fmt(v);
        bar.current!.style.transform = `scaleX(${share(v)})`;
      };
      render();
      gsap.to(state, {
        p: 1,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 },
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="story-number relative my-10 h-[120svh] sm:h-[140svh]">
      <figure className="sticky top-[24svh]">
        <p className="font-serif text-[clamp(4.5rem,15vw,11rem)] leading-[0.9] tracking-[-0.045em] text-accent tabular-nums">
          <span ref={num}>{fmt(to)}</span>
        </p>
        <p className="mt-2 font-serif text-[clamp(1.25rem,2.4vw,1.75rem)] italic">{unit}</p>
        <div className="relative mt-8 h-px w-full bg-line" aria-hidden="true">
          <span ref={bar} className="absolute -top-px left-0 h-[3px] w-full origin-left bg-accent" style={{ transform: `scaleX(${share(to)})` }} />
        </div>
        <p className="mt-2 flex justify-between gap-4 font-sans text-xs text-muted">
          <span>
            Before: {fmt(from)} {unit}
          </span>
          <span>
            After: {fmt(to)} {unit}
          </span>
        </p>
        <figcaption className="mt-6 font-serif text-[1.3rem] leading-relaxed">{caption}</figcaption>
      </figure>
    </div>
  );
}
