import Reveal from './Reveal';
import Tilt from './Tilt';

export const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' };

// One line-icon per function (viewBox 48x48)
export const ICONS = {
  thermo: <><path d="M20 28V10a4 4 0 0 1 8 0v18a8 8 0 1 1-8 0Z" {...S} /><path d="M24 14v18" {...S} /></>,
  cool: <><path d="M24 6v36M8 15l32 18M8 33l32-18" {...S} /><path d="M20 8l4 4 4-4M20 40l4-4 4 4" {...S} /></>,
  odour: <><path d="M14 34c-4-6 4-8 0-14M24 36c-4-6 4-8 0-14M34 34c-4-6 4-8 0-14" {...S} /><path d="M10 42h28" {...S} /></>,
  germ: <><circle cx="24" cy="24" r="8" {...S} /><path d="M24 8v6M24 34v6M8 24h6M34 24h6M13 13l4 4M31 31l4 4M35 13l-4 4M17 31l-4 4" {...S} /></>,
  dry: <><path d="M24 6c8 10 12 16 12 22a12 12 0 0 1-24 0c0-6 4-12 12-22Z" {...S} /><path d="M18 30a6 6 0 0 0 6 6" {...S} /></>,
  repel: <><path d="M6 22a18 14 0 0 1 36 0Z" {...S} /><path d="M24 22v16a3 3 0 0 0 6 0M14 32v4M10 38v2M38 32v4" {...S} /></>,
  allergen: <><path d="M24 8c6 0 10 4 10 10 0 8-10 20-10 20S14 26 14 18c0-6 4-10 10-10Z" {...S} /><path d="M18 40h12M8 8l6 6M40 8l-6 6" {...S} /></>,
  skin: <><path d="M24 40C12 32 8 24 8 17a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 7-4 15-16 23Z" {...S} /></>,
  hand: <><path d="M6 30c6-8 10-8 14 0s8 8 12 0 6-6 10-2" {...S} /><path d="M6 20c6-8 10-8 14 0s8 8 12 0 6-6 10-2" {...S} opacity=".5" /></>,
  dye: <><path d="M10 12h28l-4 26a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3Z" {...S} /><path d="M12 22c4-3 8 3 12 0s8 3 12 0" {...S} /></>,
};

const ROWS = [
  ['thermo', 'Thermoregulation', 'Adaptive evaporative cooling; temperature reduction under test'],
  ['cool', 'Cooling', 'Instant cool-to-touch plus ongoing cooling'],
  ['odour', 'Odour control', 'Captures and neutralises odour; plant-based'],
  ['germ', 'Antimicrobial', 'Inhibits odour-causing bacteria'],
  ['dry', 'Quick dry', 'Probiotic finish, faster drying'],
  ['repel', 'Water repellency', 'PFC-free water and stain repeller'],
  ['allergen', 'Anti-allergen', 'Reduces allergens at source'],
  ['skin', 'Cosmetic textile', 'Supports balanced skin microbiome'],
  ['hand', 'Hand feel', 'Smooth, silky, cool handle'],
  ['dye', 'Dyehouse auxiliary', 'Fewer auxiliaries, lower water use'],
];

// The headline claim — a large 3D card with a stack of cloth layers that tilts with the pointer.
const BlackFeature = () => (
  <Reveal>
    <Tilt max={6} className="mat-feature">
      <div className="mat-layers" aria-hidden>
        <i /><i /><i />
      </div>
      <div className="mat-feature-copy">
        <span className="eyebrow">Colour retention</span>
        <div className="mat-100"><b>100</b><span>washes</span></div>
        <h3>Black remains Black</h3>
        <p>Black stays black after 100 washes — no fade, no grey.</p>
      </div>
    </Tilt>
  </Reveal>
);

export default function Material() {
  return (
    <>
      <BlackFeature />
      <div className="mat-grid">
        {ROWS.map(([icon, fn, claim], i) => (
          <Reveal key={fn} delay={(i % 4) * 60}>
            <Tilt max={12} className="mat-card">
              <svg viewBox="0 0 48 48" className="mat-ico" aria-hidden>{ICONS[icon]}</svg>
              <small>{String(i + 1).padStart(2, '0')}</small>
              <h3>{fn}</h3>
              <p>{claim}</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </>
  );
}
