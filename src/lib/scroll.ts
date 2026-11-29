'use client';

import type Lenis from 'lenis';

let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

// Height reserved for the fixed nav. Every programmatic scroll lands below it. The System's
// status bar is slim; the Story's floating nav needs more room. Keep in step with the
// sections' scroll-margin-top in globals.css.
export const navOffset = () => (document.documentElement.dataset.role === 'plain' ? 72 : 56);

// Where an element sits in the page, ignoring CSS transforms. Scroll-driven effects move
// sections around with transforms, so getBoundingClientRect() would give a stale target.
export function layoutTop(el: HTMLElement) {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

type Align = 'start' | 'fit';

// 'start': the element's top sits just under the nav.
// 'fit': if the element fits on screen, centre it in the space under the nav; if it's
// taller than that, fall back to 'start'. Used for things the visitor just opened.
function targetFor(el: HTMLElement, align: Align) {
  const top = layoutTop(el);
  const room = window.innerHeight - navOffset();
  if (align === 'fit' && el.offsetHeight < room) return Math.max(0, top - navOffset() - (room - el.offsetHeight) / 2);
  return Math.max(0, top - navOffset());
}

const ease = (t: number) => 1 - Math.pow(1 - t, 4);

export function scrollToEl(el: HTMLElement | null, { align = 'start', immediate = false }: { align?: Align; immediate?: boolean } = {}) {
  if (!el) return false;
  const to = targetFor(el, align);
  if (!lenis) {
    window.scrollTo({ top: to, behavior: immediate ? 'auto' : 'smooth' });
    return true;
  }
  if (immediate) {
    lenis.scrollTo(to, { immediate: true, force: true });
    return true;
  }
  const l = lenis;
  l.scrollTo(to, {
    duration: 1.2,
    easing: ease,
    force: true,
    // Content can change height while we travel (lazy sections, copy swaps). Re-measure on
    // arrival and correct, so we never land half-way into the thing we scrolled to.
    onComplete: () => {
      const again = targetFor(el, align);
      if (Math.abs(again - window.scrollY) > 2) l.scrollTo(again, { duration: 0.35, easing: ease, force: true });
    },
  });
  return true;
}

export function scrollToId(id: string, opts?: { align?: Align; immediate?: boolean }) {
  if (id === 'top') {
    if (lenis) lenis.scrollTo(0, { duration: 1.2, easing: ease, force: true, immediate: opts?.immediate });
    else window.scrollTo({ top: 0, behavior: opts?.immediate ? 'auto' : 'smooth' });
    return true;
  }
  return scrollToEl(findAnchor(id), opts);
}

// The visible element for a section id. Each mode renders its own tree, so an id can be
// the real element id (System) or listed in a Story chapter's data-anchor.
const shown = (el: Element | null): el is HTMLElement => !!el && el instanceof HTMLElement && el.getClientRects().length > 0;
export function findAnchor(id: string): HTMLElement | null {
  const byId = document.getElementById(id);
  if (shown(byId)) return byId;
  return Array.from(document.querySelectorAll<HTMLElement>(`[data-anchor~="${CSS.escape(id)}"]`)).find(shown) ?? null;
}

// ---------- keeping your place across a mode switch ----------
// The two modes lay the same sections out differently, so a raw scrollY lands somewhere
// else entirely. Instead remember which section is under the nav and how far into it we
// are, and restore that. Sections that only exist in one mode fall back to the nearest
// earlier section that exists in both.
const ANCHORS = '#main [data-anchor], #main section[id]';
const anchorIds = (el: HTMLElement) => [el.id, ...(el.dataset.anchor?.split(/\s+/) ?? [])].filter(Boolean);
const visibleAnchors = () =>
  Array.from(document.querySelectorAll<HTMLElement>(ANCHORS)).filter((el) => el.getClientRects().length > 0 && el.offsetHeight > 0);

export type Place = { ids: string[]; progress: number; own: number } | null;

export function capturePlace(): Place {
  const line = window.scrollY + navOffset() + 1;
  const all = visibleAnchors();
  let i = -1;
  all.forEach((el, k) => {
    if (layoutTop(el) <= line) i = k;
  });
  if (i < 0) return null; // above the first section: stay at the top
  const el = all[i];
  const progress = Math.min(1, Math.max(0, (line - layoutTop(el)) / el.offsetHeight));
  // The anchor itself first (all its names), then earlier ones as fallbacks.
  return { ids: all.slice(0, i + 1).reverse().flatMap(anchorIds), progress, own: anchorIds(el).length };
}

export function restorePlace(place: Place) {
  if (!place) return scrollToId('top', { immediate: true });
  const byId = new Map(visibleAnchors().flatMap((el) => anchorIds(el).map((id) => [id, el] as const)));
  const idx = place.ids.findIndex((id) => byId.has(id));
  if (idx < 0) return scrollToId('top', { immediate: true });
  const el = byId.get(place.ids[idx])!;
  // Same section: same relative depth. A fallback section: its end, i.e. just before
  // where the missing section used to be.
  const progress = idx < place.own ? place.progress : 1;
  const to = Math.max(0, layoutTop(el) + el.offsetHeight * progress - navOffset() - 1);
  // The page just changed height (the other mode's tree is showing). Lenis caches the scroll
  // limit, so re-measure first or the jump gets clamped to the old page's length.
  lenis?.resize();
  if (lenis) lenis.scrollTo(to, { immediate: true, force: true });
  else window.scrollTo({ top: to, behavior: 'auto' });
  return true;
}
