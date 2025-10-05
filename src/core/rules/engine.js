// Rule: { id, enabled, from, to }
// Simple substring matching and replacement
export class RulesEngine {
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
