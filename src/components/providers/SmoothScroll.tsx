'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { scrollToId, setLenis } from '@/lib/scroll';

// Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
export default function SmoothScroll() {
  useEffect(() => {
    // A /#section link: the browser can't scroll to a section in the hidden mode's tree, so
    // resolve it to the visible one (a Story chapter can stand in for a System section).
    const hash = decodeURIComponent(location.hash.slice(1));
    const t = hash ? setTimeout(() => scrollToId(hash, { immediate: true }), 120) : undefined;
    // In-page #links go through the same resolver, for the same reason. (Lenis's own anchor
    // handling would scroll to the hidden mode's zero-size element.) Handlers that already
    // took care of a click (the nav) call preventDefault, so they're left alone.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash || url.hash === '#main') return; // skip link: keep native focus move
      if (scrollToId(decodeURIComponent(url.hash.slice(1)))) {
        e.preventDefault();
        history.replaceState(null, '', url.hash);
      }
    };
    document.addEventListener('click', onClick);
    if (prefersReducedMotion())
      return () => {
        clearTimeout(t);
        document.removeEventListener('click', onClick);
      };

    const lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 });
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      clearTimeout(t);
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
