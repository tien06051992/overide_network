# Override Network – UI Demo

This is a static prototype to review the overlay UI before wiring logic.

How to open:
1. Open `ui-demo/index.html` in your browser (double click on Windows).
2. Click "Open Overlay" or the floating "ON" button to toggle the panel.

What to review:
- Layout: floating button, draggable header, tabs (Rules, Settings, Overridden, Logs)
- Rules list cards with actions (Edit/Toggle/Delete) – currently non-functional
- Settings toggles (Auto start, Verbose, Safe mode)
- Overridden table updates in real-time (demo data) with Copy/Clear
- Basic theming, spacing, and readability

Notes:
- This is static; no persistence yet. It mirrors the planned components in requirement.md.
- After approval, we will move this UI into `src/ui/` and integrate with storage, rules engine, and patchers.
