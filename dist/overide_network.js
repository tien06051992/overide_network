(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory();
	else if(typeof define === 'function' && define.amd)
		define([], factory);
	else if(typeof exports === 'object')
		exports["OverrideNetwork"] = factory();
	else
		root["OverrideNetwork"] = factory();
})(this, () => {
return /******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./src/core/dom/watcher.js":
/*!*********************************!*\
  !*** ./src/core/dom/watcher.js ***!
  \*********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   startDomWatcher: () => (/* binding */ startDomWatcher)
/* harmony export */ });
function startDomWatcher(engine, onOverride){
  function processNode(node){
    if(node && node.tagName){
      const tag = node.tagName.toLowerCase();
      if(tag === 'script' && node.src){
        const hit = engine.match(node.src);
        if(hit){
          const s = document.createElement('script');
          s.src = hit.to; s.async = node.async; s.defer = node.defer;
          node.replaceWith(s);
          onOverride?.({ type:'assets', time:Date.now(), from: node.src, to: hit.to });
        }
      }
      if(tag === 'link' && node.rel === 'stylesheet' && node.href){
        const hit = engine.match(node.href);
        if(hit){
          const l = document.createElement('link');
          l.rel='stylesheet'; l.href=hit.to;
          node.replaceWith(l);
          onOverride?.({ type:'assets', time:Date.now(), from: node.href, to: hit.to });
        }
      }
    }
  }
  // Initial scan
  document.querySelectorAll('script[src],link[rel="stylesheet"][href]')
    .forEach(node => processNode(node));
  // Observe future changes
  const mo = new MutationObserver(muts => {
    for(const m of muts){
      m.addedNodes?.forEach(node => {
        processNode(node);
      });
    }
  });
  mo.observe(document.documentElement, { childList:true, subtree:true });
  return () => mo.disconnect();
}


/***/ }),

/***/ "./src/core/patchers/fetch.js":
/*!************************************!*\
  !*** ./src/core/patchers/fetch.js ***!
  \************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   patchFetch: () => (/* binding */ patchFetch)
/* harmony export */ });
function patchFetch(engine, onOverride){
  if (!window.fetch || window.fetch.__on_patched) return () => {};
  const orig = window.fetch.bind(window);
  async function patched(input, init){
    try{
      const url = typeof input === 'string' ? input : input.url;
      const hit = engine.match(url);
      if (hit){
        onOverride?.({ type:'fetch', time:Date.now(), from: url, to: hit.to });
        input = hit.to;
      }
    }catch(e){ console.debug('[ON] fetch patch err', e); }
    return orig(input, init);
  }
  patched.__on_patched = true;
  window.fetch = patched;
  return () => { window.fetch = orig; };
}


/***/ }),

/***/ "./src/core/patchers/xhr.js":
/*!**********************************!*\
  !*** ./src/core/patchers/xhr.js ***!
  \**********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   patchXHR: () => (/* binding */ patchXHR)
/* harmony export */ });
function patchXHR(engine, onOverride){
  const XHR = window.XMLHttpRequest;
  if (!XHR || XHR.__on_patched) return () => {};
  const Orig = XHR;
  function Patched(){
    const xhr = new Orig();
    const open = xhr.open;
    xhr.open = function(method, url, ...rest){
      try{
        const hit = engine.match(url);
        if(hit){
          onOverride?.({ type:'xhr', time:Date.now(), from:url, to:hit.to });
          url = hit.to;
        }
      }catch(e){ console.debug('[ON] xhr patch err', e); }
      return open.call(this, method, url, ...rest);
    };
    return xhr;
  }
  Patched.__on_patched = true;
  window.XMLHttpRequest = Patched;
  return () => { window.XMLHttpRequest = Orig; };
}


/***/ }),

/***/ "./src/core/rules/engine.js":
/*!**********************************!*\
  !*** ./src/core/rules/engine.js ***!
  \**********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RulesEngine: () => (/* binding */ RulesEngine)
/* harmony export */ });
// Rule: { id, enabled, from, to }
// Simple substring matching and replacement
class RulesEngine {
  constructor(rules = []) { this.setRules(rules); }
  setRules(rules){
    this.allRules = rules || [];
    // Only use enabled rules for matching
    this.rules = this.allRules.filter(r => r && r.enabled !== false);
  }
  match(url){
    for (const r of this.rules) {
      if (url.includes(r.from)) {
        const target = url.replace(r.from, r.to);
        return { rule: r, from: url, to: target };
      }
    }
    return null;
  }
}


/***/ }),

/***/ "./src/core/state/app.js":
/*!*******************************!*\
  !*** ./src/core/state/app.js ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AppState: () => (/* binding */ AppState)
/* harmony export */ });
class AppState{
  constructor(){ this.enabled = true; this.unpatchers = []; }
  enable(){ this.enabled = true; }
  disable(){ this.enabled = false; this.unpatchAll(); }
  registerUnpatch(fn){ if(typeof fn==='function') this.unpatchers.push(fn); }
  unpatchAll(){
    for(const fn of this.unpatchers.splice(0)){
      try{ fn(); }catch{}
    }
  }
}


/***/ }),

/***/ "./src/core/storage/local.js":
/*!***********************************!*\
  !*** ./src/core/storage/local.js ***!
  \***********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   loadRules: () => (/* binding */ loadRules),
/* harmony export */   loadSettings: () => (/* binding */ loadSettings),
/* harmony export */   saveRules: () => (/* binding */ saveRules),
/* harmony export */   saveSettings: () => (/* binding */ saveSettings)
/* harmony export */ });
const KEY_RULES = 'ON_OVERRIDE_RULES_V1';
const KEY_SETTINGS = 'ON_SETTINGS_V1';

function loadRules(){
  try { return JSON.parse(localStorage.getItem(KEY_RULES) || '[]'); } catch { return []; }
}
function saveRules(rules){
  try { localStorage.setItem(KEY_RULES, JSON.stringify(rules||[])); } catch {}
}
function loadSettings(){
  try { return JSON.parse(localStorage.getItem(KEY_SETTINGS) || '{}'); } catch { return {}; }
}
function saveSettings(s){
  try { localStorage.setItem(KEY_SETTINGS, JSON.stringify(s||{})); } catch {}
}


/***/ }),

/***/ "./src/ui/overlay.js":
/*!***************************!*\
  !*** ./src/ui/overlay.js ***!
  \***************************/
/***/ (() => {

// Minimal overlay wired to window.OverrideNetwork with Shadow DOM isolation when available
(function(){
  if (typeof window === 'undefined') return;
  const API = () => window.OverrideNetwork;
  if (document.getElementById('on-overlay-host')) return; // already mounted

  // Host and Shadow Root (if supported)
  const host = document.createElement('div');
  host.id = 'on-overlay-host';
  document.body.appendChild(host);
  const shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null;

  function mount(node, where = 'body'){
    if (shadow) { shadow.appendChild(node); return; }
    if (where === 'head') document.head.appendChild(node); else document.body.appendChild(node);
  }

  const style = document.createElement('style');
  style.textContent = `
  .on-fab{position:fixed;right:20px;bottom:76px;z-index:2147483646;border:none;background:#88E788;color:#000;padding:10px 12px;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.2);font-weight:700;cursor:pointer}
  .on-panel{position:fixed;right:20px;bottom:76px;width:760px;max-height:70vh;display:none;flex-direction:column;background:#fff;color:#000;border:1px solid #c9eec9;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.25);z-index:2147483647}
  .on-panel.open{display:flex}
  .on-header{display:flex;align-items:center;gap:8px;background:#88E788;color:#000;padding:8px 10px;border-top-left-radius:10px;border-top-right-radius:10px}
  .on-title{font-weight:700}
  .on-chip{font-size:12px;background:#e3f7e3;color:#0a0;padding:2px 6px;border-radius:999px}
  .on-chip.ok{background:#e3f7e3;color:#1b5e20}
  .on-chip.danger{background:#ffe7e7;color:#b71c1c}
  .on-btn{border:1px solid #ddd;background:#fff;color:#000;padding:6px 10px;border-radius:6px;cursor:pointer}
  .on-btn.primary{background:#88E788;border-color:#88E788}
  .on-btn.danger{background:#ffe7e7;border-color:#ffb0b0;color:#b00000}
  .on-tabs{display:flex;gap:4px;padding:8px;border-bottom:1px solid #eee}
  .on-tab{border:none;background:transparent;padding:6px 8px;border-bottom:2px solid transparent;cursor:pointer}
  .on-tab.active{border-bottom-color:#2a8a2a;font-weight:700}
  .on-body{display:flex;gap:10px;padding:10px;overflow:auto}
  .on-left{width:40%;min-width:260px}
  .on-right{flex:1}
  .on-list{display:flex;flex-direction:column;gap:8px}
  .on-card{border:1px solid #eee;border-radius:8px;padding:8px;background:#fff}
  .on-row{display:flex;gap:8px;align-items:center}
  .on-field{display:flex;flex-direction:column;gap:4px}
  .on-input,.on-select{padding:6px 8px;border:1px solid #ddd;border-radius:6px}
  .on-small{font-size:12px;color:#444}
  .on-ov-list{display:flex;flex-direction:column-reverse;gap:8px}
  .on-ov-code{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;background:#f7f7f7;border:1px solid #eee;padding:6px;border-radius:6px;white-space:pre-wrap;word-break:break-all}
  .drag{cursor:move}
  `;
  mount(style, 'head');

  const root = document.createElement('div');
  root.id = 'on-overlay-root';
  mount(root);
  const fab = document.createElement('button');
  fab.className = 'on-fab drag';
  fab.title = 'Override Network';
  fab.textContent = 'ON';
  root.appendChild(fab);
  const panel = document.createElement('div');
  panel.className = 'on-panel';
  panel.innerHTML = `
    <div class="on-header drag">
      <div class="on-title">Override Network</div>
      <div class="on-chip">v0.1</div>
      <div style="flex:1"></div>
      <label class="on-small"><input type="checkbox" id="on-enabled" checked /> Enable</label>
      <button class="on-btn" id="on-min" title="Minimize">➖</button>
      <button class="on-btn danger" id="on-close" title="Close">✖</button>
    </div>
    <div class="on-tabs">
      <button class="on-tab active" data-tab="rules">Rules</button>
      <button class="on-tab" data-tab="overrides">Overridden</button>
    </div>
    <div class="on-body">
      <aside class="on-left">
        <div class="on-row">
          <button class="on-btn primary" id="rule-add">Add Rule</button>
        </div>
        <div class="on-list" id="rule-list"></div>
      </aside>
      <section class="on-right">
        <div data-view="rules" class="on-view">
          <div class="on-card" id="rule-editor" hidden>
            <h4>Add / Edit Rule</h4>
            <div class="on-row">
              <div class="on-field" style="width:160px">
                <label class="on-small">Enabled</label>
                <select class="on-select" id="f-enabled"><option value="true">On</option><option value="false">Off</option></select>
              </div>
            </div>
            <div class="on-field">
              <label class="on-small">From (substring to find)</label>
              <input class="on-input" id="f-from" placeholder="anything" />
            </div>
            <div class="on-field">
              <label class="on-small">To (replacement)</label>
              <input class="on-input" id="f-to" placeholder="anything2" />
            </div>
            <div class="on-row" style="margin-top:8px">
              <button class="on-btn primary" id="rule-save">Save</button>
              <button class="on-btn" id="rule-cancel">Cancel</button>
            </div>
          </div>
        </div>
        <div data-view="overrides" class="on-view" hidden>
          <div class="on-card">
            <h4>Overridden (real-time)</h4>
            <div class="on-ov-list" id="overrides-list"></div>
            <div class="on-row" style="margin-top:8px">
              <button class="on-btn" id="ov-clear">Clear</button>
              <span class="on-small" id="ov-count">0 items</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
  mount(panel);

  // Draggable
  function makeDraggable(handle, moveTarget){
    let sx, sy, dragging=false;
    handle.addEventListener('mousedown', e => { dragging=true; sx=e.clientX; sy=e.clientY; e.preventDefault(); });
    window.addEventListener('mousemove', e => {
      if(!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      moveTarget.style.right = `${Math.max(10, parseInt(moveTarget.style.right||'20') - dx)}px`;
      moveTarget.style.bottom = `${Math.max(10, parseInt(moveTarget.style.bottom||'76') - dy)}px`;
      sx=e.clientX; sy=e.clientY;
    });
    window.addEventListener('mouseup', ()=> dragging=false);
  }
  makeDraggable(fab, fab);
  makeDraggable(panel.querySelector('.on-header'), panel);

  // Tab switch
  const tabs = panel.querySelectorAll('.on-tab');
  const views = panel.querySelectorAll('.on-view');
  function activateTab(id){
    tabs.forEach(x=>x.classList.toggle('active', x.dataset.tab===id));
    views.forEach(v=> v.hidden = v.getAttribute('data-view')!==id);
  }
  tabs.forEach(t=> t.addEventListener('click', ()=> activateTab(t.dataset.tab)));

  // Open/close
  fab.addEventListener('click', ()=> panel.classList.toggle('open'));
  panel.querySelector('#on-min')?.addEventListener('click', ()=> panel.classList.remove('open'));
  panel.querySelector('#on-close')?.addEventListener('click', ()=> panel.remove());

  // Enabled toggle
  const enabledChk = panel.querySelector('#on-enabled');
  const checkAPI = () => {
    const api = API();
    if (!api) { console.error('[ON] window.OverrideNetwork is undefined'); return false; }
    if (typeof api.addRule !== 'function') { console.error('[ON] API methods missing (addRule not found)'); return false; }
    return true;
  };
  setTimeout(() => { if(!checkAPI()) alert('Override Network API not ready. Please reload bookmarklet.'); }, 100);
  enabledChk.checked = API()?.enabled ?? true;
  enabledChk.addEventListener('change', ()=>{
    if(enabledChk.checked) API()?.enable?.(); else API()?.disable?.();
  });
  API()?.on?.('onEnabledChange', (val)=>{ enabledChk.checked = !!val; });

  // Rules list and editor
  const ruleList = panel.querySelector('#rule-list');
  const editor = panel.querySelector('#rule-editor');
  const fEnabled = editor.querySelector('#f-enabled');
  const fFrom = editor.querySelector('#f-from');
  const fTo = editor.querySelector('#f-to');
  let editingIndex = -1;

  function getRules(){ return API()?.getRules?.() || []; }
  function renderRules(){
    ruleList.innerHTML = '';
    const rules = getRules();
    rules.forEach((r, idx) => {
      const card = document.createElement('div');
      card.className = 'on-card';
      const stateChip = `<span class="on-chip ${r.enabled?'ok':'danger'}">${r.enabled?'On':'Off'}</span>`;
      card.innerHTML = `<h4>Rule ${stateChip}</h4>
        <div class="on-small">from: <code>${escapeHtml(r.from)}</code></div>
        <div class="on-small">to: <code>${escapeHtml(r.to)}</code></div>
        <div class="on-row" style="margin-top:8px">
          <button class="on-btn" data-act="toggle">Toggle</button>
          <button class="on-btn" data-act="edit">Edit</button>
          <button class="on-btn danger" data-act="del">Delete</button>
        </div>`;
      card.querySelector('[data-act="toggle"]').addEventListener('click', ()=>{
        const updated = { ...r, enabled: !r.enabled };
        API()?.updateRule?.(idx, updated);
        renderRules();
      });
      card.querySelector('[data-act="del"]').addEventListener('click', ()=>{
        API()?.deleteRule?.(idx);
        renderRules();
      });
      card.querySelector('[data-act="edit"]').addEventListener('click', ()=> openEditor(idx, r));
      ruleList.appendChild(card);
    });
  }

  function openEditor(index, rule){
    editingIndex = Number.isInteger(index) ? index : -1;
    fEnabled.value = String(rule?.enabled ?? true);
    fFrom.value = rule?.from || '';
    fTo.value = rule?.to || '';
    editor.hidden = false;
    activateTab('rules');
  }
  function closeEditor(){ editor.hidden = true; editingIndex = -1; }

  panel.querySelector('#rule-add').addEventListener('click', ()=> openEditor(-1, {enabled:true, from:'', to:''}));
  editor.querySelector('#rule-cancel').addEventListener('click', closeEditor);
  editor.querySelector('#rule-save').addEventListener('click', ()=>{
    const payload = {
      enabled: fEnabled.value==='true',
      from: fFrom.value.trim(),
      to: fTo.value.trim()
    };
    if(!payload.from || !payload.to){ alert('Please input both FROM and TO'); return; }
    const api = API();
    if(!api){ console.error('[ON] API not available'); alert('API not ready. Please try again.'); return; }
    if(editingIndex>=0){
      if(typeof api.updateRule !== 'function'){ console.error('[ON] updateRule missing'); alert('API not ready. Please try again.'); return; }
      console.log('[ON] Calling updateRule', editingIndex, payload);
      api.updateRule(editingIndex, payload);
    } else {
      if(typeof api.addRule !== 'function'){ console.error('[ON] addRule missing'); alert('API not ready. Please try again.'); return; }
      console.log('[ON] Calling addRule', payload);
      api.addRule(payload);
    }
    closeEditor();
    renderRules();
  });

  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;' }[c])); }

  // Overrides view
  const ovList = panel.querySelector('#overrides-list');
  const countEl = panel.querySelector('#ov-count');
  function updateCount(){ countEl.textContent = `${ovList.children.length} items`; }
  function addOverrideRow(evt){
    const { type='fetch', from, to } = evt;
    const item = document.createElement('div');
    item.className = 'on-card';
    const time = new Date().toLocaleTimeString();
    item.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px">
        <span class="on-chip">${type}</span>
        <span class="on-small">${time}</span>
        <div style="flex:1"></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
        <div class="on-small">From</div>
        <div class="on-ov-code">${escapeHtml(from)}</div>
        <div class="on-small">To</div>
        <div class="on-ov-code">${escapeHtml(to)}</div>
      </div>`;
    ovList.appendChild(item);
    updateCount();
  }
  // Load existing overrides
  const existingOverrides = API()?.getOverrides?.();
  if(existingOverrides){ existingOverrides.forEach(addOverrideRow); }
  
  // Subscribe to new overrides with explicit check
  setTimeout(() => {
    const api = API();
    if(!api){ console.warn('[ON] API not ready for event subscription'); return; }
    if(typeof api.on !== 'function'){ console.warn('[ON] API.on not available'); return; }
    console.log('[ON] Subscribing to onOverride events');
    api.on('onOverride', (evt) => {
      console.log('[ON] Overlay received override event:', evt);
      addOverrideRow(evt);
    });
  }, 100);
  
  panel.querySelector('#ov-clear')?.addEventListener('click', ()=>{ ovList.innerHTML=''; updateCount(); API()?.clearOverrides?.(); });

  // Initial render (delay slightly to ensure API is ready)
  setTimeout(() => renderRules(), 50);
})();


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be in strict mode.
(() => {
"use strict";
/*!**********************!*\
  !*** ./src/index.js ***!
  \**********************/
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _core_rules_engine__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./core/rules/engine */ "./src/core/rules/engine.js");
/* harmony import */ var _core_storage_local__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./core/storage/local */ "./src/core/storage/local.js");
/* harmony import */ var _core_patchers_fetch__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./core/patchers/fetch */ "./src/core/patchers/fetch.js");
/* harmony import */ var _core_patchers_xhr__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./core/patchers/xhr */ "./src/core/patchers/xhr.js");
/* harmony import */ var _core_dom_watcher__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./core/dom/watcher */ "./src/core/dom/watcher.js");
/* harmony import */ var _core_state_app__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./core/state/app */ "./src/core/state/app.js");
/* harmony import */ var _ui_overlay__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./ui/overlay */ "./src/ui/overlay.js");
/* harmony import */ var _ui_overlay__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_ui_overlay__WEBPACK_IMPORTED_MODULE_6__);
// Entry: wires rules engine, patchers, dom watcher, and exposes a small API







// Core singletons
const state = new _core_state_app__WEBPACK_IMPORTED_MODULE_5__.AppState();
const engine = new _core_rules_engine__WEBPACK_IMPORTED_MODULE_0__.RulesEngine();
const overridesLog = [];
const settings = (0,_core_storage_local__WEBPACK_IMPORTED_MODULE_1__.loadSettings)();

function setRules(rules){
  const clean = rules || [];
  engine.setRules(clean);
  (0,_core_storage_local__WEBPACK_IMPORTED_MODULE_1__.saveRules)(clean);
}

function onOverride(evt){
  overridesLog.push({ ...evt, id: Date.now() + '-' + Math.random().toString(36).slice(2,7) });
  if(overridesLog.length>500) overridesLog.shift();
  console.log('[ON] Override detected:', evt.type, evt.from, '->', evt.to);
  const listeners = window.__ON__listeners || {};
  if(listeners.onOverride){ try{ listeners.onOverride(evt); }catch(e){ console.error('[ON] onOverride listener error:', e); } }
}

function emitEnabledChange(){
  try{ const ls = window.__ON__listeners || {}; ls.onEnabledChange && ls.onEnabledChange(state.enabled); }catch{}
}

function applyPatches(){
  state.unpatchAll();
  state.registerUnpatch((0,_core_patchers_fetch__WEBPACK_IMPORTED_MODULE_2__.patchFetch)(engine, onOverride));
  state.registerUnpatch((0,_core_patchers_xhr__WEBPACK_IMPORTED_MODULE_3__.patchXHR)(engine, (e)=>onOverride({ ...e, type: e.type||'xhr' })));
  const stopWatcher = (0,_core_dom_watcher__WEBPACK_IMPORTED_MODULE_4__.startDomWatcher)(engine, (e)=>onOverride({ ...e, type: e.type||'assets' }));
  state.registerUnpatch(stopWatcher);
}

function enable(){
  if(state.enabled) return;
  state.enable();
  applyPatches();
  (0,_core_storage_local__WEBPACK_IMPORTED_MODULE_1__.saveSettings)({ ...(settings||{}), enabled: true });
  emitEnabledChange();
}
function disable(){
  if(!state.enabled) return;
  state.disable();
  (0,_core_storage_local__WEBPACK_IMPORTED_MODULE_1__.saveSettings)({ ...(settings||{}), enabled: false });
  emitEnabledChange();
}

// Initialize from storage and patch conditionally based on enabled setting
const stored = (0,_core_storage_local__WEBPACK_IMPORTED_MODULE_1__.loadRules)();
setRules(stored);
if (settings?.enabled !== false) {
  state.enabled = true;
  applyPatches();
} else {
  state.enabled = false;
}

const api = {
  version: '0.1.0',
  get enabled(){ return state.enabled; },
  enable,
  disable,
  toggle(){ state.enabled?disable():enable(); },
  getRules(){ return engine.allRules.slice(); },
  setRules,
  addRule(rule){ const rules = engine.allRules.slice(); rules.push(rule); setRules(rules); },
  updateRule(index, rule){ const rules = engine.allRules.slice(); rules[index] = rule; setRules(rules); },
  deleteRule(index){ const rules = engine.allRules.slice(); rules.splice(index,1); setRules(rules); },
  clearRules(){ setRules([]); },
  getOverrides(){ return overridesLog.slice(); },
  clearOverrides(){ overridesLog.length = 0; const listeners = window.__ON__listeners||{}; if(listeners.onClearOverrides){ try{ listeners.onClearOverrides(); }catch{} } },
  on(event, handler){ window.__ON__listeners = window.__ON__listeners || {}; window.__ON__listeners[event]=handler; return ()=>{ if(window.__ON__listeners && window.__ON__listeners[event]===handler){ delete window.__ON__listeners[event]; } }; }
};

// Export for UMD global (webpack will assign to window.OverrideNetwork)
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (api);

// Load overlay last so it can read the global


})();

__webpack_exports__ = __webpack_exports__["default"];
/******/ 	return __webpack_exports__;
/******/ })()
;
});
//# sourceMappingURL=overide_network.js.map