(function(){
  const root = document.createElement('div');
  root.id = 'on-overlay-root';
  document.body.appendChild(root);

  const fab = document.createElement('button');
  fab.className = 'on-fab drag';
  fab.title = 'Override Network';
  fab.innerHTML = 'ON';
  root.appendChild(fab);

  const panel = document.createElement('div');
  panel.className = 'on-panel';
  panel.innerHTML = `
    <div class="on-header drag">
      <div class="on-title">Override Network</div>
      <div class="on-chip">v0.1 demo</div>
      <div class="on-spacer"></div>
  <label class="on-toggle"><input type="checkbox" id="on-enabled" checked /> Enable</label>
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
              <label class="on-small">From</label>
              <input class="on-input" id="f-from" placeholder="VD: https://api.example.com/v1/** hoặc bpe-assisted-miniapp/sit5" />
            </div>
            <div class="on-field">
              <label class="on-small">To</label>
              <input class="on-input" id="f-to" placeholder="VD: https://localhost:3000/v1/$1 hoặc bpe-assisted-miniapp/sit5-v2" />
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
  document.body.appendChild(panel);

  // Demo interactions
  const tabs = panel.querySelectorAll('.on-tab');
  const views = panel.querySelectorAll('.on-view');
  function activateTab(id){
    tabs.forEach(x=>x.classList.toggle('active', x.dataset.tab===id));
    views.forEach(v => v.hidden = v.getAttribute('data-view') !== id);
  }
  tabs.forEach(t => t.addEventListener('click', () => activateTab(t.dataset.tab)));
  // Header enable toggle (no chip)
  const enabledChk = panel.querySelector('#on-enabled');


  const openBtn = document.getElementById('open-overlay');
  openBtn?.addEventListener('click', () => panel.classList.add('open'));
  fab.addEventListener('click', () => panel.classList.toggle('open'));
  panel.querySelector('#on-min')?.addEventListener('click', () => panel.classList.remove('open'));
  panel.querySelector('#on-close')?.addEventListener('click', () => panel.remove());

  // Drag
  function makeDraggable(handle, moveTarget){
    let sx, sy, ox=0, oy=0, dragging=false;
    handle.addEventListener('mousedown', e => { dragging=true; sx=e.clientX; sy=e.clientY; e.preventDefault(); });
    window.addEventListener('mousemove', e => {
      if(!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      moveTarget.style.right = `${Math.max(10, parseInt(moveTarget.style.right||'20') - dx)}px`;
      moveTarget.style.bottom = `${Math.max(10, parseInt(moveTarget.style.bottom||'76') - dy)}px`;
      sx = e.clientX; sy = e.clientY;
    });
    window.addEventListener('mouseup', ()=> dragging=false);
  }
  makeDraggable(fab, fab);
  makeDraggable(panel.querySelector('.on-header'), panel);

  // Populate fake rules
  const ruleList = panel.querySelector('#rule-list');
  const demoRules = [
    {id:'r1', enabled:true, from:'https://api.example.com/v1/**', to:'https://localhost:3000/v1/$1'},
    {id:'r2', enabled:true, from:'bpe-assisted-miniapp/sit5', to:'bpe-assisted-miniapp/sit5-v2'},
    {id:'r3', enabled:false, from:'^https://cdn\\.x.com/(.*)$', to:'https://cdn.dev/$1'},
  ];

  function renderRules(){
    ruleList.innerHTML = '';
    demoRules.forEach(r => {
      const card = document.createElement('div');
      card.className = 'on-card';
      const stateChip = `<span class=\"on-chip ${r.enabled?'ok':'danger'}\">${r.enabled?'On':'Off'}</span>`;
      card.innerHTML = `<h4>Rule ${stateChip}</h4>
        <div class=\"on-small\">from: <code>${r.from}</code></div>
        <div class=\"on-small\">to: <code>${r.to}</code></div>
        <div class=\"on-row\" style=\"margin-top:8px\">
          <button class=\"on-btn\" data-act=\"toggle\">Toggle</button>
          <button class=\"on-btn danger\" data-act=\"del\">Delete</button>
        </div>`;
      card.querySelector('[data-act="toggle"]').addEventListener('click', () => { r.enabled = !r.enabled; renderRules(); });
      card.querySelector('[data-act="del"]').addEventListener('click', () => {
        const i = demoRules.findIndex(x=>x.id===r.id); if(i>=0){ demoRules.splice(i,1); renderRules(); }
      });
      ruleList.appendChild(card);
    });
  }
  renderRules();

  // Editor handlers
  const editor = panel.querySelector('#rule-editor');
  const fEnabled = editor.querySelector('#f-enabled');
  const fFrom = editor.querySelector('#f-from');
  const fTo = editor.querySelector('#f-to');
  let editingId = null;

  function openEditor(rule){
    editingId = rule?.id || null;
    fEnabled.value = String(rule?.enabled ?? true);
    fFrom.value = rule?.from || '';
    fTo.value = rule?.to || '';
    editor.hidden = false;
  }
  function closeEditor(){ editor.hidden = true; editingId = null; }

  panel.querySelector('#rule-add').addEventListener('click', () => { activateTab('rules'); openEditor(null); });
  editor.querySelector('#rule-cancel').addEventListener('click', closeEditor);
  editor.querySelector('#rule-save').addEventListener('click', () => {
    const payload = {
      id: editingId || ('r' + Date.now()),
      enabled: fEnabled.value === 'true',
      from: fFrom.value.trim(),
      to: fTo.value.trim(),
    };
    if(!payload.from || !payload.to){
      alert('Vui lòng nhập đầy đủ FROM và TO');
      return;
    }
    const idx = demoRules.findIndex(x=>x.id===payload.id);
    if(idx>=0) demoRules[idx] = payload; else demoRules.unshift(payload);
    renderRules();
    closeEditor();
  });

  // Overrides list demo rows
  const ovList = panel.querySelector('#overrides-list');
  const countEl = panel.querySelector('#ov-count');
  function addOverrideRow(type, from, to, rule){
    const item = document.createElement('div');
    item.className = 'on-card';
    const time = new Date().toLocaleTimeString();
    item.innerHTML = `
      <div class="on-ov-head" style="display:flex;align-items:center;gap:8px">
  <span class="on-chip ${type==='fetch'?'ok':''}">${type}</span>
        <span class="on-small">${time}</span>
        <div class="on-spacer"></div>
      </div>
      <div class="on-ov-body" style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
        <div class="on-small">From</div>
        <div class="on-ov-code">${escapeHtml(from)}</div>
        <div class="on-small">To</div>
  <div class="on-ov-code">${escapeHtml(to)}</div>
      </div>
    `;
    ovList.prepend(item);
    countEl.textContent = `${ovList.children.length} items`;
  }
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
  }
  // Seed a few rows
  addOverrideRow('fetch', 'https://api.example.com/v1/users', 'https://localhost:3000/v1/users');
  addOverrideRow('assets', 'https://cdn.x.com/app.js', 'https://cdn.dev/app.js');
  panel.querySelector('#ov-clear')?.addEventListener('click', () => { ovList.innerHTML=''; countEl.textContent='0 items'; });
})();
