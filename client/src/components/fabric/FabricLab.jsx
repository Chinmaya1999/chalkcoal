import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useInView, useReducedMotion } from './shared';

const TABS = [
  ['cool', 'Cooling', 'Air moves through the open structure of the cloth; the warm stream leaves cooler.', 'Illustration of warm air passing through fabric and leaving cooler.'],
  ['repel', 'Water repellency', 'Droplets bead on the PFC-free finish and roll off instead of soaking in.', 'Illustration of water droplets rolling off a sloped fabric surface.'],
  ['dry', 'Quick dry', 'Moisture is released from the fibre surface quickly, so the cloth dries sooner.', 'Illustration of moisture particles evaporating from a wet fabric patch.'],
  ['odour', 'Odour control', 'Odour molecules are drawn to the fibre and captured there.', 'Illustration of odour particles being captured by fabric.'],
  ['colour', 'Colour retention', 'Drag to compare a typical faded black with the Chalk&Coal black promise.', 'Before and after fabric colour comparison.'],
];

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);

// Each demo owns a tiny state object and a draw(ctx, w, h, t, dt, s) function.
const DEMOS = {
  cool: {
    init: () => ({ p: Array.from({ length: 70 }, () => ({ x: rnd(0, 1), y: rnd(0.12, 0.88), v: rnd(0.12, 0.22), a: rnd(0, TAU) })) }),
    draw(c, w, h, t, dt, s) {
      const fx = w * 0.5, half = Math.max(10, w * 0.02);
      c.fillStyle = '#1b1b1a'; c.fillRect(fx - half, h * 0.08, half * 2, h * 0.84);
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1;
      for (let y = h * 0.08; y < h * 0.92; y += 8) { c.beginPath(); c.moveTo(fx - half, y); c.lineTo(fx + half, y + 3); c.stroke(); }
      for (const p of s.p) {
        p.x += p.v * dt; if (p.x > 1.02) { p.x = -0.02; p.y = rnd(0.12, 0.88); }
        const yy = p.y * h + Math.sin(p.x * 14 + p.a + t * 2) * (p.x > 0.5 ? 3 : 7);
        const cool = Math.min(1, Math.max(0, (p.x * w - (fx - half)) / (half * 4)));
        const g = Math.round(95 + cool * 150);                       // warm (dim) → cool (bright)
        c.fillStyle = `rgba(${g},${g},${g - (1 - cool) * 18},${0.35 + cool * 0.55})`;
        c.beginPath(); c.arc(p.x * w, yy, 2 + cool * 0.8, 0, TAU); c.fill();
      }
      label(c, w, h, 'Warm air', w * 0.06, h * 0.96); label(c, w, h, 'Cooler air', w * 0.78, h * 0.96); label(c, w, h, 'Fabric', fx - 18, h * 0.05);
    },
  },
  repel: {
    init: () => ({ d: [], next: 0 }),
    draw(c, w, h, t, dt, s) {
      const x0 = w * 0.12, y0 = h * 0.5, x1 = w * 0.88, y1 = h * 0.8, ang = Math.atan2(y1 - y0, x1 - x0);
      c.strokeStyle = '#2b2b29'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.setLineDash([2, 6]); c.beginPath(); c.moveTo(x0, y0 - 7); c.lineTo(x1, y1 - 7); c.stroke(); c.setLineDash([]);
      s.next -= dt;
      if (s.next <= 0) { s.next = rnd(0.5, 1.1); s.d.push({ x: rnd(0.2, 0.45) * w, y: -10, vy: 0, on: false, r: rnd(4, 7), u: 0 }); }
      for (const d of s.d) {
        if (!d.on) {
          d.vy += 520 * dt; d.y += d.vy * dt;
          const sy = y0 + (d.x - x0) * Math.tan(ang) - 7 - d.r;
          if (d.y >= sy) { d.on = true; d.y = sy; d.u = 0; }
        } else if (d.x < x1) { d.u += 160 * dt; d.x += Math.cos(ang) * d.u * dt; d.y = y0 + (d.x - x0) * Math.tan(ang) - 7 - d.r; }
        else { d.vy += 520 * dt; d.y += d.vy * dt; d.x += 40 * dt; }
        c.fillStyle = 'rgba(235,235,230,.85)'; c.beginPath(); c.ellipse(d.x, d.y, d.r, d.r * (d.on ? 0.9 : 1.15), 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.25, 0, TAU); c.fill();
      }
      s.d = s.d.filter((d) => d.y < h + 20);
      label(c, w, h, 'Water beads and rolls away', w * 0.06, h * 0.96);
    },
  },
  dry: {
    init: () => ({ p: [], wet: 1, dir: -1 }),
    draw(c, w, h, t, dt, s) {
      const bx = w * 0.2, by = h * 0.5, bw = w * 0.6, bh = h * 0.34;
      s.wet += s.dir * dt * 0.13;
      if (s.wet <= 0.02) { s.dir = 0; s.hold = (s.hold || 0) + dt; if (s.hold > 1.4) { s.hold = 0; s.dir = 1; } }
      if (s.dir === 1 && s.wet >= 1) { s.dir = -1; }
      s.wet = Math.min(1, Math.max(0, s.wet));
      c.fillStyle = '#242423'; c.fillRect(bx, by, bw, bh);
      c.fillStyle = `rgba(150,150,146,${0.08 + s.wet * 0.5})`; c.fillRect(bx, by, bw, bh);
      c.strokeStyle = 'rgba(255,255,255,.1)'; for (let x = bx; x < bx + bw; x += 9) { c.beginPath(); c.moveTo(x, by); c.lineTo(x, by + bh); c.stroke(); }
      if (s.dir === -1 && Math.random() < 0.5 + s.wet) s.p.push({ x: rnd(bx, bx + bw), y: by, v: rnd(26, 60), a: 1, ph: rnd(0, TAU) });
      for (const p of s.p) { p.y -= p.v * dt; p.a -= dt * 0.45; p.x += Math.sin(t * 2 + p.ph) * 12 * dt; c.fillStyle = `rgba(235,235,230,${Math.max(0, p.a) * 0.8})`; c.beginPath(); c.arc(p.x, p.y, 2, 0, TAU); c.fill(); }
      s.p = s.p.filter((p) => p.a > 0 && p.y > 0);
      label(c, w, h, `Moisture in fabric: ${s.wet > 0.66 ? 'wet' : s.wet > 0.25 ? 'drying' : 'dry'}`, w * 0.06, h * 0.96);
    },
  },
  odour: {
    init: () => ({ p: Array.from({ length: 38 }, () => ({ x: rnd(0, 1), y: rnd(0.1, 0.7), vx: rnd(-0.02, 0.02), vy: rnd(0.03, 0.08), ph: rnd(0, TAU), caught: 0 })) }),
    draw(c, w, h, t, dt, s) {
      const fy = h * 0.78;
      c.fillStyle = '#242423'; c.fillRect(w * 0.08, fy, w * 0.84, h * 0.1);
      c.strokeStyle = 'rgba(255,255,255,.14)'; for (let x = w * 0.08; x < w * 0.92; x += 7) { c.beginPath(); c.moveTo(x, fy); c.lineTo(x, fy + h * 0.1); c.stroke(); }
      for (const p of s.p) {
        if (!p.caught) {
          p.x += (p.vx + Math.sin(t + p.ph) * 0.02) * dt; p.y += p.vy * dt;
          if (p.y * h >= fy - 2) p.caught = 1;
          if (p.x < 0.02 || p.x > 0.98) p.vx *= -1;
          c.strokeStyle = 'rgba(210,210,205,.75)'; c.lineWidth = 1.4; c.beginPath(); c.arc(p.x * w, p.y * h, 4, 0, TAU); c.stroke();
          c.fillStyle = 'rgba(210,210,205,.35)'; c.beginPath(); c.arc(p.x * w + 3, p.y * h - 5, 2, 0, TAU); c.fill();
        } else {
          p.caught = Math.min(p.caught + dt * 0.5, 2);
          c.fillStyle = `rgba(245,245,240,${Math.max(0, 1 - (p.caught - 1))})`; c.beginPath(); c.arc(p.x * w, fy + 2, 3 - (p.caught - 1) * 2, 0, TAU); c.fill();
          if (p.caught >= 2) { p.caught = 0; p.x = rnd(0, 1); p.y = rnd(0, 0.15); }
        }
      }
      label(c, w, h, 'Odour molecules captured by the fibre', w * 0.06, h * 0.96);
    },
  },
};

function label(c, w, h, text, x, y) {
  c.font = `500 ${Math.max(10, Math.min(13, w / 46))}px Jost, sans-serif`; c.fillStyle = 'rgba(243,241,236,.62)'; c.textBaseline = 'alphabetic';
  c.fillText(text.toUpperCase().split('').join(' '), x, y);
}

function LabCanvas({ mode, label: aria }) {
  const [wrap, near] = useInView('100px');
  const canvas = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const cv = canvas.current, el = wrap.current;
    if (!cv || !near) return;
    const c = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, last = performance.now(), t = 0;
    const demo = DEMOS[mode], s = demo.init();
    const size = () => { w = el.clientWidth; h = el.clientHeight; cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); if (reduced) still(); };
    const frame = (dt) => { c.clearRect(0, 0, w, h); demo.draw(c, w, h, t, dt, s); };
    // reduced motion: warm the simulation up, then draw one still frame
    const still = () => { for (let i = 0; i < 90; i++) { t += 1 / 30; c.clearRect(0, 0, w, h); demo.draw(c, w, h, t, 1 / 30, s); } };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const loop = (now) => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden) return; t += dt; frame(dt); };
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [mode, near, reduced]);
  return <div ref={wrap} className="fe-canvas"><canvas ref={canvas} role="img" aria-label={aria} /></div>;
}

function ColourCompare() {
  const [v, setV] = useState(50);
  return (
    <div className="fe-compare" style={{ '--v': `${v}%` }}>
      <div className="fe-cmp fe-cmp-a" role="img" aria-label="Chalk&Coal black fabric — deep, even black"><span>Chalk&amp;Coal black</span></div>
      <div className="fe-cmp fe-cmp-b" aria-hidden><span>Typical faded black</span></div>
      <i className="fe-handle" aria-hidden />
      <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-label="Compare typical faded black with Chalk&Coal black" />
    </div>
  );
}

export default function FabricLab() {
  const [tab, setTab] = useState('cool');
  const refs = useRef({});
  const cur = TABS.find((t) => t[0] === tab);
  const onKey = (e) => {
    const i = TABS.findIndex((t) => t[0] === tab);
    const n = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault(); setTab(TABS[n][0]); refs.current[TABS[n][0]]?.focus();
  };
  return (
    <section className="fe-lab" aria-labelledby="fe-lab-h">
      <div className="wrap">
        <div className="fe-sec-head light">
          <span className="eyebrow">03 — Interactive fabric laboratory</span>
          <h2 id="fe-lab-h">See how it<br />behaves.</h2>
          <p>Five short demonstrations of what each property does.</p>
        </div>
        <p className="fe-note"><b>Illustrations only.</b> These animations explain how each property works in principle. They are not laboratory test results and do not show measured performance.</p>
        <div className="fe-tabs" role="tablist" aria-label="Fabric demonstrations" onKeyDown={onKey}>
          {TABS.map(([id, name]) => (
            <button key={id} ref={(el) => (refs.current[id] = el)} role="tab" id={`fe-t-${id}`} aria-selected={tab === id} aria-controls="fe-stage" tabIndex={tab === id ? 0 : -1} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{name}</button>
          ))}
        </div>
        <div className="fe-stage" id="fe-stage" role="tabpanel" aria-labelledby={`fe-t-${tab}`}>
          <span className="fe-badge">Illustration</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} className="fe-stage-in" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              {tab === 'colour' ? <ColourCompare /> : <LabCanvas mode={tab} label={cur[3]} />}
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="fe-cap-lab" aria-live="polite">{cur[2]}</p>
      </div>
    </section>
  );
}
