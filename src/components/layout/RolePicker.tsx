'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LuArrowRight, LuX } from 'react-icons/lu';
import { profile } from '@/content/profile';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { hasChosenRole, type Role, ROLES, setRole, useRole } from '@/lib/role';
import { setTheme } from '@/lib/theme';
import { capturePlace, restorePlace } from '@/lib/scroll';

// Switches mode and keeps the visitor's place: the two modes lay sections out differently,
// so we restore "same section, same depth" rather than the same scrollY.
export function switchRole(role: Role) {
  if (document.documentElement.dataset.role === role) {
    setRole(role); // still records the choice (first visit) and clears html.needs-role
    return;
  }
  const main = document.getElementById('main');
  const place = capturePlace();
  const apply = () => {
    setRole(role);
    restorePlace(place);
    ScrollTrigger.refresh();
    // Components that read the role re-render a frame later; settle once more after that.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        restorePlace(place);
        ScrollTrigger.refresh();
      }),
    );
  };
  if (!main || prefersReducedMotion()) return apply();
  gsap
    .timeline()
    .to(main, { autoAlpha: 0.15, duration: 0.2, ease: 'power2.in' })
    .add(apply)
    .to(main, { autoAlpha: 1, duration: 0.4, ease: 'power3.out' });
}

// The picker shows the choice instead of describing it: each half is already drawn in
// its own mode's language (a terminal for the system, a page of prose for the story).
// Hover widens a half; picking one sweeps it across the screen and drops you in.
export default function RolePicker() {
  const current = useRole();
  const [open, setOpen] = useState(false);
  const [firstVisit, setFirstVisit] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  // First visit: this is the first screen. Later: only on request (nav button, terminal).
  useEffect(() => {
    if (document.documentElement.classList.contains('needs-role') && !hasChosenRole()) {
      setFirstVisit(true);
      setOpen(true);
    }
    const onOpen = () => {
      setFirstVisit(false);
      setOpen(true);
    };
    window.addEventListener('role:open', onOpen);
    return () => window.removeEventListener('role:open', onOpen);
  }, []);

  useEffect(() => {
    const d = ref.current;
    const el = root.current;
    if (!d || !el) return;
    const q = gsap.utils.selector(el);
    if (open && !d.open) {
      busy.current = false;
      gsap.set([d, ...q('[data-side]'), ...q('[data-side-content]')], { clearProps: 'all' });
      d.showModal();
      d.focus(); // not the first button: that would frame a whole half before anyone has chosen
      // A first visit's picker is already painted from the server HTML (see globals.css), so
      // it shows before JavaScript loads; replaying the intro over it would only flash.
      if (prefersReducedMotion() || firstVisit) return;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (!firstVisit) tl.fromTo(d, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
      tl.fromTo(q('[data-side="dev"]'), { xPercent: -6, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.8 }, 0)
        .fromTo(q('[data-side="plain"]'), { xPercent: 6, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.8 }, 0.08)
        // …while the story sets its first lines.
        .fromTo(q('[data-line]'), { yPercent: 105 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07 }, 0.2)
        .fromTo(q('[data-chrome]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.4);
      // The terminal types itself out, in order: a command types, then its output prints.
      let at = 0.25;
      q('[data-type], [data-out]').forEach((line) => {
        if (line.hasAttribute('data-type')) {
          tl.fromTo(line, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.28, ease: 'steps(16)' }, at);
          at += 0.34;
        } else {
          tl.fromTo(line, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at);
          at += 0.05;
        }
      });
      // Never leave the intro half-played (e.g. an effect re-run): jump to the end instead.
      return () => void tl.progress(1).kill();
    }
    if (!open && d.open) {
      if (prefersReducedMotion()) d.close();
      else gsap.to(d, { autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: () => d.close() });
    }
  }, [open, firstVisit]);

  const close = useCallback(() => {
    if (!hasChosenRole()) setRole('dev'); // dismissing keeps the default, and we don't ask again
    setOpen(false);
  }, []);

  const choose = (role: Role) => {
    if (busy.current) return;
    busy.current = true;
    const el = root.current!;
    const d = ref.current!;
    if (prefersReducedMotion()) {
      switchRole(role);
      setOpen(false);
      return;
    }
    // The Story is set on paper. Only a first pick decides that: a saved theme is respected.
    let themed = false;
    try {
      themed = !!localStorage.getItem('theme');
    } catch {
      /* ignore */
    }
    if (role === 'plain' && !themed) setTheme('light');
    const q = gsap.utils.selector(el);
    const other = role === 'dev' ? 'plain' : 'dev';
    gsap
      .timeline({ defaults: { ease: 'power3.inOut' } })
      .to(q(`[data-side="${other}"] [data-side-content]`), { autoAlpha: 0, duration: 0.25 }, 0)
      .to(q('[data-chrome]'), { autoAlpha: 0, duration: 0.25 }, 0)
      .to(q(`[data-side="${role}"]`), { flexGrow: 60, duration: 0.75 }, 0.05)
      .add(() => switchRole(role))
      .to(d, { autoAlpha: 0, duration: 0.45, ease: 'power2.out', onComplete: () => setOpen(false) }, '+=0.1');
  };

  const here = (r: Role) => !firstVisit && current === r;

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby="pick-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="picker-dialog fixed inset-0 m-0 rounded-none h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#0e0d0b] p-0 outline-none backdrop:bg-transparent"
    >
      <div ref={root} className="picker relative flex h-full flex-col md:flex-row">
        <h2 id="pick-title" className="sr-only">
          Two ways to explore {profile.name}’s portfolio
        </h2>

        {/* ---------- The system ---------- */}
        <button
          type="button"
          data-side="dev"
          onClick={() => choose('dev')}
          className="pick-side relative flex min-h-0 flex-1 basis-0 flex-col overflow-hidden bg-[#0e0d0b] text-left text-[#e8e0d2]"
        >
          <span data-side-content className="flex h-full flex-col justify-between gap-6 p-6 pt-16 sm:p-10 lg:p-14">
            <span aria-hidden="true" className="block font-mono text-[12px] leading-6 text-[#a89b88] sm:text-[13px] sm:leading-7">
              <span data-type className="block">
                <span className="text-[#c18b60]">~/bilal</span> $ <span className="text-[#e8e0d2]">whoami</span>
              </span>
              <span data-out className="block text-[#e8e0d2]">
                {profile.name.toLowerCase()} · full-stack engineer · team lead
              </span>
              <span data-type className="mt-3 block max-sm:hidden">
                <span className="text-[#c18b60]">~/bilal</span> $ <span className="text-[#e8e0d2]">cat receipts.log</span>
              </span>
              <span className="grid grid-cols-[7.5ch_1fr] gap-x-4 max-sm:hidden">
                <span data-out className="text-right text-[#9cb380] tabular-nums">16,000</span>
                <span data-out>req/s ticket bursts, up from 50</span>
                <span data-out className="text-right text-[#9cb380] tabular-nums">250</span>
                <span data-out>AI calls at once, one server</span>
                <span data-out className="text-right text-[#9cb380] tabular-nums">−70%</span>
                <span data-out>speech costs, self-hosted TTS</span>
              </span>
              <span data-type className="mt-3 block">
                <span className="text-[#c18b60]">~/bilal</span> $ <span className="pick-caret" />
              </span>
            </span>

            <span className="block">
              <span className="block font-mono text-[11px] tracking-[0.2em] text-[#c18b60] uppercase">
                {ROLES.dev.kicker}
                {here('dev') && <span className="ml-3 text-[#9cb380]">● you are here</span>}
              </span>
              <span className="mt-3 block font-mono text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.03em]">
                Show me the system
              </span>
              <span className="mt-3 block max-w-sm text-sm leading-relaxed text-[#a89b88]">{ROLES.dev.tagline}</span>
              <span className="pick-cta mt-6 inline-flex items-center gap-2 font-mono text-xs text-[#e8e0d2]">
                [ enter <LuArrowRight className="h-3.5 w-3.5" /> ]
              </span>
            </span>
          </span>
        </button>

        {/* ---------- The story ---------- */}
        <button
          type="button"
          data-side="plain"
          onClick={() => choose('plain')}
          className="pick-side relative flex min-h-0 flex-1 basis-0 flex-col overflow-hidden bg-[#efe7d8] text-left text-[#221c15]"
        >
          <span data-side-content className="flex h-full flex-col justify-between gap-6 p-6 max-md:pb-14 sm:p-10 sm:max-md:pb-14 md:pt-16 lg:p-14">
            <span aria-hidden="true" className="block max-w-xl font-serif">
              <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em] text-sm text-[#8f5527] italic">
                <span data-line className="block">
                  Chapter one
                </span>
              </span>
              <span className="mt-3 block text-[clamp(1.5rem,2.9vw,2.6rem)] leading-[1.15] tracking-[-0.01em]">
                <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
                  <span data-line className="block">
                    The support system crashed
                  </span>
                </span>
                <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
                  <span data-line className="block">
                    at fifty requests a second.
                  </span>
                </span>
                <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em] text-[#8f5527] italic">
                  <span data-line className="block">
                    Now it takes bursts of sixteen thousand.
                  </span>
                </span>
              </span>
              <span className="mt-4 -mb-[0.14em] block overflow-hidden pb-[0.14em] text-base text-[#6b5f50] max-sm:hidden">
                <span data-line className="block">
                  This is how it happened, told without the jargon.
                </span>
              </span>
            </span>

            <span className="block">
              <span className="block font-serif text-sm text-[#8f5527] italic">
                {ROLES.plain.kicker}
                {here('plain') && <span className="ml-3 text-[#4f6b33] not-italic">● you are here</span>}
              </span>
              <span className="mt-2 block font-serif text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.02] font-normal tracking-[-0.02em]">
                Tell me the story
              </span>
              <span className="mt-3 block max-w-sm font-serif text-base leading-relaxed text-[#6b5f50]">{ROLES.plain.tagline}</span>
              <span className="pick-cta mt-6 inline-flex items-center gap-2 font-serif text-base text-[#221c15] italic">
                Begin <LuArrowRight className="h-4 w-4" />
              </span>
            </span>
          </span>
        </button>

        {/* ---------- Chrome, over both halves ---------- */}
        <p
          data-chrome
          className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.2em] whitespace-nowrap text-white uppercase mix-blend-difference"
        >
          {profile.name} · two ways in
        </p>
        {firstVisit ? (
          <button
            type="button"
            data-chrome
            onClick={close}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 border border-[#e8e0d2]/25 bg-[#0e0d0b] px-4 py-2.5 font-mono text-[11px] whitespace-nowrap text-[#e8e0d2] transition-colors hover:border-[#c18b60] hover:text-[#c18b60]"
          >
            just let me in · switch any time from the menu
          </button>
        ) : (
          <button
            type="button"
            data-chrome
            onClick={close}
            className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full text-white mix-blend-difference"
            aria-label="Close"
          >
            <LuX className="h-5 w-5" />
          </button>
        )}
      </div>
    </dialog>
  );
}

