// Character alignment of the expected words (joined) with what was heard; each word scores the edits
// that fall inside it, relative to its length (0 = heard exactly, 1 = nothing alike or missing).
export function align(words: string[], heard: string) {
  const e = [...words.join('')], h = [...heard], owner = words.flatMap((w, k) => [...w].map(() => k));
  const d: number[][] = Array.from({length: e.length + 1}, (_, p) => Array.from({length: h.length + 1}, (_, q) => p === 0 ? q : q === 0 ? p : 0));
  for (let p = 1; p <= e.length; p++) for (let q = 1; q <= h.length; q++) d[p]![q] = Math.min(d[p - 1]![q]! + 1, d[p]![q - 1]! + 1, d[p - 1]![q - 1]! + (e[p - 1] === h[q - 1] ? 0 : 1));
  const cost = words.map(() => 0), got = words.map(() => '');
  for (let p = e.length, q = h.length; p > 0 || q > 0;) {
    const k = owner[Math.max(p - 1, 0)] ?? 0;
    if (p > 0 && q > 0 && d[p]![q] === d[p - 1]![q - 1]! + (e[p - 1] === h[q - 1] ? 0 : 1)) {if (e[p - 1] !== h[q - 1]) cost[k]!++; got[k] = h[q - 1]! + got[k]; p--; q--;}
    else if (p > 0 && d[p]![q] === d[p - 1]![q]! + 1) {cost[k]!++; p--;}
    else {cost[k]!++; got[k] = h[q - 1]! + got[k]; q--;}
  }
  return words.map((w, k) => ({heard: got[k]!, score: +Math.min(1, cost[k]! / [...w].length).toFixed(2)}));
}
