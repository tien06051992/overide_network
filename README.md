# Override Network

Small in-page tool to override network requests (fetch/xhr) and static assets (script/link) using simple rules. Ships as a bookmarklet or a UMD bundle.

## Build

- Install dependencies
- Build all artifacts

```
npm install
npm run build:all
```

Outputs under `dist/`:
- `overide_network.js`
- `overide_network.min.js`
- `overide_network_bookmarklet.min.js`

## Use as bookmarklet

- Open `dist/overide_network_bookmarklet.min.js`
- Copy the entire content and create a browser bookmark with it as the URL
- Click the bookmark on any page to open the overlay

## Use as script (demo)

Open `demo/index.html` (served via a simple static server) and try the buttons for fetch/xhr/assets.

## Rules

- Fields: From, To, Enabled
- Pattern types:
  - Literal (no wildcard)
  - Glob (`*` = any part up to `/`, `**` = across `/`), captures are used as `$1`, `$2`, ...
  - Regex (set `patternType: 'regex'` via API)
- Replacement supports `$1`, `$2`, ... groups

## API

A global `window.OverrideNetwork` object is exposed:
- `getRules()` / `setRules(rules)` / `addRule(rule)` / `updateRule(index, rule)` / `deleteRule(index)` / `clearRules()`
- `getOverrides()` / `clearOverrides()`
- `enable()` / `disable()` / `toggle()`; persisted `enabled` setting
- `on(event, handler)` events: `onOverride`, `onEnabledChange`

## Notes

- XHR and fetch calls are patched; axios is covered indirectly.
- DOM watcher processes existing script/stylesheet links at startup and future additions.
- Data persists in `localStorage` under keys `ON_OVERRIDE_RULES_V1` and `ON_SETTINGS_V1`.
