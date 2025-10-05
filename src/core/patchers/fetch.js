export function patchFetch(engine, onOverride){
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
