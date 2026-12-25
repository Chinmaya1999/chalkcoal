import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Fabric3D from '../Fabric3D';
import Garment from '../Garment';
import { photosFor } from '../Garment';
import { useCatalogue, useInView, useReducedMotion } from './shared';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // mobile address-bar resizes must not re-pin the section

const TAGLINE = ['Black', 'remains', 'black', 'after', '100', 'washes.'];

// Verified test details are shown only once real data is filled in here — never invent lab figures.
// Example: { method: 'ISO 105-C06', lab: 'Name of lab', rating: 'Grade 4–5', report: '/docs/colour-fastness.pdf' }
const VERIFIED_TEST = null;

export default function WashChallenge() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const items = useCatalogue();
  const [lensRef, lensNear] = useInView('600px');

  // genuine product photography: the Heavyweight Tee in Coal
  const tee = items?.find((p) => p.sku === 'CC-U01');
  const photo = tee && photosFor(tee, 'Coal')[0];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s) => el.querySelector(s);
    const num = q('[data-num]'), bar = q('[data-bar]');
    const counter = { n: reduced ? 100 : 1 };
    const paint = () => { num.textContent = String(Math.round(counter.n)).padStart(2, '0'); if (bar) bar.style.transform = `scaleX(${counter.n / 100})`; };
    paint();
    if (reduced) return; // static layout, final state, no pinning

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${window.innerHeight * 4.2}`, pin: q('[data-pin]'), scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
      });
      gsap.set('[data-word]', { yPercent: 110, opacity: 0 });
      gsap.set('[data-lens]', { clipPath: 'circle(0% at 50% 50%)' });
      gsap.set('[data-cap="2"],[data-cap="3"],[data-cta]', { autoAlpha: 0, y: 24 });

      // 1 — wash counter 01 → 100 while the tee turns slowly in the light
      tl.to(counter, { n: 100, duration: 5, onUpdate: paint }, 0)
        .to('[data-tee]', { rotateY: 28, scale: 0.94, duration: 5 }, 0)
        .to('[data-rip]', { scale: 2.6, opacity: 0, duration: 1.2, stagger: { each: 0.35, repeat: 3 }, ease: 'power1.out' }, 0)
        // 2 — fabric close-up: the lens opens on the weave
        .to('[data-cap="1"]', { autoAlpha: 0, y: -24, duration: 0.5 }, 4.6)
        .to('[data-tee]', { xPercent: -12, autoAlpha: 0.22, duration: 1.4 }, 5)
        .to('[data-lens]', { clipPath: 'circle(60% at 50% 50%)', duration: 1.6, ease: 'power2.inOut' }, 5)
        .to('[data-lensin]', { scale: 1, duration: 1.8, ease: 'power2.out' }, 5)
        .fromTo('[data-cap="2"]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 5.7)
        .to({}, { duration: 1 })
        // 3 — the claim
        .to(['[data-cap="2"]', '[data-lens]', '[data-count]'], { autoAlpha: 0, duration: 0.8 }, 8.2)
        .to('[data-tag]', { autoAlpha: 1, duration: 0.2 }, 8.6)
        .to('[data-word]', { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.22, ease: 'power3.out' }, 8.7)
        .to('[data-cap="3"],[data-cta]', { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.2 }, 10.2)
        .to({}, { duration: 1 });
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className={`fe-wash ${reduced ? 'is-static' : ''}`} aria-labelledby="fe-wash-h">
      <div className="fe-pin" data-pin>
        <div className="fe-spot" aria-hidden />
        <div className="fe-grain" aria-hidden />
        <div className="fe-head">
          <span className="eyebrow">The Chalk&amp;Coal fabric experience</span>
          <span className="eyebrow">01 — The 100 wash challenge</span>
        </div>

        <div className="fe-tee" data-tee>
          <span className="fe-rip" data-rip aria-hidden /><span className="fe-rip" data-rip aria-hidden /><span className="fe-rip" data-rip aria-hidden />
          <div className="fe-float">
            {photo
              ? <img src={photo} alt="Chalk&Coal Heavyweight Tee in Coal black" width="720" height="900" decoding="async" />
              : <Garment type="Tee" color="#0b0b0b" />}
          </div>
        </div>

        <div className="fe-count" data-count aria-hidden>
          <small>Wash</small>
          <b data-num>01</b>
          <span className="fe-of">/ 100</span>
          <i className="fe-bar"><u data-bar /></i>
        </div>

        <div className="fe-lens" data-lens ref={lensRef}>
          <div className="fe-lensin" data-lensin>
            {lensNear && <Fabric3D tone="coal" className="fe-cloth" />}
          </div>
          <span className="fe-lens-tag">Fabric close-up · 3D illustration</span>
        </div>

        <div className="fe-caps">
          <p className="fe-cap" data-cap="1">Wash after wash after wash.</p>
          <p className="fe-cap" data-cap="2">Look closer. The weave is intact and the black is still deep — no grey cast, no fading.</p>
        </div>

        <div className="fe-tag" data-tag>
          <h2 id="fe-wash-h" aria-label={TAGLINE.join(' ')}>
            {TAGLINE.map((w, i) => <span className="fe-w" key={i} aria-hidden><span data-word>{w}</span></span>)}
          </h2>
          <p className="fe-cap fe-cap3" data-cap="3">
            {VERIFIED_TEST
              ? <>Tested to {VERIFIED_TEST.method} by {VERIFIED_TEST.lab} — rating {VERIFIED_TEST.rating}.{VERIFIED_TEST.report && <> <a href={VERIFIED_TEST.report} className="link">Read the report</a></>}</>
              : 'The Chalk&Coal colour-retention promise.'}
          </p>
          <div className="fe-cta" data-cta><Link to="/shop?color=Coal" className="btn light">Shop Coal black</Link><a href="#fe-cards" className="link">Explore the fabric</a></div>
        </div>
      </div>
    </section>
  );
}
