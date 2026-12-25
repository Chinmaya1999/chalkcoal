import { useEffect, useRef, useState } from 'react';
import { api } from '../../api';

// Live user preference, so the experience reacts if it changes while the page is open.
export function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)';
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setR(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return r;
}

// True while the element is near the viewport (used to mount WebGL late and pause canvases off-screen).
export function useInView(margin = '0px') {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on];
}

// One shared catalogue request (T-shirts, polos and hoodies come from the existing product API).
let pending;
export function useCatalogue() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    let live = true;
    pending ||= Promise.all([api.get('/api/products?category=tees&sort=popular&limit=100'), api.get('/api/products?category=sweats&sort=popular&limit=100')])
      .then(([a, b]) => [...a.items, ...b.items]).catch(() => { pending = null; return []; });
    pending.then((d) => live && setItems(d));
    return () => { live = false; };
  }, []);
  return items;
}

export const isPolo = (p) => /polo/i.test(p.type || p.name);
export const isHoodie = (p) => /hoodie/i.test(p.type || p.name);
export const isTee = (p) => p.category === 'tees' && !isPolo(p);
