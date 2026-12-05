// RECOVERED from Claude chat "Yggdrasil prototype"
// https://claude.ai/chat/50f467cd-3b5b-4c99-a972-2295b3458944 (msg 18, step 7)
// Retrieved 1 Dec 2026. NOT the original file: Claude delivered this JS
// minified in one line; whitespace was normalised for readability, logic unchanged.
// Ghost Mode bridge: invokes the Tauri 'ghost_mode' command.
// If the original src/tauri-bridge.js is found on the laptop
// (expected at C:\dev\yggdrasil\src\), the original wins.
(() => {
  const T = window.__TAURI__;
  if (!T?.core) return;
  const ghost = (on) => T.core.invoke('ghost_mode', { on });
  const btn = document.querySelector('#ghost-btn');
  if (btn) btn.addEventListener('click', () => ghost(true));
  window.yggdrasil = window.yggdrasil || {};
  window.yggdrasil.ghost = ghost;
})();
