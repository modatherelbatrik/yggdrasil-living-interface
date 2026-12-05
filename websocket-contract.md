# Yggdrasil WebSocket contract — pinned 1 Dec 2026

Source of truth: `src/core-link.js` as recovered from the Claude chat
"Yggdrasil prototype" (msg 18, step 6), plus
`E:\Yggdrasil — Living Interface v2.md` and the mock behaviour from chat msg 17.
The recovered core-link.js copy is whitespace-normalised; logic unchanged.
The mock Rust server code was never delivered by Claude, and the laptop
file search was stopped by the user before main.rs was read — so the mock's
exact payload shape is NOT verified from its code. Where core-link.js and
v2.md disagree, both are listed below and the disagreement is flagged,
not resolved.

## Connection

- URL: `ws://127.0.0.1:14500`
- Green dot: element `#ws-dot`, status text `#ws-status`. connecting → yellow
  `#facc15`; connected → green `#22c55e`; closed → red `#f87171`.
- Reconnect: client-driven on close, backoff `[1s, 2s, 5s, 10s, 30s]` (capped
  at 30 s). No heartbeat message. Bad JSON is logged and skipped. Unknown
  types are logged (`ignored:`) and skipped.

## Server → tree events (what Hermes must send)

Envelope: JSON with `type`. For all events except SPEAKING_LEVEL and the
VISUAL_MODE_* pair, the whole message object is passed to
`window.yggdrasil.emit(treeEvent, msg)`.

| type sent by core | tree event | payload read by core-link.js | notes |
|---|---|---|---|
| LISTENING_STARTED | LISTENING_STARTED | whole msg passed through | — |
| LISTENING_ENDED | DORMANT | — | — |
| THINKING_STARTED | THINKING_STARTED | — | — |
| THINKING_ENDED | DORMANT | — | — |
| AGENT_EXECUTING | EXECUTING_STARTED | whole msg; v2.md says `{region}` | region shape unverified |
| AGENT_COMPLETED | EXECUTING_ENDED | — | — |
| SPEAKING_STARTED | SPEAKING_STARTED | — | — |
| SPEAKING_ENDED | DORMANT | — | — |
| SPEAKING_LEVEL | SPEAKING_LEVEL | `msg.level ?? msg.value ?? 0.5` (0–1) | smoothed in renderer: fast attack, slow release; beat-driven surges |
| VISUAL_MODE_GHOST | ghost(true) | — | hide window to tray |
| VISUAL_MODE_VISIBLE | ghost(false) | — | show + focus |

## Mock server cycle (from chat, msg 17)

Every 5 seconds, cycling: LISTENING_STARTED → THINKING_STARTED →
AGENT_EXECUTING → AGENT_COMPLETED → SPEAKING_STARTED → SPEAKING_LEVEL
(with level values).

## Ghost Mode (Tauri side)

- JS: `window.__TAURI__.core.invoke('ghost_mode', {on})`; `#ghost-btn` click →
  ghost(true); `window.yggdrasil.ghost = ghost`.
- Rust: `ghost_mode` command hides/shows the "main" window (+ focus on show);
  tray menu: "Show Yggdrasil" / "Quit"; tray left-click restores. Register with
  `.invoke_handler(tauri::generate_handler![greet, ghost_mode])`. Tray code must
  live in the SAME `.setup()` closure as the server spawn.

## Disagreements / gaps — RESOLVED 1 Dec 2026

The user delegated the decision ("شوف الصح واعمله"). Rule applied: the running
code (core-link.js) wins over the prose spec (v2.md).

1. SPEAKING_LEVEL shape — RESOLVED: the contract is a TOP-LEVEL `level`
   (or `value`), 0–1. The v2.md example
   `{"type":"SPEAKING_LEVEL","data":{"level":0.42}}` is wrong against the
   running code: core-link.js reads `msg.level ?? msg.value ?? 0.5` and never
   looks inside `data`, so a `data.level` payload would silently fall back to
   0.5. Hermes (and any future core) must send the level at the top level.
   Recommended one-line hardening for later (not applied yet): accept
   `msg.data?.level` as a fallback too —
   `msg.level ?? msg.value ?? msg.data?.level ?? 0.5` — so the tree works even
   if a core sends the v2.md shape.
2. The four v2.md-only events — RESOLVED: NOT part of the server contract.
   Hermes must send only the 11 types in the table above.
   - SYSTEM_IDLE: dropped. The tree reaches DORMANT through the *_ENDED
     events, and starts Dormant by default — no idle event from the core
     is needed.
   - LISTENING_LEVEL: dropped from the server contract. Mic level is measured
     locally by the frontend analyser (v2.md: "Mic uses the real input level"),
     not sent by the core.
   - VISUAL_MODE_ACTIVATED / VISUAL_MODE_DEACTIVATED: superseded aliases.
     The running code's names are VISUAL_MODE_GHOST / VISUAL_MODE_VISIBLE
     (ghost(true) / ghost(false)). Same meaning, code's names win; Hermes
     must not send the v2.md names.
3. State names: v2.md names the five states Dormant/Listening/Thinking/
   Speaking/Executing; core-link.js emits DORMANT, LISTENING_STARTED,
   THINKING_STARTED, SPEAKING_STARTED, EXECUTING_STARTED/EXECUTING_ENDED to the
   renderer. The renderer (`yggdrasil.js`) defines the actual state machine —
   not yet read.
4. No heartbeat event anywhere; no disconnect event schema beyond `onclose`.
5. Mock Rust server code: not recovered (Claude never delivered step 5; laptop
   search stopped before main.rs was read). The exact payloads the mock sends
   are therefore unverified — the cycle order above comes from the user's
   msg 17, not from code.

## Next step for the Hermes integration

Contract is final: Hermes must send the 11 types in the table above, with
SPEAKING_LEVEL carrying a top-level `level` (0–1). The one-line hardening
(`msg.data?.level` fallback) is optional and can be applied when the
integration is coded. Remaining open items are gaps 3–5 above (renderer state
machine, heartbeat, mock server code) — none blocks the Hermes integration.
