const KEY_RULES = 'ON_OVERRIDE_RULES_V1';
const KEY_SETTINGS = 'ON_SETTINGS_V1';

export function loadRules(){
  try { return JSON.parse(localStorage.getItem(KEY_RULES) || '[]'); } catch { return []; }
}
export function saveRules(rules){
  try { localStorage.setItem(KEY_RULES, JSON.stringify(rules||[])); } catch {}
}
export function loadSettings(){
  try { return JSON.parse(localStorage.getItem(KEY_SETTINGS) || '{}'); } catch { return {}; }
}
export function saveSettings(s){
  try { localStorage.setItem(KEY_SETTINGS, JSON.stringify(s||{})); } catch {}
}
