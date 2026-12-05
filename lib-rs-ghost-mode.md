# lib.rs — Ghost Mode (recovered from Claude chat)

Source: Claude chat "Yggdrasil prototype",
https://claude.ai/chat/50f467cd-3b5b-4c99-a972-2295b3458944 (msg 18, step 7).
Retrieved 1 Dec 2026. NOT the original file — code blocks as delivered in the
chat, to be inserted into the existing `src-tauri/src/lib.rs`. Do NOT create a
second `.setup()`: the tray code must go in the SAME `.setup()` closure as the
WebSocket server spawn, because a second `.setup` replaces the first.
If the original lib.rs is found on the laptop (expected at
`C:\dev\yggdrasil\src-tauri\src\lib.rs`), the original wins.

## Block A — imports + command

```rust
use tauri::{menu::{Menu, MenuItem}, tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent}, AppHandle, Manager};
#[tauri::command]
fn ghost_mode(app: AppHandle, on: bool) -> Result<(), String> {
  let win = app.get_webview_window("main").ok_or("no main window")?;
  if on { win.hide().map_err(|e| e.to_string())?; } else { win.show().map_err(|e| e.to_string())?; win.set_focus().map_err(|e| e.to_string())?; }
  Ok(())
}
```

## Block B — inside `.setup(|app| { ... })`, after the server spawn

```rust
let show = MenuItem::with_id(app, "show", "Show Yggdrasil", true, None::<&str>)?;
let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
let menu = Menu::with_items(app, &[&show, &quit])?;
let _tray = TrayIconBuilder::with_id("main")
  .icon(app.default_window_icon().ok_or("no icon")?.clone())
  .menu(&menu)
  .show_menu_on_left_click(false)
  .on_menu_event(|app, event| match event.id.as_ref() {
    "show" => { if let Some(w) = app.get_webview_window("main") { let _ = w.show(); let _ = w.set_focus(); } }
    "quit" => app.exit(0),
    _ => {}
  })
  .on_tray_icon_event(|tray, event| {
    if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
      let app = tray.app_handle();
      if let Some(w) = app.get_webview_window("main") { let _ = w.show(); let _ = w.set_focus(); }
    }
  })
  .build(app)?;
Ok(())
```

## Registration

`.invoke_handler(tauri::generate_handler![greet, ghost_mode])`
