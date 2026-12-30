import { ICONS } from './Material';
import { FABRIC_TECH, TECH_IDS } from '../data/fabricTech';

const CATEGORY = { tees: 'Tees', sweats: 'Sweats & hoodies', bottoms: 'Bottoms', training: 'Training' };

// "What is this piece" table plus the fabric technologies ticked for it in Admin.
export default function ProductSpecs({ product: p }) {
  const tech = FABRIC_TECH.filter(([id]) => (p.tech ?? TECH_IDS).includes(id));
  const rows = [
    ['Product', p.name],
    ['Type of clothing', p.type],
    ['Collection', p.gender === 'men' ? 'Men' : 'Women'],
    ['Category', CATEGORY[p.category]],
    ['Fabric weight', p.gsm ? `${p.gsm} GSM` : ''],
    ['Colours', p.colors.map((c) => c.name).join(', ')],
    ['Product code', p.sku],
  ].filter(([, v]) => v);

  return (
    <section className="specs" aria-labelledby="specs-h">
      <div className="specs-head">
        <span className="eyebrow muted">Product details</span>
        <h2 id="specs-h">About this {p.type?.toLowerCase() || 'piece'}</h2>
      </div>
      <dl className="specs-table">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {tech.length > 0 && (
        <>
          <div className="specs-head">
            <span className="eyebrow muted">Fabric technology</span>
            <h2>Engineered at the fibre</h2>
          </div>
          <ul className="specs-tech">
            {tech.map(([id, title, text], i) => (
              <li key={id}>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <svg viewBox="0 0 48 48" aria-hidden>{ICONS[id]}</svg>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
