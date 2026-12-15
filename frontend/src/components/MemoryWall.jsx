import { useState } from 'react';
import { useReveal } from '../hooks.js';

const STATUS = {
  local: 'Saved in this browser, so your reactions and memories stay after a refresh.',
  connecting: 'Waking up the shared wall. Free hosting can take up to a minute on the first visit.',
  live: 'Shared wall: memories and reactions are visible to everyone who opens this page.',
  offline: 'Couldn’t reach the shared wall right now, so your entries are saved on this device for now.',
};

export default function MemoryWall({ shared }) {
  const [ref, seen] = useReveal();
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    const err = await shared.addNote(name.trim().slice(0, 30), body.slice(0, 160));
    setBusy(false);
    setMsg(err);
    if (!err) { setText(''); setName(''); }
  }

  return (
    <section id="wall" style={{ '--h': 200 }}>
      <div className="glow" />
      <div ref={ref} className={`wrap reveal${seen ? ' in' : ''}`}>
        <div className="eyebrow">Memory wall</div>
        <h2>Add a memory of your own</h2>
        <p className="fine" style={{ fontSize: '1rem', margin: 0 }}>
          Share a line about a moment you remember from the year. Please don’t include emails, phone numbers or other private details.
        </p>
        <form onSubmit={submit} autoComplete="off">
          <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)}
                 placeholder="Your first name (optional)" aria-label="Your first name (optional)" />
          <textarea value={text} maxLength={160} required onChange={(e) => setText(e.target.value)}
                    placeholder="A moment you’ll remember from 2026…" aria-label="Your memory" />
          <div className="row" style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Pinning…' : 'Pin to the wall'}</button>
            <span className="fine">{160 - text.length} left</span>
          </div>
        </form>
        <div className="notes" aria-live="polite">
          {shared.notes.length === 0 && <p className="empty">Be the first to pin a memory.</p>}
          {shared.notes.map((n, i) => (
            <div className="note" key={n.id ?? `l${i}`}>
              {'“'}{n.t}{'”'}<small>— {n.w || 'Anonymous'}</small>
            </div>
          ))}
        </div>
        <p className="fine" role="status">{msg || shared.error || STATUS[shared.mode]}</p>
      </div>
    </section>
  );
}
