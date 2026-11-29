'use client';

import { useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap';

// Cycles through curated quotes with a GSAP cross-fade while the footer is on screen.
// Styling comes from the caller: each site mode sets quotes in its own type.
export default function QuoteRotator({
  quotes,
  className,
  textClassName,
  authorClassName,
}: {
  quotes: { text: string; author: string }[];
  className?: string;
  textClassName?: string;
  authorClassName?: string;
}) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLQuoteElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      let timer: ReturnType<typeof setInterval> | undefined;
      const next = () =>
        gsap.to(ref.current, {
          autoAlpha: 0,
          y: -10,
          duration: 0.4,
          ease: 'power2.in',
          onComplete: () => {
            setI((x) => (x + 1) % quotes.length);
            gsap.fromTo(ref.current, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 });
          },
        });
      const st = ScrollTrigger.create({
        trigger: ref.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          clearInterval(timer);
          if (self.isActive) timer = setInterval(next, 6000);
        },
      });
      return () => {
        clearInterval(timer);
        st.kill();
      };
    },
    { dependencies: [quotes.length] },
  );

  const q = quotes[i];
  return (
    <figure className={className}>
      <blockquote ref={ref}>
        <p className={textClassName}>“{q.text}”</p>
        <figcaption className={cn(authorClassName)}>— {q.author}</figcaption>
      </blockquote>
    </figure>
  );
}
