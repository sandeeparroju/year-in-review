import { useState } from 'react';
import { MOMENTS, OWNER } from './moments.js';
import { useReveal, useScrollProgress, useShared } from './hooks.js';
import Moment from './components/Moment.jsx';
import MemoryWall from './components/MemoryWall.jsx';

function Closing() {
  const [ref, seen] = useReveal();
  const [msg, setMsg] = useState('');

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text: 'My 2026 year in review', url }); } catch { /* cancelled */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMsg('Link copied. Paste it anywhere.');
    } catch {
      setMsg('Copy the address from your browser’s address bar to share.');
    }
  }

  return (
    <section id="end" style={{ '--h': 330 }}>
      <div className="glow" />
      <div ref={ref} className={`wrap reveal${seen ? ' in' : ''}`}>
        <div className="eyebrow">That’s a wrap</div>
        <h2>Thank you for reading my year.</h2>
        <p>Here’s to 2027: more shipping, more learning, more people to build with.</p>
        <div className="row">
          <button className="btn" onClick={share}>Share this page</button>
          <a className="btn ghost" href="#hero">Back to the top</a>
        </div>
        <p className="fine" role="status">{msg}</p>
      </div>
    </section>
  );
}

export default function App() {
  const progress = useScrollProgress();
  const shared = useShared();

  return (
    <>
      <div id="bar" aria-hidden="true" style={{ width: `${progress}%` }} />

      <section id="hero" style={{ '--h': 265 }}>
        <div className="glow" />
        <div className="wrap reveal in">
          <div className="eyebrow">The year in review</div>
          <h1>2026</h1>
          <p>Seven moments that shaped my year. Scroll through, tap what glows, and leave a memory of your own.</p>
          <a className="btn" href="#m0">Start the story</a>
          <div className="hint" aria-hidden="true">↓ scroll</div>
        </div>
      </section>

      <main>
        {MOMENTS.map((d, i) => (
          <Moment key={d.t} d={d} index={i} total={MOMENTS.length} shared={shared} />
        ))}
      </main>

      <MemoryWall shared={shared} />
      <Closing />
      <footer>Made by <strong>{OWNER}</strong> · React, Java (Spring Boot) and PostgreSQL · 2026</footer>
    </>
  );
}
