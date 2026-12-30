import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WaterPhoto from './WaterPhoto';
import Garment, { photosFor } from '../Garment';
import { useCatalogue, useReducedMotion } from './shared';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // mobile address-bar resizes must not re-pin the section

// Verified test details are shown only once real data is filled in here — never invent lab figures.
// Example: { method: 'ISO 105-C06', lab: 'Name of lab', rating: 'Grade 4–5', report: '/docs/colour-fastness.pdf' }
const VERIFIED_TEST = null;

const MARKS = [1, 25, 50, 75, 100];

export default function WashChallenge() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const items = useCatalogue();
  const wash = useRef({ n: 1 }).current; // shared by the scroll timeline and the water shader

  // genuine product photography: the Heavyweight Tee in Coal
  const tee = items?.find((p) => p.sku === 'CC-U01');
  const photo = tee && photosFor(tee, 'Coal')[0];
  const alt = 'Chalk&Coal Heavyweight Tee in Coal black';

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s) => el.querySelector(s);
    wash.n = reduced ? 100 : 1;
    const paint = () => {
      q('[data-num]').textContent = String(Math.round(wash.n)).padStart(3, '0');
      q('[data-bar]').style.transform = `scaleX(${wash.n / 100})`;
      el.querySelectorAll('[data-mark]').forEach((m) => m.classList.toggle('on', wash.n >= Number(m.dataset.mark) - 0.5));
      el.classList.toggle('is-done', wash.n >= 99.5);
    };
    paint();
    if (reduced) return; // static layout, final state, no pinning

    const ctx = gsap.context(() => {
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${window.innerHeight * 3}`, pin: q('[data-pin]'), scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
      })
        .to(wash, { n: 100, duration: 8, onUpdate: paint })
        .to({}, { duration: 2 }); // hold on the finished result
    }, el);
    return () => ctx.revert();
  }, [reduced, wash]);

  return (
    <section ref={root} className={`wx ${reduced ? 'is-static' : ''}`} aria-labelledby="wx-h">
      <div className="wx-pin" data-pin>
        <header className="wx-top">
          <span>The Chalk&amp;Coal fabric experience</span>
          <span>The 100 wash challenge</span>
        </header>

        <figure className="wx-photo">
          {!photo ? <Garment type="Tee" color="#0b0b0b" />
            : reduced ? <img src={photo} alt={alt} />
              : <WaterPhoto src={photo} alt={alt} state={wash} />}
          <figcaption><span>Heavyweight Tee</span><span>Coal</span></figcaption>
        </figure>

        <div className="wx-copy">
          <h2 id="wx-h">
            <span className="wx-before" aria-hidden>Will it stay<br /><em>black?</em></span>
            <span className="wx-after">Black stays<br /><em>black.</em></span>
          </h2>

          <div className="wx-meter" aria-hidden>
            <p><small>Wash</small><b data-num>001</b><small>/ 100</small></p>
            <i><u data-bar /></i>
            <ol>{MARKS.map((w) => <li key={w} data-mark={w}><i /><span>{w}</span></li>)}</ol>
          </div>

          <p className="wx-text">
            Wash after wash, our Coal holds its depth. No fade, no grey cast: the black you buy is the black you keep.
            {VERIFIED_TEST && <> Tested to {VERIFIED_TEST.method} by {VERIFIED_TEST.lab}, rating {VERIFIED_TEST.rating}.{VERIFIED_TEST.report && <> <a href={VERIFIED_TEST.report} className="link">Read the report</a></>}</>}
          </p>

          <div className="wx-cta"><Link to="/shop?color=Coal" className="btn">Shop Coal black</Link><a href="#fe-cards" className="link">Explore the fabric</a></div>
        </div>
      </div>
    </section>
  );
}
