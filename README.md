# Yggdrasil Living Interface

A Tauri desktop app: a glowing world tree on your screen that shows
what your assistant is doing, instead of a chat window.

Part of the Yggdrasil project — a self-hosted, local-first smart-home
AI system with two assistant personas (Mimir for deep knowledge,
Freya for daily coordination).

## How it works

The tree has five states — **Dormant, Listening, Thinking, Speaking,
Executing** — driven by events from the assistant core (Hermes) over
a local WebSocket. **Ghost Mode** hides the window to the system
tray; a click on the tray icon brings it back.

## Contents

- `core-link.js` — the WebSocket client that connects the tree to
  the core. Reconnects with backoff, shows a status dot, and maps
  server events to tree states.
- `tauri-bridge.js` — the Ghost Mode bridge: invokes the Tauri
  `ghost_mode` command from the UI.
- `lib-rs-ghost-mode.md` — the Rust side of Ghost Mode: the
  `ghost_mode` command (hide/show window + focus), tray menu, and
  tray left-click restore.
- `websocket-contract.md` — the pinned contract: `ws://127.0.0.1:14500`
  and the 11 event types Hermes must send (`LISTENING_STARTED`,
  `LISTENING_ENDED`, `THINKING_STARTED`, `THINKING_ENDED`,
  `AGENT_EXECUTING`, `AGENT_COMPLETED`, `SPEAKING_STARTED`,
  `SPEAKING_ENDED`, `SPEAKING_LEVEL`, `VISUAL_MODE_GHOST`,
  `VISUAL_MODE_VISIBLE`). The running code wins over prose where
  they disagree — see the contract for the resolved cases.

## Status — honest

Work in progress. The UI shell, Ghost Mode, and the contract are
done. The brain (Hermes) integration is not built yet, and the mock
Rust server code was never recovered, so its exact payload shape is
unverified from source. The renderer (`yggdrasil.js`) is not in
this repo. What is here is real and runs; what is missing is named
in the contract rather than hidden.

## License

MIT — see `LICENSE`.
