export function startDomWatcher(engine, onOverride){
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
