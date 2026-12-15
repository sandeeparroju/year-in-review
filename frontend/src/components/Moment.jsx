import { useEffect, useState } from 'react';
import { EMOJI } from '../moments.js';
import { useReveal } from '../hooks.js';

function CountUp({ to, start }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return undefined; }
    let raf;
    let t0 = null;
    const frame = (t) => {
      if (t0 === null) t0 = t;
      const p = Math.min((t - t0) / 1400, 1);
      setV(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [start, to]);
  return <>{v.toLocaleString()}</>;
}

function FlipCard({ d }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button className="flip" aria-pressed={flipped} aria-label={`${d.flip.hint}. Tap to flip.`}
            onClick={() => setFlipped((f) => !f)}>
      <span>
        <span className="face front"><b>{d.e}</b><i>👆 {d.flip.hint}</i></span>
        <span className="face back"><em>On the back</em>{d.flip.back}</span>
      </span>
    </button>
  );
}

export default function Moment({ d, index, total, shared }) {
  const [ref, seen] = useReveal();
  const hasNum = d.n !== undefined && d.n !== null;

  const side = d.flip
    ? <FlipCard d={d} />
    : <div className="num">{hasNum ? <CountUp to={d.n} start={seen} /> : d.e}<small>{d.u}</small></div>;

  return (
    <section className="moment" id={`m${index}`} style={{ '--h': d.h }}>
      <div className="glow" />
      <div className="idx" aria-hidden="true">{index + 1}</div>
      <div ref={ref} className={`wrap grid reveal${seen ? ' in' : ''}`}>
        <div>
          <div className="eyebrow">{d.m} · {index + 1} of {total}</div>
          <h2>{d.t}</h2>
          <p className="line">{d.l}</p>
          {d.flip && hasNum && (
            <div className="num" style={{ fontSize: 'clamp(2.6rem,9vw,4.5rem)', marginBottom: '1rem' }}>
              <CountUp to={d.n} start={seen} /><small>{d.u}</small>
            </div>
          )}
          <div className="reacts" role="group" aria-label="Reactions">
            {EMOJI.map((e) => (
              <button key={e} className="chip" aria-label={`React with ${e}`}
                      aria-pressed={Boolean(shared.mine[index + e])}
                      onClick={() => shared.toggle(index, e)}>
                {e} <span>{shared.countFor(index, e)}</span>
              </button>
            ))}
          </div>
        </div>
        {side}
      </div>
    </section>
  );
}
