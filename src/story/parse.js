// The script of the story (script/*.js) as steps the game can run. One line is one step:
//   name: text      somebody speaks            name~: text   a voice in the head, or over a picture
//   name>: text     a message arrives          kai>name: text  one is sent
//   @cmd ...        a command; @cut .. @end, @walk .. @there, @tour .. @tourend, @if .. @fi hold steps
//   %shot ...       the next picture           !name k=v     where somebody is and what they do
//   ? words ..      a choice, up to ?end
import act1 from './script/act1.js';
import act2 from './script/act2.js';
import act3 from './script/act3.js';
import act4 from './script/act4.js';
import between from './script/between.js';
import moments from './script/moments.js';

// the order they are played in, and the day of the year each one falls on
export const ORDER = [
  ['m01', 10, 18], ['m02', 10, 18], ['m03', 10, 20], ['m04', 10, 24], ['m04b', 10, 27], ['m05', 11, 1], ['m06', 11, 4],
  ['m07', 11, 25], ['m07b', 11, 29], ['m08', 12, 4], ['m09', 12, 9], ['m10', 12, 14], ['m11', 12, 20], ['m09b', 12, 30], ['m11b', 12, 31], ['m12', 1, 7], ['m13', 1, 12], ['m14', 1, 13],
  ['m15', 1, 22], ['m16', 2, 2], ['m17', 2, 10], ['m18', 2, 20], ['m19', 2, 20], ['m20', 3, 4], ['m21', 3, 20],
  ['m22', 3, 24], ['m23', 3, 25], ['m24', 3, 27], ['m25', 3, 30], ['m26', 3, 31],
];
export const ACTS = [['m01', 'The Aquarium'], ['m07', 'Borrowed Light'], ['m15', 'Channel Markers'], ['m22', 'First Train']];
const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
export const dayOf = (id) => { const e = ORDER.find((o) => o[0] === id); return e ? CUM[e[1] - 1] + e[2] - 1 : null; };

// a short, stable name for a spoken line: what the voice files are called by
export function lineKey(who, text) {
  let a = 0x811c9dc5, b = 0x1234567; const s = who + '|' + text;
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = Math.imul(b + s.charCodeAt(i), 0x5bd1e995) ^ (b >>> 13); }
  return (a >>> 0).toString(36) + ((b >>> 0) % 1296).toString(36).padStart(2, '0');
}
// what is read on the screen: without the directions for the voice
export const plain = (t) => t.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();

const attrs = (L) => { const o = {}, rest = []; for (const w of L) { const m = /^([a-z]+)=(\S+)$/.exec(w); if (m) o[m[1]] = /^-?[\d.]+$/.test(m[2]) ? +m[2] : m[2]; else rest.push(w); } return [rest, o]; };
const OPEN = { cut: 'end', walk: 'there', run: 'there', race: 'there', drive: 'there', paint: 'there', shop: 'there' };

function parse(src, out) {
  let M = null, stack = [], cur = null, n = 0;
  const push = (s) => { s.line = n; cur.push(s); return s; }, open = (s, L) => { stack.push([cur, s]); cur = L; }, close = () => { const e = stack.pop(); if (!e) throw new Error('unbalanced at line ' + n + ' in ' + (M && M.id)); cur = e[0]; return e[1]; };
  const lines = src.split('\n');
  // does a way to somewhere have talk on it (up to @there)?
  const block = (i) => { for (; i < lines.length; i++) { const l = lines[i].trim(); if (l === '@there') return true; if (/^(==|@(cut|use|go|walk|run|drive|race|paint|shop|tour|done|end|at)\b)/.test(l)) return false; } return false; };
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
      if (k === 'end' || k === 'there' || k === 'tourend' || k === 'fi') { if (k === 'fi' || k === 'tourend') { const e = close(); if (k === 'fi' ? e.t !== 'if' : e.t !== 'tour') throw new Error('@' + k + ' does not fit at ' + n); } else { const e = close(); if (OPEN[e.t] !== k) throw new Error('@' + k + ' closes ' + e.t + ' at ' + n); } continue; }
      if (k === 'else') { const e = stack[stack.length - 1]; cur = e[1].no; continue; }
      if (k === 'at') { const e = stack[stack.length - 1]; const p = { place: A, steps: [] }; e[1].at.push(p); cur = p.steps; continue; }
      if (k === 'cut') { const [w, o] = attrs(W); const s = push({ t: 'cut', place: w[0], who: w[1] ? w[1].split(',') : [], form: o.form || 'solo', steps: [] }); open(s, s.steps); continue; }
      if (k === 'if') { const s = push({ t: 'if', flag: A, yes: [], no: [] }); open(s, s.yes); continue; }
      if (k === 'tour') { const s = push({ t: 'tour', places: A.split(','), text, at: [] }); open(s, []); continue; }
      if (OPEN[k]) { const s = push({ t: k, place: W[0], n: W[1] ? +W[1] : 0, text, steps: [] }); if (block(n)) open(s, s.steps); continue; }
      if (k === 'done') { M = null; cur = null; continue; }
      if (k === 'time') { push({ t: 'time', h: +W[0], sky: W[2] || 'clear' }); continue; }
      if (k === 'card' || k === 'announce') { push({ t: k, text: a }); continue; }
      push({ t: k, a: W, text }); continue;
    }
    if ((m = /^([a-z0-9]+)>([a-z0-9]*): (.*)$/.exec(l))) {
      let t = m[3], at = null; t = t.replace(/\s*\{(loc|img) (\w+)\}/g, (_, k, v) => { at = [k, v]; return ''; }).trim();
      push({ t: 'msg', from: m[1], to: m[2] || 'kai', text: t, at }); continue;
    }
    if ((m = /^([a-z0-9]+)(~?): (.*)$/.exec(l))) { const text = m[3]; push({ t: 'say', who: m[1], vo: !!m[2], phone: /\[phone\]/.test(text), raw: text, text: plain(text), key: lineKey(m[1], text) }); continue; }
    throw new Error('not understood, line ' + n + ' in ' + (M && M.id) + ': ' + l);
  }
  if (stack.length) throw new Error('a block is still open at the end');
}
const all = []; for (const s of [act1, act2, act3, act4, between]) parse(s, all);
export const MISSIONS = Object.fromEntries(all.map((m) => [m.id, m]));
const mo = []; parse(moments, mo);
{ const seen = new Map(); for (const M of [...all, ...mo]) for (const s of walk(M.steps)) if (s.t === 'say') { const k = seen.get(s.key) || 0; seen.set(s.key, k + 1); if (k) s.key += String.fromCharCode(97 + k); } }
export const MOMENTS = mo;

// every step, the nested ones too
export function* walk(L) {
  for (const s of L) { yield s; for (const k of ['steps', 'yes', 'no']) if (s[k]) yield* walk(s[k]); if (s.opts) for (const o of s.opts) yield* walk(o.steps); if (s.at && s.t === 'tour') for (const p of s.at) yield* walk(p.steps); }
}
