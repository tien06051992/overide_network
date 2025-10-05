// Simple glob to regex: * -> [^/]*, ** -> .* (greedy), escape others
export function globToRegex(glob) {
  const esc = s => s.replace(/[.+?^${}()|[\]\\]/g, r => `\\${r}`);
  const parts = glob.split('**').map(p => esc(p).replace(/\*/g, '[^/]*'));
  return new RegExp('^' + parts.join('.*') + '$');
}

export function buildMatcher(pattern, patternType = 'auto') {
  if (patternType === 'regex') {
    return { type: 'regex', re: new RegExp(pattern) };
  }
  if (patternType === 'glob' || (patternType === 'auto' && /[\*]/.test(pattern))) {
    return { type: 'glob', re: globToRegex(pattern) };
  }
  // literal
  return { type: 'literal', re: new RegExp('^' + pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') };
}

export function applyReplace(template, groups) {
  return template.replace(/\$(\d+)/g, (_, i) => groups[i] ?? '');
}
