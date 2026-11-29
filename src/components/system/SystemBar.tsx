'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { navItems, profile } from '@/content/profile';
import { paths } from '@/content/system';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { openRolePicker, useRole } from '@/lib/role';
import { layoutTop, scrollToId } from '@/lib/scroll';
import { setTheme, useTheme } from '@/lib/theme';
import { useTerminal } from '../terminal/TerminalContext';
import LocalTime from './LocalTime';

const ORDER = Object.keys(paths); // every System section, in page order
const LABEL: Record<string, string> = { about: 'whoami', lab: 'lab', skills: 'stack', work: 'repos', experience: 'log', contact: 'contact' };

// The System's chrome: a slim status bar. The path follows the section you're in, the
// numbered links match the number-key shortcuts, and the right side shows Bilal's local
// time, availability, and the switches (story, theme, terminal).
export default function SystemBar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const role = useRole();
  const theme = useTheme();
  const { setOpen, launch } = useTerminal();
  const [active, setActive] = useState<string>('home');
  const [menu, setMenu] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => setIsMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);

  // Scroll progress and the section under the bar.
  useGSAP(
    () => {
      if (role !== 'dev') return;
      gsap.to(progress.current, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: prefersReducedMotion() ? true : 0.3 } });
      if (!isHome) return;
      const update = () => {
        const line = window.scrollY + window.innerHeight * 0.35;
        let current = 'home';
        for (const id of ORDER) {
          const el = document.getElementById(id);
          if (el && el.getClientRects().length && layoutTop(el) <= line) current = id;
        }
        setActive(current);
      };
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
      update();
    },
    { dependencies: [role, isHome], revertOnUpdate: true },
  );

  // Number keys jump between sections; 0 goes to the top; ? opens the terminal's help.
  useEffect(() => {
    if (role !== 'dev') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
      if (e.key === '?') {
        e.preventDefault();
        launch('help');
        return;
      }
      if (!/^[0-9]$/.test(e.key)) return;
      const n = Number(e.key);
      const id = n === 0 ? 'top' : navItems[n - 1]?.id;
      if (!id) return;
      e.preventDefault();
      if (isHome) scrollToId(id);
      else window.location.href = id === 'top' ? '/' : `/#${id}`;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [role, isHome, launch]);

  const go = (e: React.MouseEvent, id: string) => {
    setMenu(false);
    if (!isHome) return;
    e.preventDefault();
    scrollToId(id);
    history.replaceState(null, '', `#${id}`);
  };

  const path = isHome ? paths[active] : pathname.replace(/^\//, '');
  const btn = 'px-2 py-1 text-muted transition-colors hover:text-accent';

  return (
    <header className="dev-only fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/92 font-mono text-[12px] backdrop-blur-md">
      <div className="flex h-11 items-center gap-4 px-4 sm:px-5">
        <Link href="/" className="flex min-w-0 shrink items-center whitespace-nowrap">
          <span className="text-fg">bilal</span>
          <span className="text-accent">@</span>
          <span className="text-fg">lahore</span>
          <span className="truncate text-muted">:~/portfolio{path && path !== 'README.md' ? `/${path}` : ''}</span>
          <span className="sr-only"> ({profile.name}, home)</span>
        </Link>

        <nav aria-label="Sections" className="mx-auto hidden lg:block">
          <ul className="flex items-center">
            {navItems.map((n, i) => (
              <li key={n.id}>
                <Link
                  href={`/#${n.id}`}
                  onClick={(e) => go(e, n.id)}
                  aria-current={active === n.id ? 'true' : undefined}
                  aria-keyshortcuts={String(i + 1)}
                  className={cn('block px-2.5 py-1 transition-colors', active === n.id ? 'bg-accent-soft text-fg' : 'text-muted hover:text-fg')}
                >
                  <span className="text-accent">{i + 1}</span> {LABEL[n.id] ?? n.label.toLowerCase()}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
          <span className="hidden items-center gap-2 px-2 text-muted xl:flex">
            <LocalTime />
          </span>
          <span className="hidden items-center gap-2 px-2 text-ok xl:flex" title={profile.availability}>
            <span className="sys-led" aria-hidden="true" /> remote
          </span>
          {/* Accessible names start with the visible text (screen-reader extras come after). */}
          <button type="button" onClick={openRolePicker} className={cn(btn, 'max-sm:hidden')}>
            [story]<span className="sr-only"> switch to the Story</span>
          </button>
          <button type="button" onClick={() => setTheme('toggle')} className={cn(btn, 'max-sm:hidden')}>
            [{theme === 'dark' ? 'light' : 'dark'}]<span className="sr-only"> theme</span>
          </button>
          <button type="button" onClick={() => setOpen(true)} className={btn}>
            [{isMac ? '⌘K' : 'ctrl k'}]<span className="sr-only"> open terminal</span>
          </button>
          <button type="button" onClick={() => setMenu((m) => !m)} className={cn(btn, 'lg:hidden')} aria-expanded={menu} aria-controls="sys-menu">
            [{menu ? 'close' : 'menu'}]
          </button>
        </div>
      </div>

      {/* Mobile: the same sections as a list */}
      {menu && (
        <nav id="sys-menu" aria-label="Sections" className="border-t border-line bg-bg lg:hidden">
          <ul className="py-2">
            {navItems.map((n, i) => (
              <li key={n.id}>
                <Link href={`/#${n.id}`} onClick={(e) => go(e, n.id)} className="flex gap-3 px-5 py-2.5 text-sm text-muted hover:text-fg">
                  <span className="text-accent">{i + 1}</span> ~/portfolio/{paths[n.id]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 border-t border-line px-3 py-2 sm:hidden">
            <button type="button" onClick={() => (setMenu(false), openRolePicker())} className={btn}>
              [story]
            </button>
            <button type="button" onClick={() => setTheme('toggle')} className={btn}>
              [{theme === 'dark' ? 'light' : 'dark'}]
            </button>
          </div>
        </nav>
      )}

      <div ref={progress} aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-accent" />
    </header>
  );
}
