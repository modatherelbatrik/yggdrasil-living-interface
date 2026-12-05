// RECOVERED from Claude chat "Yggdrasil prototype"
// https://claude.ai/chat/50f467cd-3b5b-4c99-a972-2295b3458944 (msg 18, step 6)
// Retrieved 1 Dec 2026. NOT the original file: Claude delivered this JS
// minified in one line; whitespace was normalised for readability, logic unchanged.
// Treat as reference for pinning the WebSocket contract. If the original
// src/core-link.js is found on the laptop (expected at C:\dev\yggdrasil\src\),
// the original wins.
(() => {
  const CONFIG = { url: 'ws://127.0.0.1:14500', // mock now → Hermes/OpenHuman later
    retryMs: [1000, 2000, 5000, 10000, 30000] };
  const D = document, dot = () => D.querySelector('#ws-dot'), statusEl = () => D.querySelector('#ws-status');
  function status(t, c) { const d = dot(); if (d) d.style.background = c; const s = statusEl(); if (s) s.textContent = t; }
  const log = (...a) => console.log('[core-link]', ...a);
  const ADAPT = { LISTENING_STARTED: 'LISTENING_STARTED', LISTENING_ENDED: 'DORMANT', THINKING_STARTED: 'THINKING_STARTED', THINKING_ENDED: 'DORMANT', AGENT_EXECUTING: 'EXECUTING_STARTED', AGENT_COMPLETED: 'EXECUTING_ENDED', SPEAKING_STARTED: 'SPEAKING_STARTED', SPEAKING_ENDED: 'DORMANT', SPEAKING_LEVEL: 'SPEAKING_LEVEL', VISUAL_MODE_GHOST: 'VISUAL_MODE_GHOST', VISUAL_MODE_VISIBLE: 'VISUAL_MODE_VISIBLE' };
  function adapt(msg) {
    const ev = ADAPT[msg.type];
    if (!ev) { log('ignored:', msg.type); return; }
    if (ev === 'SPEAKING_LEVEL') { window.yggdrasil.emit('SPEAKING_LEVEL', msg.level ?? msg.value ?? 0.5); return; }
    if (ev === 'VISUAL_MODE_GHOST') { window.yggdrasil.ghost(true); return; }
    if (ev === 'VISUAL_MODE_VISIBLE') { window.yggdrasil.ghost(false); return; }
    window.yggdrasil.emit(ev, msg);
  }
  let ws, timer, attempt = 0;
  function open() {
    status('connecting…', '#facc15');
    try { ws = new WebSocket(CONFIG.url); } catch (e) { log('construct failed', e); schedule(); return; }
    ws.onopen = () => { attempt = 0; status('connected', '#22c55e'); log('connected'); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { log('bad json', e.data); return; } log('event', m); adapt(m); };
    ws.onerror = () => log('error');
    ws.onclose = (e) => { status('closed', '#f87171'); log('closed, code', e.code); timer = setTimeout(open, CONFIG.retryMs[Math.min(attempt++, CONFIG.retryMs.length - 1)]); };
  }
  function schedule() { timer = setTimeout(open, CONFIG.retryMs[Math.min(attempt++, CONFIG.retryMs.length - 1)]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open();
})();
