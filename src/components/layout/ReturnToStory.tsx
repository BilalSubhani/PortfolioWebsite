'use client';

import { useEffect, useRef, useState } from 'react';
import { LuArrowLeft } from 'react-icons/lu';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useRole } from '@/lib/role';
import { scrollToId } from '@/lib/scroll';
import { switchRole } from './RolePicker';

const KEY = 'bs-return';

// Remember where in the Story a reader left from when a link hands them to the System.
export const leaveStoryFrom = (chapterId: string) => {
  try {
    sessionStorage.setItem(KEY, chapterId);
  } catch {
    /* storage unavailable */
  }
};

// A reader the Story sent over to the System (e.g. "Take me to the lab") may not know
// they've changed modes, or how to get back. Until they go back or switch themselves,
// keep a plain way home on screen: "← Back to the story", which returns them to the
// chapter they left. It follows them around the System for the rest of the visit.
export default function ReturnToStory() {
  const role = useRole();
  const [from, setFrom] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY);
      // Back in the Story by any route: the trip is over.
      if (role === 'plain' && saved) {
        sessionStorage.removeItem(KEY);
        saved = null;
      }
    } catch {
      /* ignore */
    }
    setFrom(role === 'dev' ? saved : null);
  }, [role]);

  useEffect(() => {
    if (!from || !bar.current || prefersReducedMotion()) return;
    gsap.fromTo(bar.current, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, delay: 0.6, ease: 'power3.out' });
  }, [from]);

  if (!from) return null;

  const back = () => {
    const chapter = from;
    switchRole('plain');
    setTimeout(() => scrollToId(chapter, { align: 'fit', immediate: true }), 700);
  };

  return (
    <div ref={bar} className="dev-only fixed bottom-5 left-1/2 z-40 -translate-x-1/2" role="region" aria-label="Return to the story">
      <div className="flex items-center gap-3 border border-line bg-surface py-2 pr-2 pl-4 font-mono text-xs whitespace-nowrap text-muted shadow-xl shadow-black/30">
        <span className="max-sm:hidden">you’re in the System</span>
        <button
          type="button"
          onClick={back}
          className="pill inline-flex items-center gap-2 border border-accent/50 bg-accent-soft px-3 py-2 font-serif text-sm text-fg italic transition-colors hover:border-accent"
        >
          <LuArrowLeft className="h-3.5 w-3.5" /> Back to the story
        </button>
      </div>
    </div>
  );
}
