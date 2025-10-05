// Entry: wires rules engine, patchers, dom watcher, and exposes a small API
import { RulesEngine } from './core/rules/engine';
import { loadRules, saveRules, loadSettings, saveSettings } from './core/storage/local';
import { patchFetch } from './core/patchers/fetch';
import { patchXHR } from './core/patchers/xhr';
import { startDomWatcher } from './core/dom/watcher';
import { AppState } from './core/state/app';

// Core singletons
const state = new AppState();
const engine = new RulesEngine();
const overridesLog = [];
const settings = loadSettings();

function setRules(rules){
  const clean = rules || [];
  engine.setRules(clean);
  saveRules(clean);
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
  state.registerUnpatch(patchFetch(engine, onOverride));
  state.registerUnpatch(patchXHR(engine, (e)=>onOverride({ ...e, type: e.type||'xhr' })));
  const stopWatcher = startDomWatcher(engine, (e)=>onOverride({ ...e, type: e.type||'assets' }));
  state.registerUnpatch(stopWatcher);
}

function enable(){
  if(state.enabled) return;
  state.enable();
  applyPatches();
  saveSettings({ ...(settings||{}), enabled: true });
  emitEnabledChange();
}
function disable(){
  if(!state.enabled) return;
  state.disable();
  saveSettings({ ...(settings||{}), enabled: false });
  emitEnabledChange();
}

// Initialize from storage and patch conditionally based on enabled setting
const stored = loadRules();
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
export default api;

// Load overlay last so it can read the global
import './ui/overlay';
