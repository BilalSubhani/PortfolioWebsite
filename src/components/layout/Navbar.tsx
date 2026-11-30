'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { navItems, profile } from '@/content/profile';
import { storyNav } from '@/content/story';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { openRolePicker, useRole } from '@/lib/role';
import { findAnchor, scrollToId } from '@/lib/scroll';
import { setTheme, useTheme } from '@/lib/theme';

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const role = useRole();
  const theme = useTheme();
  const [active, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // Each mode has its own table of contents: sections for the System, chapters for the Story.
  const items = role === 'plain' ? storyNav : navItems;

  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;

  // Scroll progress, hide-on-scroll-down, and active-section tracking.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      gsap.to(progress.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: reduce ? true : 0.3 },
      });

      // One reusable tween: hide on scroll down, show on scroll up. Only touched when the
      // direction actually flips, never on every scroll event.
      const hide = gsap.to(header.current, { yPercent: -110, duration: reduce ? 0 : 0.4, ease: 'power3.out', paused: true });
      let hidden = false;
      const setHidden = (h: boolean) => {
        if (h === hidden) return;
        hidden = h;
        if (h) hide.play();
        else hide.reverse();
      };
      ScrollTrigger.create({
        start: 120,
        end: 'max',
        onUpdate: (self) => !menuOpenRef.current && setHidden(self.direction === 1),
        onLeaveBack: () => setHidden(false),
      });
      // Reaching for the top of the window brings the nav back.
      const reveal = (e: PointerEvent) => e.clientY < 90 && setHidden(false);
      window.addEventListener('pointermove', reveal, { passive: true });

      if (isHome) {
        // Active section from layout positions (offsetTop ignores the merge transforms,
        // which would otherwise stretch a section's range while it's being covered).
        const sections = items
          .map(({ id }) => [id, findAnchor(id)] as const)
          .filter((s): s is readonly [string, HTMLElement] => !!s[1]);
        const pageTop = (el: HTMLElement) => {
          let y = 0;
          for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
          return y;
        };
        let last: string | null = 'init';
        const update = () => {
          const line = window.scrollY + window.innerHeight * 0.45;
          let current: string | null = null;
          for (const [id, el] of sections) if (pageTop(el) <= line) current = id;
          if (current !== last) {
            last = current;
            setActive(current);
          }
        };
        ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
        update();
      }
      return () => window.removeEventListener('pointermove', reveal);
    },
    { dependencies: [isHome, role], revertOnUpdate: true },
  );

  // Slide the indicator pill under the active link. Measured against the whole row: each
  // link sits in its own positioned <li>, so link.offsetLeft would be 0 for every link.
  const activeRef = useRef<string | null>(null);
  const alignPill = (duration: number) => {
    const p = pill.current;
    const row = linksRef.current;
    const id = activeRef.current;
    const link = id ? row?.querySelector<HTMLElement>(`[data-id="${id}"]`) : null;
    if (!p || !row) return;
    if (!link) return void gsap.to(p, { autoAlpha: 0, duration: 0.25, overwrite: true });
    const r = link.getBoundingClientRect();
    const base = row.getBoundingClientRect();
    gsap.to(p, { x: r.left - base.left, width: r.width, autoAlpha: 1, duration, ease: 'power3.out', overwrite: true });
  };
  // Re-align if the layout shifts (window resize, web fonts finishing loading).
  useEffect(() => {
    const realign = () => alignPill(0);
    window.addEventListener('resize', realign);
    document.fonts?.ready.then(realign);
    return () => window.removeEventListener('resize', realign);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useGSAP(
    () => {
      activeRef.current = active;
      alignPill(prefersReducedMotion() ? 0 : 0.5);
    },
    { dependencies: [active] },
  );

  // Mobile menu open/close timeline.
  useGSAP(
    () => {
      const m = menu.current;
      if (!m) return;
      const items = m.querySelectorAll('[data-menu-item]');
      if (menuOpen) {
        document.documentElement.style.overflow = 'hidden';
        gsap.set(m, { display: 'flex' });
        gsap.fromTo(m, { clipPath: 'circle(0% at calc(100% - 2.5rem) 2rem)' }, { clipPath: 'circle(150% at calc(100% - 2.5rem) 2rem)', duration: 0.7, ease: 'power3.inOut' });
        gsap.fromTo(items, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, delay: 0.25, duration: 0.6 });
      } else if (m.style.display === 'flex') {
        document.documentElement.style.overflow = '';
        gsap.to(m, {
          clipPath: 'circle(0% at calc(100% - 2.5rem) 2rem)',
          duration: 0.5,
          ease: 'power3.inOut',
          onComplete: () => void gsap.set(m, { display: 'none' }),
        });
      }
    },
    { dependencies: [menuOpen] },
  );

  const go = (e: React.MouseEvent, id: string) => {
    setMenuOpen(false);
    if (isHome) {
      e.preventDefault();
      scrollToId(id);
      history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-md bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      {/* The Story's masthead; the System has its own status bar (SystemBar). Quiet on
          purpose: a name, the chapters, and two small switches. */}
      <header ref={header} className="story-only fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/90 font-serif backdrop-blur-md">
        <div ref={progress} aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-accent" />
        <nav aria-label="Chapters" className="container-x flex h-16 items-center justify-between gap-6">
          <Link href="/" className="text-lg tracking-[-0.01em] whitespace-nowrap" aria-label={`${profile.name}, home`}>
            {profile.name}
          </Link>

          <ul ref={linksRef} className="relative hidden items-center gap-1 lg:flex">
            <span ref={pill} aria-hidden="true" className="absolute bottom-1 left-0 h-px bg-accent opacity-0" />
            {items.map((item) => (
              <li key={item.id} className="relative">
                <Link
                  href={`/#${item.id}`}
                  data-id={item.id}
                  onClick={(e) => go(e, item.id)}
                  aria-current={active === item.id ? 'true' : undefined}
                  className={cn('block px-3 py-2 text-[15px] italic transition-colors', active === item.id ? 'text-fg' : 'text-muted hover:text-fg')}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1 text-sm">
            <button type="button" onClick={openRolePicker} className="px-2 py-2 text-muted transition-colors hover:text-accent max-sm:hidden" aria-label="Switch to the System">
              The System
            </button>
            <span aria-hidden="true" className="text-line max-sm:hidden">/</span>
            <button
              type="button"
              onClick={() => setTheme('toggle')}
              className="px-2 py-2 text-muted italic transition-colors hover:text-accent max-sm:hidden"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? 'Day' : 'Night'}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="relative z-[60] px-2 py-2 text-fg italic lg:hidden"
              aria-label={menuOpen ? 'Close contents' : 'Open contents'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? 'Close' : 'Contents'}
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menu}
        id="mobile-menu"
        className="story-only fixed inset-0 z-40 hidden flex-col justify-between bg-bg px-6 pt-24 pb-10 font-serif lg:hidden"
        aria-hidden={!menuOpen}
        {...(!menuOpen && { inert: true })}
      >
        <div>
          <p data-menu-item className="text-sm text-accent italic">Contents</p>
          <ol className="mt-4 border-t border-line">
            {items.map((item, i) => (
              <li key={item.id} data-menu-item className="border-b border-line">
                <Link href={`/#${item.id}`} onClick={(e) => go(e, item.id)} className="flex items-baseline gap-4 py-3 text-[clamp(1.6rem,7vw,2.25rem)] leading-tight">
                  <span className="w-8 text-sm text-muted italic tabular-nums">{storyNav[i]?.mark ?? i + 1}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <div data-menu-item className="flex flex-wrap items-center justify-between gap-4 text-base">
          <button type="button" onClick={() => (setMenuOpen(false), setTimeout(openRolePicker, 400))} className="text-accent">
            Switch to the System
          </button>
          <button type="button" onClick={() => setTheme('toggle')} className="text-muted italic">
            {theme === 'dark' ? 'Day' : 'Night'}
          </button>
        </div>
      </div>
    </>
  );
}
