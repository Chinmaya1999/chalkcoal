import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../ProductCard';
import { isHoodie, isPolo, isTee, useCatalogue } from './shared';

const GROUPS = [
  ['tees', 'T-shirts', isTee, '/shop?category=tees', 'Shop T-shirts'],
  ['polos', 'Polo shirts', isPolo, '/shop?category=tees', 'Shop polos'],
  ['hoodies', 'Hoodies', isHoodie, '/shop?category=sweats', 'Shop hoodies'],
];

export default function ProductShowcase() {
  const items = useCatalogue();
  const [tab, setTab] = useState('tees');
  const [, label, test, to0, cta] = GROUPS.find((g) => g[0] === tab);
  // show the pieces that have real photography first
  const list = (items || []).filter(test).sort((a, b) => !!b.images?.length - !!a.images?.length).slice(0, 4);

  const to = tab === 'polos' && list[0] ? `/product/${list[0].slug}` : to0;

  return (
    <section className="fe-shop" aria-labelledby="fe-shop-h">
      <div className="wrap">
        <div className="fe-sec-head dark">
          <span className="eyebrow muted">04 — Wear the fabric</span>
          <h2 id="fe-shop-h">Made from<br />this cloth.</h2>
        </div>
        <div className="fe-tabs ink" role="group" aria-label="Product type">
          {GROUPS.map(([id, name]) => <button key={id} aria-pressed={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{name}</button>)}
        </div>
        <div className="fe-shop-grid" aria-live="polite" aria-busy={!items}>
          {list.map((p, i) => (
            <motion.div key={`${tab}-${p._id}`} className="fe-reveal" initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }} whileInView={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }} viewport={{ once: true, margin: '0px 0px -6% 0px' }} transition={{ duration: 1, delay: i * 0.09, ease: [0.22, 0.61, 0.36, 1] }}>
              <ProductCard product={p} />
            </motion.div>
          ))}
          {items && !list.length && <p className="muted">New {label.toLowerCase()} arriving soon.</p>}
        </div>
        <div className="fe-shop-cta"><Link to={to} className="btn">{cta}</Link></div>
      </div>
    </section>
  );
}
