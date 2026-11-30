'use client';

import { useRef } from 'react';
import { LuArrowRight, LuArrowUpRight } from 'react-icons/lu';
import { profile, socials } from '@/content/profile';
import { metrics } from '@/content/system';
import { unlock } from '@/lib/achievements';
import { gsap, isFinePointer, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { LazyTerminal } from './Lazy';
import LocalTime from './LocalTime';

// Letters push away from the pointer ("allergic" to it), then spring back.
function enableRepel(title: HTMLElement) {
  const chars = gsap.utils.toArray<HTMLElement>('[data-char]', title);
  let base: { x: number; y: number }[] = [];
  let radius = 120;
  const measure = () => {
    gsap.set(chars, { x: 0, y: 0, rotation: 0 });
    const t = title.getBoundingClientRect();
    base = chars.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left - t.left + r.width / 2, y: r.top - t.top + r.height / 2 };
    });
    radius = Math.max(90, parseFloat(getComputedStyle(title).fontSize) * 1.3);
  };
  measure();
  const setters = chars.map((c) => ({
    x: gsap.quickTo(c, 'x', { duration: 0.55, ease: 'power3.out' }),
    y: gsap.quickTo(c, 'y', { duration: 0.55, ease: 'power3.out' }),
    // 'rotation', not the 'rotate' alias: quickTo can only retarget GSAP's own property name.
    r: gsap.quickTo(c, 'rotation', { duration: 0.7, ease: 'power3.out' }),
  }));
  const displaced = new Array(chars.length).fill(false);
  const maxPush = radius * 0.55;
  let frame = 0;
  let mx = -9999;
  let my = -9999;
  const apply = () => {
    frame = 0;
    const t = title.getBoundingClientRect();
    const px = mx - t.left;
    const py = my - t.top;
    for (let i = 0; i < chars.length; i++) {
      const dx = base[i].x - px;
      const dy = base[i].y - py;
      const d = Math.hypot(dx, dy);
      if (d < radius) {
        const f = (1 - d / radius) ** 2 * maxPush;
        const nx = d ? dx / d : 0;
        const ny = d ? dy / d : -1;
        setters[i].x(nx * f);
        setters[i].y(ny * f);
        setters[i].r(nx * f * 0.35);
        if (!displaced[i]) unlock('allergic');
        displaced[i] = true;
      } else if (displaced[i]) {
        setters[i].x(0);
        setters[i].y(0);
        setters[i].r(0);
        displaced[i] = false;
      }
    }
  };
  const onMove = (e: PointerEvent) => {
    mx = e.clientX;
    my = e.clientY;
    if (!frame) frame = requestAnimationFrame(apply);
  };
  const onLeave = () => {
    mx = my = -9999;
    if (!frame) frame = requestAnimationFrame(apply);
  };
  const zone = title.closest('section')!;
  zone.addEventListener('pointermove', onMove, { passive: true });
  zone.addEventListener('pointerleave', onLeave);
  const ro = new ResizeObserver(() => measure());
  ro.observe(title);
  return () => {
    cancelAnimationFrame(frame);
    zone.removeEventListener('pointermove', onMove);
    zone.removeEventListener('pointerleave', onLeave);
    ro.disconnect();
  };
}

const links = [
  { label: 'resume.pdf', href: profile.resumeUrl, external: true },
  ...socials.filter((s) => s.key === 'github' || s.key === 'linkedin').map((s) => ({ label: s.label.toLowerCase(), href: s.href, external: true })),
  { label: 'contact.sh', href: '#contact', external: false },
];

// [0] README: who, what, the receipts, and the terminal as the main way around.
export default function Readme() {
  const title = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    if (prefersReducedMotion() || !isFinePointer() || !title.current) return;
    return enableRepel(title.current);
  });

  return (
    <section id="home" aria-labelledby="home-title" className="pt-24 pb-20 sm:pt-28 sm:pb-24">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
            <span className="text-accent">[0]</span>
            <span>~/portfolio/README.md</span>
          </p>
          <h1 id="home-title" ref={title} className="mt-6 text-[clamp(3.25rem,8.5vw,6.75rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden="true">
              {profile.name.split(' ').map((word, w) => (
                <span key={w} className="inline-block whitespace-nowrap">
                  {word.split('').map((c, i) => (
                    <span key={i} data-char className="inline-block">
                      {c}
                    </span>
                  ))}
                  {w === 0 && <span className="inline-block w-[0.25em]" />}
                </span>
              ))}
              <span className="text-accent">.</span>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-snug sm:text-2xl">
            Full-stack engineer and team lead. I make systems hold up under real load.
          </p>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted">
            <span>team lead @ clear wave</span>
            <span aria-hidden="true">·</span>
            <span>
              lahore, <LocalTime />
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-2 text-ok">
              <span className="sys-led" aria-hidden="true" /> {profile.availability.toLowerCase()}
            </span>
          </p>

          <div className="mt-10 border border-line bg-surface/70" data-perch>
            <table className="w-full font-mono text-[11px] sm:text-[12.5px] [&_td]:px-2.5 [&_th]:px-2.5 sm:[&_td]:px-4 sm:[&_th]:px-4">
              <caption className="border-b border-line px-2.5 py-2.5 sm:px-4 text-left text-[11px] text-muted">$ diff before after --stat</caption>
              <thead>
                <tr className="text-left text-[11px] text-muted">
                  <th scope="col" className="px-4 pt-3 pb-1.5 font-normal">system</th>
                  <th scope="col" className="px-4 pt-3 pb-1.5 font-normal">before</th>
                  <th scope="col" className="px-4 pt-3 pb-1.5 font-normal">after</th>
                  <th scope="col" className="px-4 pt-3 pb-1.5 text-right font-normal">change</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((m) => (
                  <tr key={m.system} className="border-t border-line/60">
                    <th scope="row" className="px-4 py-2 text-left font-normal text-fg">
                      {m.system}
                    </th>
                    <td className="px-4 py-2 text-err/90 tabular-nums">{m.before}</td>
                    <td className="px-4 py-2 text-ok tabular-nums">{m.after}</td>
                    <td className="px-4 py-2 text-right text-accent tabular-nums">{m.delta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group inline-flex items-center gap-1 text-fg underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  {l.label}
                  {l.external ? <LuArrowUpRight className="h-3.5 w-3.5 text-muted group-hover:text-accent" /> : <LuArrowRight className="h-3.5 w-3.5 text-muted group-hover:text-accent" />}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 lg:pt-10">
          <p className="mb-3 font-mono text-xs text-muted">
            the fastest way around: type <span className="text-accent">help</span>, or just ask a question
          </p>
          <LazyTerminal className="h-[440px] sm:h-[480px]" />
          <p className="mt-3 font-mono text-[11px] text-muted">
            <kbd className="text-fg">1</kbd>–<kbd className="text-fg">6</kbd> jump to a section · <kbd className="text-fg">Ctrl/⌘ K</kbd> terminal anywhere
          </p>
        </div>
      </div>
    </section>
  );
}
