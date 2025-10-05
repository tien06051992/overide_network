# Override Network - Architecture Documentation

## 📋 Table of Contents
- [Overview](#overview)
- [Project Structure](#project-structure)
- [Architecture Diagram](#architecture-diagram)
- [Core Components](#core-components)
- [Data Flow](#data-flow)
- [Build Process](#build-process)
- [API Reference](#api-reference)

---

## 🎯 Overview

**Override Network** là một bookmarklet tool cho phép override network requests (fetch/XHR) và static assets (script/link) trực tiếp trên trang web mà không cần cài extension.

### Key Features
✅ Simple substring matching và replacement  
✅ Override fetch, XMLHttpRequest, và DOM assets  
✅ Persist rules và settings trong localStorage  
✅ Shadow DOM isolation cho UI  
✅ Real-time override logging  
✅ Draggable UI panel  
✅ Enable/disable rules individually  

---

## 📁 Project Structure

```
overide_network/
├── src/
│   ├── index.js                    # Entry point - wires everything together
│   ├── core/
│   │   ├── state/
│   │   │   └── app.js              # AppState - manages enabled state & unpatchers
│   │   ├── rules/
│   │   │   ├── engine.js           # RulesEngine - substring matching logic
│   │   │   └── matchers.js         # (legacy, not used)
│   │   ├── patchers/
│   │   │   ├── fetch.js            # Monkey-patch window.fetch
│   │   │   └── xhr.js              # Monkey-patch XMLHttpRequest
│   │   ├── dom/
│   │   │   └── watcher.js          # MutationObserver for script/link tags
│   │   └── storage/
│   │       └── local.js            # localStorage helpers
│   └── ui/
│       └── overlay.js              # In-page UI (Shadow DOM)
├── dist/
│   ├── overide_network.js          # Dev build
│   ├── overide_network.min.js      # Production build
│   └── overide_network_bookmarklet.min.js  # Bookmarklet format
├── scripts/
│   └── make-bookmarklet.js         # Wrap minified code as bookmarklet
├── demo/
│   └── index.html                  # Test page
├── package.json
├── webpack.config.js
└── README.md
```

---

## 🏗️ Architecture Diagram

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser Page                           │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │              window.OverrideNetwork (API)             │ │
│  │  ┌─────────────────────────────────────────────────┐  │ │
│  │  │            src/index.js (Entry)                 │  │ │
│  │  │  • Initialize engine, state, settings           │  │ │
│  │  │  • Export API methods                           │  │ │
│  │  │  • Manage patchers lifecycle                    │  │ │
│  │  └─────────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────────┘ │
│                           │                                 │
│         ┌─────────────────┼─────────────────┐              │
│         │                 │                 │              │
│         ▼                 ▼                 ▼              │
│  ┌────────────┐    ┌────────────┐   ┌────────────┐        │
│  │   Fetch    │    │    XHR     │   │    DOM     │        │
│  │  Patcher   │    │  Patcher   │   │  Watcher   │        │
│  └────────────┘    └────────────┘   └────────────┘        │
│         │                 │                 │              │
│         └─────────────────┼─────────────────┘              │
│                           │                                 │
│                           ▼                                 │
│                   ┌──────────────┐                          │
│                   │ RulesEngine  │                          │
│                   │  .match(url) │                          │
│                   └──────────────┘                          │
│                           │                                 │
│                           ▼                                 │
│                   ┌──────────────┐                          │
│                   │  onOverride  │                          │
│                   │   callback   │                          │
│                   └──────────────┘                          │
│                           │                                 │
│         ┌─────────────────┼─────────────────┐              │
│         │                 │                 │              │
│         ▼                 ▼                 ▼              │
│  ┌────────────┐    ┌────────────┐   ┌────────────┐        │
│  │ overrides  │    │ localStorage│   │    UI      │        │
│  │    Log     │    │   persist   │   │  Overlay   │        │
│  └────────────┘    └────────────┘   └────────────┘        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Component Interaction Flow

```
┌──────────────┐
│   Browser    │
│  loads page  │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│ 1. Bookmarklet executed / Script loaded                 │
│    window.OverrideNetwork = api                         │
└──────┬───────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│ 2. Load rules from localStorage                         │
│    ON_OVERRIDE_RULES_V1: [{enabled, from, to}, ...]     │
│    ON_SETTINGS_V1: {enabled: true/false}                │
└──────┬───────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│ 3. If enabled, apply patchers:                          │
│    • patchFetch() - wrap window.fetch                   │
│    • patchXHR() - wrap XMLHttpRequest                   │
│    • startDomWatcher() - MutationObserver for assets    │
└──────┬───────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│ 4. Mount UI Overlay (Shadow DOM)                        │
│    • FAB button (ON)                                    │
│    • Panel with Rules & Overridden tabs                 │
│    • Subscribe to onOverride events                     │
└──────┬───────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│ 5. User interacts or page makes requests                │
│    ↓                                                     │
│    Request URL → RulesEngine.match()                    │
│    ↓                                                     │
│    Match found? → Replace URL → onOverride(evt)         │
│    ↓                                                     │
│    • Log to overridesLog[]                              │
│    • Notify listeners via window.__ON__listeners        │
│    ↓                                                     │
│    UI receives event → addOverrideRow()                 │
└──────────────────────────────────────────────────────────┘
```

---

## 🧩 Core Components

### 1. **src/index.js** (Entry Point)

**Responsibility:** Wire tất cả modules lại với nhau và export API

```javascript
// Singletons
const state = new AppState();           // Manage enabled state
const engine = new RulesEngine();       // Rule matching logic
const overridesLog = [];                // In-memory override history
const settings = loadSettings();        // Load from localStorage

// Core functions
function setRules(rules)                // Update engine & save to localStorage
function onOverride(evt)                // Log override & notify listeners
function applyPatches()                 // Apply fetch/xhr/dom patchers
function enable()                       // Enable tool
function disable()                      // Disable tool & unpatch

// API object (exported as default)
const api = {
  version, enabled, enable, disable, toggle,
  getRules, setRules, addRule, updateRule, deleteRule,
  getOverrides, clearOverrides, on(event, handler)
}
```

**Key Points:**
- Load rules từ localStorage khi khởi tạo
- Nếu `settings.enabled !== false` → auto enable và apply patches
- Export `api` as default → Webpack UMD sẽ expose ra `window.OverrideNetwork`
- Import `ui/overlay.js` cuối cùng để UI có thể đọc được global API

---

### 2. **src/core/state/app.js** (AppState)

**Responsibility:** Quản lý enabled state và unpatcher functions

```javascript
class AppState {
  enabled: boolean              // Tool enabled?
  unpatchers: Array<Function>   // Stack of unpatch functions
  
  enable()                      // Set enabled = true
  disable()                     // Set enabled = false + unpatchAll()
  registerUnpatch(fn)           // Add unpatcher to stack
  unpatchAll()                  // Call all unpatchers (restore originals)
}
```

**Use Case:**
- Khi disable → gọi `unpatchAll()` để restore original fetch/XHR
- Khi enable lại → re-apply patches

---

### 3. **src/core/rules/engine.js** (RulesEngine)

**Responsibility:** Substring matching và URL replacement

```javascript
class RulesEngine {
  allRules: Array<Rule>         // All rules (including disabled)
  rules: Array<Rule>            // Only enabled rules
  
  setRules(rules)               // Update rules
  match(url)                    // Returns {rule, from, to} or null
}

// Rule structure
type Rule = {
  enabled: boolean,
  from: string,                 // Substring to find
  to: string                    // Replacement string
}
```

**Matching Logic:**
```javascript
match(url) {
  for (const r of this.rules) {
    if (url.includes(r.from)) {
      const target = url.replace(r.from, r.to);
      return { rule: r, from: url, to: target };
    }
  }
  return null;
}
```

**Example:**
```javascript
// Rule: { from: 'anything', to: 'anything2' }
// URL: 'https://httpbin.org/anything/fetch-demo'
// Result: 'https://httpbin.org/anything2/fetch-demo'
```

---

### 4. **src/core/patchers/fetch.js** (patchFetch)

**Responsibility:** Monkey-patch `window.fetch`

```javascript
function patchFetch(engine, onOverride) {
  const orig = window.fetch.bind(window);
  
  async function patched(input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const hit = engine.match(url);
    if (hit) {
      onOverride?.({ type:'fetch', time, from:url, to:hit.to });
      input = hit.to;  // Replace URL
    }
    return orig(input, init);
  }
  
  window.fetch = patched;
  return () => { window.fetch = orig; }; // Unpatcher
}
```

**Key Points:**
- Wrap original fetch
- Match URL trước khi gọi original
- Return unpatcher function để restore

---

### 5. **src/core/patchers/xhr.js** (patchXHR)

**Responsibility:** Monkey-patch `XMLHttpRequest.open`

```javascript
function patchXHR(engine, onOverride) {
  const Orig = window.XMLHttpRequest;
  
  function Patched() {
    const xhr = new Orig();
    const open = xhr.open;
    xhr.open = function(method, url, ...rest) {
      const hit = engine.match(url);
      if(hit) {
        onOverride?.({ type:'xhr', time, from:url, to:hit.to });
        url = hit.to;  // Replace URL
      }
      return open.call(this, method, url, ...rest);
    };
    return xhr;
  }
  
  window.XMLHttpRequest = Patched;
  return () => { window.XMLHttpRequest = Orig; };
}
```

**Key Points:**
- Wrap constructor
- Intercept `open()` method
- Return unpatcher function

---

### 6. **src/core/dom/watcher.js** (startDomWatcher)

**Responsibility:** Replace matching `<script src>` và `<link href>` tags

```javascript
function startDomWatcher(engine, onOverride) {
  function processNode(node) {
    if (node.tagName === 'SCRIPT' && node.src) {
      const hit = engine.match(node.src);
      if (hit) {
        const s = document.createElement('script');
        s.src = hit.to;
        node.replaceWith(s);
        onOverride?.({ type:'assets', from:node.src, to:hit.to });
      }
    }
    // Similar for <link rel="stylesheet">
  }
  
  // Initial scan
  document.querySelectorAll('script[src], link[rel="stylesheet"][href]')
    .forEach(processNode);
  
  // Observe future additions
  const mo = new MutationObserver(muts => {
    for(const m of muts) {
      m.addedNodes?.forEach(processNode);
    }
  });
  mo.observe(document.documentElement, {childList:true, subtree:true});
  
  return () => mo.disconnect();
}
```

**Key Points:**
- Initial scan tất cả existing scripts/links
- MutationObserver để catch dynamic additions
- Replace node với new node có URL mới

---

### 7. **src/core/storage/local.js**

**Responsibility:** localStorage persistence

```javascript
const KEY_RULES = 'ON_OVERRIDE_RULES_V1';
const KEY_SETTINGS = 'ON_SETTINGS_V1';

function loadRules()           // Returns Rule[]
function saveRules(rules)      // Persist rules
function loadSettings()        // Returns {enabled: boolean}
function saveSettings(s)       // Persist settings
```

**Data Structure:**
```javascript
// localStorage['ON_OVERRIDE_RULES_V1']
[
  { enabled: true, from: 'anything', to: 'anything2' },
  { enabled: false, from: 'old.com', to: 'new.com' }
]

// localStorage['ON_SETTINGS_V1']
{ enabled: true }
```

---

### 8. **src/ui/overlay.js** (UI Overlay)

**Responsibility:** In-page UI với Shadow DOM isolation

**UI Structure:**
```
┌────────────────────────────────────────┐
│  [ON] FAB Button (draggable)          │
└────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Override Network [v0.1]      [✓ Enable] [➖] [✖]           │
├─────────────────────────────────────────────────────────────┤
│ [Rules] [Overridden]                                        │
├──────────────────┬──────────────────────────────────────────┤
│ [Add Rule]       │  Rule Editor Form                        │
│                  │  ┌─────────────────────────────────────┐ │
│ Rule [On]        │  │ Enabled: [On ▼]                    │ │
│ from: anything   │  │ From: [anything_______________]    │ │
│ to: anything2    │  │ To:   [anything2______________]    │ │
│ [Toggle][Edit]   │  │ [Save] [Cancel]                    │ │
│ [Delete]         │  └─────────────────────────────────────┘ │
│                  │                                          │
│ Rule [Off]       │  Overridden (real-time)                 │
│ from: old.com    │  ┌─────────────────────────────────────┐ │
│ to: new.com      │  │ [fetch] 10:30:45                   │ │
│ [Toggle][Edit]   │  │ From: https://...anything...       │ │
│ [Delete]         │  │ To:   https://...anything2...      │ │
│                  │  └─────────────────────────────────────┘ │
│                  │  [Clear] 3 items                        │
└──────────────────┴──────────────────────────────────────────┘
```

**Key Functions:**
```javascript
const API = () => window.OverrideNetwork;  // Accessor

function renderRules()           // Render all rules (including disabled)
function openEditor(idx, rule)   // Open editor form
function addOverrideRow(evt)     // Add override card to list
```

**Event Subscription:**
```javascript
// Subscribe to onOverride events
setTimeout(() => {
  API()?.on('onOverride', (evt) => {
    console.log('[ON] Overlay received override event:', evt);
    addOverrideRow(evt);
  });
}, 100);
```

**Shadow DOM Mounting:**
```javascript
const host = document.createElement('div');
host.id = 'on-overlay-host';
document.body.appendChild(host);
const shadow = host.attachShadow?.({ mode: 'open' }) ?? null;

function mount(node, where='body') {
  if (shadow) shadow.appendChild(node);
  else if (where==='head') document.head.appendChild(node);
  else document.body.appendChild(node);
}
```

---

## 🔄 Data Flow

### Override Flow (Request Interception)

```
1. Browser makes request
   ↓
2. Patched fetch/XHR intercepts
   ↓
3. engine.match(url)
   ↓
4. Match found? Replace URL
   ↓
5. onOverride({ type, from, to })
   ↓
   ├─→ Push to overridesLog[]
   │
   └─→ window.__ON__listeners.onOverride(evt)
       ↓
       UI overlay receives event
       ↓
       addOverrideRow(evt) - Update Overridden tab
```

### Rule Management Flow

```
User clicks "Add Rule" in UI
↓
openEditor(-1, {enabled:true, from:'', to:''})
↓
User fills form & clicks "Save"
↓
API().addRule(payload)
↓
engine.allRules.push(newRule)
↓
saveRules(engine.allRules)  // Persist to localStorage
↓
renderRules()  // Re-render UI
```

### Enable/Disable Flow

```
User toggles Enable checkbox
↓
API().disable() or API().enable()
↓
If disable:
  state.disable()
  └─→ state.unpatchAll()  // Restore originals
      └─→ Call all unpatcher functions
  
If enable:
  state.enable()
  └─→ applyPatches()
      ├─→ patchFetch(engine, onOverride)
      ├─→ patchXHR(engine, onOverride)
      └─→ startDomWatcher(engine, onOverride)
↓
saveSettings({enabled: true/false})
↓
emitEnabledChange()
```

---

## 🔨 Build Process

### Build Scripts

```json
{
  "build": "webpack --mode=development",
  "build:min": "webpack --mode=production",
  "build:bookmarklet": "node scripts/make-bookmarklet.js dist/overide_network.min.js > dist/overide_network_bookmarklet.min.js",
  "build:all": "npm run build && npm run build:min && npm run build:bookmarklet"
}
```

### Build Pipeline

```
src/index.js (Entry)
↓
Webpack (webpack.config.js)
├─ Mode: development
│  ↓
│  dist/overide_network.js (28.5 KiB)
│  └─ With source maps
│
└─ Mode: production
   ↓
   dist/overide_network.min.js (14.5 KiB)
   ├─ Terser minification
   └─ No source maps
   ↓
   scripts/make-bookmarklet.js
   ↓
   dist/overide_network_bookmarklet.min.js
   └─ Wrapped as: javascript:(function(){...})()
```

### Webpack Configuration

```javascript
{
  entry: 'src/index.js',
  output: {
    library: {
      name: 'OverrideNetwork',
      type: 'umd',
      export: 'default',  // ← Export default as global
    },
    globalObject: 'this',
  },
  optimization: {
    minimizer: [TerserPlugin]
  }
}
```

**Key Point:** `export: 'default'` để expose default export thành `window.OverrideNetwork` trong UMD format

---

## 📚 API Reference

### Public API Methods

```javascript
window.OverrideNetwork = {
  version: '0.1.0',
  
  // State
  enabled: boolean (getter),
  
  // Lifecycle
  enable(): void
  disable(): void
  toggle(): void
  
  // Rules Management
  getRules(): Rule[]                    // Returns allRules (including disabled)
  setRules(rules: Rule[]): void
  addRule(rule: Rule): void
  updateRule(index: number, rule: Rule): void
  deleteRule(index: number): void
  clearRules(): void
  
  // Overrides Log
  getOverrides(): Override[]
  clearOverrides(): void
  
  // Events
  on(event: 'onOverride' | 'onEnabledChange', handler: Function): Unsubscribe
}
```

### Type Definitions

```typescript
type Rule = {
  enabled: boolean,
  from: string,      // Substring to find in URL
  to: string         // Replacement string
}

type Override = {
  id: string,
  type: 'fetch' | 'xhr' | 'assets',
  time: number,
  from: string,      // Original URL
  to: string         // Replaced URL
}

type Unsubscribe = () => void
```

### Event System

```javascript
// Internal event bus
window.__ON__listeners = {
  onOverride: (evt: Override) => void,
  onEnabledChange: (enabled: boolean) => void,
  onClearOverrides: () => void
}

// Subscribe
const unsub = API().on('onOverride', (evt) => {
  console.log('Override:', evt);
});

// Unsubscribe
unsub();
```

---

## 🚀 Usage Examples

### Using as Script Tag

```html
<script src="dist/overide_network.js"></script>
<script>
  // Add rule
  OverrideNetwork.addRule({
    enabled: true,
    from: 'api.example.com',
    to: 'localhost:3000'
  });
  
  // Listen to overrides
  OverrideNetwork.on('onOverride', (evt) => {
    console.log(`[${evt.type}] ${evt.from} → ${evt.to}`);
  });
</script>
```

### Using as Bookmarklet

1. Copy nội dung của `dist/overide_network_bookmarklet.min.js`
2. Tạo bookmark mới trong browser
3. Paste code vào URL field
4. Click bookmark trên bất kỳ trang nào để activate tool

---

## 🔧 Debugging

### Console Logs

Tool có built-in logging với prefix `[ON]`:

```javascript
// Override detected
[ON] Override detected: fetch https://... -> https://...

// Event subscription
[ON] Subscribing to onOverride events

// UI receives event
[ON] Overlay received override event: {type, from, to}

// API calls
[ON] Calling addRule {...}
[ON] Calling updateRule 0 {...}
```

### Common Issues

1. **"API not ready"** → Webpack UMD export issue, check `webpack.config.js` có `export: 'default'`
2. **Overridden list không update** → Check console logs, verify event subscription
3. **Rules không persist** → Check localStorage permissions
4. **Toggle không hoạt động** → Verify API.getRules() returns `allRules` not `rules`

---

## 📝 Notes

- **Simple Substring Matching**: Không dùng glob/regex patterns, chỉ `url.includes()` và `url.replace()`
- **Shadow DOM**: UI được isolate để tránh conflict với page styles
- **Event-Driven**: Core và UI communicate qua event system (`window.__ON__listeners`)
- **Unpatcher Pattern**: Mỗi patcher return một unpatcher function để restore originals
- **Delayed Initialization**: UI subscribe events với 100ms delay để ensure API ready

---

**Version:** 0.1.0  
**Last Updated:** October 4, 2025
