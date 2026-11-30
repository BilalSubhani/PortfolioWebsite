'use client';

import { useEffect, useRef } from 'react';
import { portrait } from '@/content/portrait';
import { prefersReducedMotion } from '@/lib/gsap';

const FLOOR = 0.16; // keep in step with scripts/halftone.mjs
const PUSH_RADIUS = 70; // px: how far the pointer's reach extends
const PUSH = 14; // px: how far a dot right under the pointer moves

// Precomputed once: every dot that has anything to draw (background cells are skipped).
const cells = (() => {
  const { cols, levels, tone, mask } = portrait;
  const out: { c: number; r: number; tone: number; mask: number }[] = [];
  for (let i = 0; i < tone.length; i++) {
    const m = Number(mask[i]) / levels;
    if (m > 0) out.push({ c: i % cols, r: Math.floor(i / cols), tone: Number(tone[i]) / levels, mask: m });
  }
  return out;
})();
// Centre of the face, in cells: the intro ripples out from here.
const FACE = { c: portrait.cols * 0.49, r: portrait.rows * 0.32 };

// A dot (halftone) portrait for the System: Bilal's head and shoulders as a few thousand
// dots, drawn in the theme's text colour. Light dots on the dark theme, ink on the light
// one. The dots ripple in the first time it's seen and lean away from the cursor.
export default function SystemPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = prefersReducedMotion();
    const n = cells.length;
    const ox = new Float32Array(n); // current offsets (px)
    const oy = new Float32Array(n);
    let pitch = 0; // px per cell
    let color = '#e8e0d2';
    let dark = true;
    let introStart = reduce ? -Infinity : 0; // 0 = not started yet
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      pitch = w / portrait.cols;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(pitch * portrait.rows * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      color = getComputedStyle(canvas).color;
      dark = document.documentElement.dataset.theme !== 'light';
    };

    // Returns true while something is still moving (so the loop keeps going).
    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      let moving = false;
      const t = introStart > 0 ? (now - introStart) / 1000 : reduce ? Infinity : 0;
      for (let i = 0; i < n; i++) {
        const d = cells[i];
        const k = dark ? d.tone : 1 - d.tone;
        let size = (FLOOR + (1 - FLOOR) * k) * d.mask;
        // Intro: a ripple from the face outwards, each dot growing in over 0.5 s.
        const delay = Math.hypot(d.c - FACE.c, d.r - FACE.r) * 0.022;
        const grow = Math.min(1, Math.max(0, (t - delay) / 0.5));
        if (grow < 1) moving = true;
        size *= 1 - Math.pow(1 - grow, 3);
        if (size < 0.04) continue;
        const cx = (d.c + 0.5) * pitch;
        const cy = (d.r + 0.5) * pitch;
        // Lean away from the pointer, then spring back.
        let tx = 0;
        let ty = 0;
        if (pointer) {
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < PUSH_RADIUS && dist > 0.01) {
            const f = (1 - dist / PUSH_RADIUS) ** 2 * PUSH;
            tx = (dx / dist) * f;
            ty = (dy / dist) * f;
          }
        }
        ox[i] += (tx - ox[i]) * 0.18;
        oy[i] += (ty - oy[i]) * 0.18;
        if (Math.abs(tx - ox[i]) > 0.05 || Math.abs(ty - oy[i]) > 0.05) moving = true;
        ctx.beginPath();
        ctx.arc(cx + ox[i], cy + oy[i], size * pitch * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      return moving;
    };

    const loop = (now: number) => {
      raf = draw(now) ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    measure();
    draw(performance.now());

    // Start the ripple the first time the portrait is on screen.
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting) || introStart !== 0) return;
      introStart = performance.now();
      io.disconnect();
      kick();
    });
    if (!reduce) io.observe(canvas);

    const ro = new ResizeObserver(() => {
      measure();
      draw(performance.now());
    });
    ro.observe(canvas);
    // Theme switches change both the colour and which tones become big dots.
    const mo = new MutationObserver(() => {
      measure();
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };
    if (!reduce) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <figure className="w-full">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Dot portrait of Bilal Subhani, head and shoulders`}
        className="block w-full text-fg"
        style={{ aspectRatio: `${portrait.cols} / ${portrait.rows}` }}
      />
      <figcaption className="mt-3 font-mono text-[11px] text-muted">
        $ cat bilal.jpg | halftone --dots={cells.length.toLocaleString('en-US')}
      </figcaption>
    </figure>
  );
}
