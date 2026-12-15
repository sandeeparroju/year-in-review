import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from './api.js';

/* ---------- safe browser storage (falls back to memory if blocked) ---------- */
const mem = {};
const read = (k, d) => {
  try { const v = localStorage.getItem(k); if (v) return JSON.parse(v); } catch { /* blocked */ }
  return k in mem ? mem[k] : d;
};
const write = (k, v) => {
  mem[k] = v;
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ }
};

export function useStored(key, initial) {
  const [value, setValue] = useState(() => read(key, initial));
  const set = useCallback((update) => {
    setValue((prev) => {
      const next = typeof update === 'function' ? update(prev) : update;
      write(key, next);
      return next;
    });
  }, [key]);
  return [value, set];
}

/* ---------- scroll helpers ---------- */
export function useReveal() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

export function useScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setPct(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return pct;
}

/* ---------- reactions + memory wall, shared through the Java API when available ----------
   mode: 'local'      no API configured, data stays in this browser
         'connecting' API configured, waiting for it (free hosting may be waking up)
         'live'       connected, everyone sees the same data
         'offline'    API configured but unreachable, data stays in this browser */
export function useShared() {
  const [mine, setMine] = useStored('yir26:mine', {});
  const [local, setLocal] = useStored('yir26:notes', []);
  const [remote, setRemote] = useState([]);
  const [counts, setCounts] = useState({});
  const [mode, setMode] = useState(api.hasApi ? 'connecting' : 'local');
  const [error, setError] = useState('');
  const lastPin = useRef(0);

  const load = useCallback(async () => {
    if (!api.hasApi) return;
    try {
      const [memories, reactions] = await Promise.all([api.getMemories(), api.getReactions()]);
      setRemote(memories.map((x) => ({ id: x.id, w: x.name, t: x.body })));
      const c = {};
      reactions.forEach((x) => { c[x.moment + x.emoji] = x.n; });
      setCounts(c);
      setMode('live');
    } catch {
      setMode((prev) => (prev === 'live' ? 'live' : 'offline'));
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(() => { if (!document.hidden) load(); }, 30000);
    return () => clearInterval(id);
  }, [load]);

  const toggle = useCallback(async (moment, emoji) => {
    const k = moment + emoji;
    const on = !mine[k];
    setError('');
    setMine((m) => ({ ...m, [k]: on }));
    if (mode !== 'live') return;
    const bump = (d) => setCounts((c) => ({ ...c, [k]: Math.max(0, (c[k] || 0) + d) }));
    bump(on ? 1 : -1);
    try {
      await api.bumpReaction(moment, emoji, on ? 1 : -1);
    } catch {
      setMine((m) => ({ ...m, [k]: !on }));
      bump(on ? -1 : 1);
      setError('Couldn’t save that reaction. Please try again.');
    }
  }, [mine, mode, setMine]);

  const countFor = (moment, emoji) => {
    const k = moment + emoji;
    return mode === 'live' ? counts[k] || 0 : mine[k] ? 1 : 0;
  };

  /** Returns an error message, or '' on success. */
  const addNote = useCallback(async (name, body) => {
    if (Date.now() - lastPin.current < 8000) return 'One moment, then you can pin another memory.';
    lastPin.current = Date.now();
    if (mode === 'live') {
      try {
        const saved = await api.addMemory(name, body);
        setRemote((r) => [{ id: saved.id, w: saved.name, t: saved.body }, ...r]);
        return '';
      } catch (e) {
        lastPin.current = 0;
        return e.status === 429
          ? 'Slow down a little. Please try again in a minute.'
          : 'Couldn’t reach the shared wall. Please try again.';
      }
    }
    setLocal((l) => [{ w: name, t: body }, ...l].slice(0, 30));
    return '';
  }, [mode, setLocal]);

  return { mode, notes: mode === 'live' ? remote : local, countFor, toggle, addNote, mine, error };
}
