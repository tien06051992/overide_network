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
