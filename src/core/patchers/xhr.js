export function patchXHR(engine, onOverride){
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
