export class AppState{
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
