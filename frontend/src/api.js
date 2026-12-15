// Talks to the Java (Spring Boot) API. If VITE_API_URL is empty the app runs without a backend.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const hasApi = Boolean(BASE);

// Free hosting sleeps when idle and can take about a minute to wake, so the timeout is generous.
async function call(path, opts = {}, timeoutMs = 70000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(BASE + path, {
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      signal: ctrl.signal,
    });
    if (!res.ok) throw Object.assign(new Error('HTTP ' + res.status), { status: res.status });
    return res.status === 204 ? null : await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const getMemories = () => call('/api/memories');
export const addMemory = (name, body) => call('/api/memories', { method: 'POST', body: JSON.stringify({ name, body }) });
export const getReactions = () => call('/api/reactions');
export const bumpReaction = (moment, emoji, delta) =>
  call('/api/reactions', { method: 'POST', body: JSON.stringify({ moment, emoji, delta }) });
