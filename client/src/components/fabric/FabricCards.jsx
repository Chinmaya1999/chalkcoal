import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ICONS } from '../Material';

// Illustrations are decorative (aria-hidden); every claim is also written out as text.
const Art = {
  thermo: () => (
    <svg viewBox="0 0 160 110" aria-hidden>
      <path className="fe-a-wave" d="M0 55c20-30 40-30 60 0s40 30 60 0 30-24 40-10" />
      <path className="fe-a-wave b" d="M0 66c20-30 40-30 60 0s40 30 60 0 30-24 40-10" />
      <circle className="fe-a-dot" cx="80" cy="55" r="5" />
    </svg>
  ),
  cool: () => (
    <svg viewBox="0 0 160 110" aria-hidden>
      {[28, 48, 68, 88].map((y, i) => <path key={y} className="fe-a-air" style={{ '--d': `${i * 0.35}s` }} d={`M-10 ${y}c30-14 50 14 80 0s50-14 100 0`} />)}
    </svg>
  ),
  odour: () => (
    <svg viewBox="0 0 160 110" aria-hidden>
      <path className="fe-a-line" d="M10 92h140" />
      {[34, 62, 90, 118].map((x, i) => <circle key={x} className="fe-a-smoke" style={{ '--d': `${i * 0.5}s` }} cx={x} cy="86" r="5" />)}
    </svg>
  ),
  germ: () => (
    <svg viewBox="0 0 160 110" aria-hidden>
      <path className="fe-a-shield" d="M80 14l34 12v26c0 22-16 38-34 46-18-8-34-24-34-46V26Z" />
      {[[28, 30], [132, 40], [36, 84], [128, 86]].map(([x, y], i) => <circle key={i} className="fe-a-germ" style={{ '--d': `${i * 0.45}s` }} cx={x} cy={y} r="6" />)}
    </svg>
  ),
  dry: () => (
    <svg viewBox="0 0 160 110" aria-hidden>
      <path className="fe-a-drop" d="M80 22c14 18 22 30 22 42a22 22 0 0 1-44 0c0-12 8-24 22-42Z" />
      {[56, 80, 104].map((x, i) => <path key={x} className="fe-a-steam" style={{ '--d': `${i * 0.4}s` }} d={`M${x} 26c-6-6 6-10 0-18`} />)}
    </svg>
  ),
  repel: () => (
    <svg viewBox="0 0 160 110" aria-hidden>
      <path className="fe-a-line" d="M14 78 146 56" />
      {[0, 1, 2].map((i) => <circle key={i} className="fe-a-bead" style={{ '--d': `${i * 0.9}s` }} cx="40" cy="70" r="5" />)}
    </svg>
  ),
};

const CARDS = [
  ['thermo', 'Adaptive Thermoregulation', 'Adaptive evaporative cooling; temperature reduction under test.', 'The finish responds to the heat of your body. As you warm up, moisture is drawn out and evaporates from the surface, so the cloth works to keep you comfortable as conditions change.'],
  ['cool', 'Cooling Technology', 'Instant cool-to-touch plus ongoing cooling.', 'A cool handle the moment it touches the skin, then continued cooling as you move — designed for long, warm days and warm trains.'],
  ['odour', 'Odour Control', 'Captures and neutralises odour; plant-based.', 'Odour molecules are captured by a plant-based finish and neutralised in the fibre, so the garment stays fresher between washes.'],
  ['germ', 'Antimicrobial Technology', 'Inhibits odour-causing bacteria.', 'The fabric inhibits the growth of the bacteria that cause odour, helping it stay fresh through a full day and beyond.'],
  ['dry', 'Quick Dry Finish', 'Probiotic finish, faster drying.', 'A probiotic-based finish helps the cloth release moisture faster, so it dries sooner after rain, washing or a workout.'],
  ['repel', 'PFC-Free Water & Stain Repellency', 'PFC-free water and stain repeller.', 'Liquids bead up and roll away instead of soaking in, without perfluorinated chemicals (PFC-free) — so spills and splashes are easier to deal with.'],
];
const EXTRA = [['allergen', 'Anti-Allergen', 'Reduces allergens at source'], ['skin', 'Cosmetic Textile', 'Supports balanced skin microbiome'], ['hand', 'Premium Hand Feel', 'Smooth, silky, cool handle']];

function Card({ i, id, title, short, long }) {
  const [pinned, setPinned] = useState(false);   // tap / Enter / Space
  const [hover, setHover] = useState(false);     // mouse or keyboard focus
  const open = pinned || hover;
  const Illu = Art[id];
  return (
    <motion.li
      className={`fe-card ${open ? 'is-on' : ''}`}
      initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}
    >
      <button type="button" className="fe-card-btn" aria-expanded={open} aria-controls={`fe-p-${id}`} onClick={() => setPinned((v) => !v)} onFocus={(e) => e.target.matches(':focus-visible') && setHover(true)} onBlur={() => setHover(false)}>
        <span className="fe-num">{String(i + 1).padStart(2, '0')}</span>
        <span className="fe-art">{Illu()}</span>
        <h3>{title}</h3>
        <p>{short}</p>
        <span className="fe-plus" aria-hidden>{pinned ? '–' : '+'}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`fe-p-${id}`} className="fe-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}>
            <motion.p initial={{ y: 14 }} animate={{ y: 0 }} transition={{ delay: 0.08, duration: 0.45 }}>{long}</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function FabricCards() {
  return (
    <section className="fe-cards" id="fe-cards" aria-labelledby="fe-cards-h">
      <div className="wrap">
        <div className="fe-sec-head">
          <span className="eyebrow">02 — Fabric technology</span>
          <h2 id="fe-cards-h">Engineered<br />at the fibre.</h2>
          <p>Six finishes built into the cloth itself. Hover, tap or focus a card to read how each one works.</p>
        </div>
        <ul className="fe-grid">{CARDS.map(([id, t, s, l], i) => <Card key={id} i={i} id={id} title={t} short={s} long={l} />)}</ul>
        <ul className="fe-extra" aria-label="Additional properties">
          {EXTRA.map(([ic, t, d], i) => (
            <motion.li key={t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.08 }}>
              <svg viewBox="0 0 48 48" aria-hidden>{ICONS[ic]}</svg>
              <div><b>{t}</b><span>{d}</span></div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
