// The script of the story (script/*.js) as steps the game can run. One line is one step:
//   name: text      somebody speaks            name~: text   a voice in the head, or over a picture
//   name>: text     a message arrives          kai>name: text  one is sent
//   @cmd ...        a command; @cut .. @end, @walk .. @there, @tour .. @tourend, @if .. @fi hold steps
//   %shot ...       the next picture           !name k=v     where somebody is and what they do
//   ? words ..      a choice, up to ?end
import part1 from './script/part1.js';
import part2 from './script/part2.js';
import part3 from './script/part3.js';
import part4 from './script/part4.js';
import moments from './script/moments.js';
import dealers from './script/dealers.js';
import friends from './script/friends.js';
import races from './script/races.js';
import jobs from './script/jobs.js';

// the order they are played in, and the day of the year each one falls on
export const ORDER = [
  ['c01', 10, 18], ['c02', 10, 25], ['c03', 10, 28], ['c04', 10, 31], ['c05', 11, 1], ['c06', 11, 14], ['c07', 11, 17], ['c08', 11, 22],
  ['c10', 11, 26], ['c11', 11, 27], ['c12', 11, 28], ['c13', 12, 15], ['c14', 12, 16], ['c15', 12, 19], ['c16', 12, 19],
  ['c18', 1, 8], ['c19', 1, 29], ['c20', 2, 4], ['c21', 2, 14], ['c22', 2, 14], ['c23', 3, 23], ['c24', 3, 23], ['c25', 3, 29],
  ['c27', 3, 29], ['c28', 6, 13], ['c29', 6, 20], ['c30', 6, 28], ['c31', 6, 29], ['c32', 7, 4], ['c34', 7, 7],
];
export const ACTS = [['c01', 'Friday'], ['c10', 'Every Day'], ['c18', 'Tomorrow'], ['c27', 'The First Train']];
const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
export const dayOf = (id) => { const e = ORDER.find((o) => o[0] === id); return e ? CUM[e[1] - 1] + e[2] - 1 : null; };
// the same day on the game's calendar, which counts from the first of April; the story begins in October
export const calOf = (id) => { const e = ORDER.find((o) => o[0] === id); return e ? dayOf(id) - 90 + (e[1] < 10 ? 365 : 0) : null; };

// a short, stable name for a spoken line: what the voice files are called by
export function lineKey(who, text) {
  let a = 0x811c9dc5, b = 0x1234567; const s = who + '|' + text;
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = Math.imul(b + s.charCodeAt(i), 0x5bd1e995) ^ (b >>> 13); }
  return (a >>> 0).toString(36) + ((b >>> 0) % 1296).toString(36).padStart(2, '0');
}
// what is read on the screen: without the directions for the voice
export const plain = (t) => t.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();

const attrs = (L) => { const o = {}, rest = []; for (const w of L) { const m = /^([a-z]\w*)=(\S+)$/.exec(w); if (m) o[m[1]] = /^-?[\d.]+$/.test(m[2]) ? +m[2] : m[2]; else rest.push(w); } return [rest, o]; };
const OPEN = { cut: 'end', walk: 'there', run: 'there', race: 'there', drive: 'there', paint: 'there', shop: 'there', carry: 'there' };

function parse(src, out) {
  let M = null, stack = [], cur = null, n = 0;
  const push = (s) => { s.line = n; cur.push(s); return s; }, open = (s, L) => { stack.push([cur, s]); cur = L; }, close = () => { const e = stack.pop(); if (!e) throw new Error('unbalanced at line ' + n + ' in ' + (M && M.id)); cur = e[0]; return e[1]; };
  const lines = src.split('\n');
  // does a way to somewhere have talk on it (up to @there)?
  const block = (i) => { for (; i < lines.length; i++) { const l = lines[i].trim(); if (l === '@there') return true; if (/^(==|@(cut|use|go|walk|run|drive|race|paint|shop|carry|tour|around|done|end|at|spot)\b)/.test(l)) return false; } return false; };
  for (const raw of lines) {
    n++; const l = raw.trim(); if (!l || l.startsWith('//')) continue;
    let m;
    if ((m = /^== (\w+) \| ([^|]+?)(?: \| (.+))?$/.exec(l))) {
      if (stack.length) throw new Error('open block before ' + m[1]);
      M = { id: m[1], title: m[2].trim(), steps: [] }; cur = M.steps; out.push(M);
      if (m[3]) for (const w of m[3].split(/\s+/)) { const [k, v] = w.split(':'); M[k] = /^\d+$/.test(v) ? +v : v; }
      continue;
    }
    if (l === '?end') { const c = close(); if (c.t !== 'choice') throw new Error('?end without ? at ' + n); continue; }
    if (l.startsWith('? ')) {
      const top = stack[stack.length - 1]; let C;
      if (top && top[1].t === 'choice') { C = top[1]; const o = { text: l.slice(2), steps: [] }; C.opts.push(o); cur = o.steps; } else { C = push({ t: 'choice', opts: [] }); const o = { text: l.slice(2), steps: [] }; C.opts.push(o); open(C, o.steps); }
      continue;
    }
    if (l[0] === '%') { const [w, o] = attrs(l.slice(1).split(/\s+/)); push({ t: 'shot', k: w[0], who: w.slice(1), ...o }); continue; }
    if (l[0] === '!') { const [w, o] = attrs(l.slice(1).split(/\s+/)); push({ t: 'act', who: w[0], enter: w.includes('enter'), exit: w.includes('exit'), ...o }); continue; }
    if (l[0] === '@') {
      const sp = l.indexOf(' '), k = sp < 0 ? l.slice(1) : l.slice(1, sp), a = sp < 0 ? '' : l.slice(sp + 1), bar = a.indexOf('|'), A = (bar < 0 ? a : a.slice(0, bar)).trim(), text = bar < 0 ? '' : a.slice(bar + 1).trim(), W = A ? A.split(/\s+/) : [];
      if (k === 'end' || k === 'there' || k === 'tourend' || k === 'aroundend' || k === 'fi') { if (k === 'fi' || k === 'tourend' || k === 'aroundend') { const e = close(); if (k === 'fi' ? e.t !== 'if' : k === 'aroundend' ? e.t !== 'around' : e.t !== 'tour') throw new Error('@' + k + ' does not fit at ' + n); } else { const e = close(); if (OPEN[e.t] !== k) throw new Error('@' + k + ' closes ' + e.t + ' at ' + n); } continue; }
      if (k === 'else') { const e = stack[stack.length - 1]; cur = e[1].no; continue; }
      if (k === 'at') { const e = stack[stack.length - 1]; const p = { place: A, steps: [] }; e[1].at.push(p); cur = p.steps; continue; }
      if (k === 'cut') { const [w, o] = attrs(W); const s = push({ t: 'cut', place: w[0], who: w[1] ? w[1].split(',') : [], form: o.form || 'solo', steps: [] }); delete o.form; if (Object.keys(o).length) s.o = o; open(s, s.steps); continue; }
      // look round a place: things to do there, n of them, in any order; a `final` one ends it
      if (k === 'around') { const [w, o] = attrs(W), s = push({ t: 'around', place: w[0], n: w[1] ? +w[1] : 0, who: o.who ? String(o.who).split(',') : [], form: o.form || 'solo', text, at: [], pre: [] }); delete o.who; delete o.form; if (Object.keys(o).length) s.o = o; open(s, s.pre); continue; }
      if (k === 'spot') { const e = stack[stack.length - 1], [w, o] = attrs(W); if (!e || e[1].t !== 'around') throw new Error('@spot outside @around at ' + n); const p = { where: w[0], final: w.includes('final'), again: w.includes('again'), r: o.r || 0, label: text, steps: [] }; e[1].at.push(p); cur = p.steps; continue; }
      if (k === 'if') { const s = push({ t: 'if', flag: A, yes: [], no: [] }); open(s, s.yes); continue; }
      if (k === 'tour') { const s = push({ t: 'tour', places: W[0].split(','), text, at: [] }), o = attrs(W)[1]; if (o.min !== undefined) { s.min = o.min; s.next = o.next; } open(s, []); continue; }
      if (OPEN[k]) { const [w, o] = attrs(W), s = push({ t: k, place: w[0], n: w[1] ? +w[1] : 0, text, steps: [] }); if (o.to) s.to = o.to; if (o.item) s.item = o.item; if (block(n)) open(s, s.steps); continue; }
      if (k === 'done') { M = null; cur = null; continue; }
      if (k === 'time') { const [w, o] = attrs(W); push({ t: 'time', h: +w[0], sky: w[2] || 'clear', day: o.d }); continue; }
      if (k === 'card' || k === 'announce') { push({ t: k, text: a }); continue; }
      push({ t: k, a: W, text }); continue;
    }
    if ((m = /^([a-z0-9]+)>([a-z0-9]*): (.*)$/.exec(l))) {
      let t = m[3], at = null; t = t.replace(/\s*\{(loc|img) (\w+)\}/g, (_, k, v) => { at = [k, v]; return ''; }).trim();
      push({ t: 'msg', from: m[1], to: m[2] || 'kai', text: t, at }); continue;
    }
    if ((m = /^([a-z0-9]+)(~?): (.*)$/.exec(l))) { const text = m[3]; push({ t: 'say', who: m[1], vo: !!m[2], phone: m[1] === 'disp' || /\[(on the )?phone|\[voice message/.test(text), raw: text, text: plain(text), key: lineKey(m[1], text) }); continue; }
    throw new Error('not understood, line ' + n + ' in ' + (M && M.id) + ': ' + l);
  }
  if (stack.length) throw new Error('a block is still open at the end');
}
const all = []; for (const s of [part1, part2, part3, part4]) parse(s, all);
export const MISSIONS = Object.fromEntries(all.map((m) => [m.id, m]));
const mo = []; parse(moments, mo);
{ const seen = new Map(); for (const M of [...all, ...mo]) for (const s of walk(M.steps)) if (s.t === 'say') { const k = seen.get(s.key) || 0; seen.set(s.key, k + 1); if (k) s.key += String.fromCharCode(97 + k); } }
export const MOMENTS = mo;
// what is said and written outside of the chapters
const de = []; parse(dealers, de); export const DEAL = Object.fromEntries(de.map((m) => [m.id, m]));
const fr = []; parse(friends, fr); export const FRIENDS = Object.fromEntries(fr.map((m) => [m.id, m]));
const rc = []; parse(races, rc); export const RACE = Object.fromEntries(rc.map((m) => [m.id, m]));
const jo = []; parse(jobs, jo); export const JOB = Object.fromEntries(jo.map((m) => [m.id, m]));

// every step, the nested ones too
export function* walk(L) {
  for (const s of L) { yield s; for (const k of ['steps', 'yes', 'no', 'pre']) if (s[k]) yield* walk(s[k]); if (s.opts) for (const o of s.opts) yield* walk(o.steps); if (s.at && (s.t === 'tour' || s.t === 'around')) for (const p of s.at) yield* walk(p.steps); }
}
