// Converts design-canvas screens (design/screens/*.dc.html) into React views.
//   node tools/dc2tsx.mjs            -> converts every screen listed in SCREENS
// Each screen becomes src/screens/gen/<Name>.tsx (view + logic hook) and <Name>.css (scoped).
// The .dc.html files stay the design source of truth; re-run this after a design change.
import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';
import { fileURLToPath } from 'node:url';
import BINDS from './dc-binds.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(ROOT, '../design/screens');
const OUT = path.resolve(ROOT, 'src/screens/gen');

const SCREENS = process.argv.slice(2).length ? process.argv.slice(2) : [
  'SplashDesk', 'PhoneSplashDesk', 'OnboardingBg', 'PhoneOnboardingBg', 'Home', 'PhoneHome', 'NumberVillage', 'PhoneNumberVillage',
  'HangulVillage', 'PhoneHangulVillage', 'EnglishVillage', 'PhoneEnglishVillage', 'HanjaVillage', 'PhoneHanjaVillage',
  'Subject', 'PhoneSubject', 'SubjectThink', 'PhoneSubjectThink', 'ProblemOp', 'PhoneProblemOp',
  'ProblemThink', 'PhoneProblemThink', 'BakeClear', 'PhoneBakeClear', 'BreadShelf', 'PhoneBreadShelf',
];

const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  autofocus: 'autoFocus', contenteditable: 'contentEditable', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace',
  'xmlns:xlink': 'xmlnsXlink', crossorigin: 'crossOrigin', autocomplete: 'autoComplete', spellcheck: 'spellCheck',
  inputmode: 'inputMode', enterkeyhint: 'enterKeyHint' };
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const reactAttr = (n) => ATTR[n] || (/^(data|aria)-/.test(n) ? n : camel(n));
const VOID = new Set(['br', 'input', 'img', 'meta', 'link', 'hr', 'source', 'col', 'area', 'wbr']);

function splitDecls(s) {
  const out = []; let cur = '', depth = 0, q = null;
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth++; if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

// ---- CSS scoping: prefix selectors with .dc-Name, rename keyframes to Name__k
function scopeCss(css, scope, kfMap) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0; const n = css.length; let out = '';
  const readBlock = () => { // returns content inside braces starting at css[i]=='{'
    let depth = 0, start = i;
    for (; i < n; i++) { if (css[i] === '{') depth++; else if (css[i] === '}') { depth--; if (depth === 0) { i++; return css.slice(start + 1, i - 1); } } }
    return css.slice(start + 1);
  };
  while (i < n) {
    const b = css.indexOf('{', i); if (b < 0) break;
    const sel = css.slice(i, b).trim(); i = b;
    const body = readBlock();
    if (/^@keyframes/.test(sel)) { const k = sel.split(/\s+/)[1]; out += `@keyframes ${kfMap[k] || k}{${body}}\n`; }
    else if (/^@(media|supports)/.test(sel)) out += `${sel}{${scopeCss(body, scope, kfMap)}}\n`;
    else if (/^@/.test(sel)) out += `${sel}{${body}}\n`;
    else {
      const s2 = sel.split(',').map((p) => {
        p = p.trim();
        if (/^(html|body|:root)\b/.test(p)) return `.${scope}` + p.replace(/^(html|body|:root)/, '');
        return `.${scope} ${p}`;
      }).join(',');
      out += `${s2}{${renameAnim(body, kfMap)}}\n`;
    }
  }
  return out;
}
function renameAnim(body, kfMap) {
  return body.replace(/(animation(?:-name)?\s*:)([^;}]*)/g, (m, p, val) => p + val.replace(/[A-Za-z_][\w-]*/g, (w) => kfMap[w] || w));
}

function convert(name) {
  const file = path.join(SRC, name + '.dc.html');
  let raw = fs.readFileSync(file, 'utf8');
  for (const [a, b] of BINDS[name] || []) {
    if (a instanceof RegExp) { if (!a.test(raw)) throw new Error('bind not found: ' + a); a.lastIndex = 0; raw = raw.replace(a, b); continue; }
    if (!raw.includes(a)) throw new Error('bind not found: ' + a); raw = raw.split(a).join(b);
  }
  const doc = parseDocument(raw, { lowerCaseTags: false, lowerCaseAttributeNames: false, recognizeSelfClosing: true, decodeEntities: true });
  const find = (node, pred) => { if (pred(node)) return node; for (const c of node.children || []) { const r = find(c, pred); if (r) return r; } return null; };
  const xdc = find(doc, (x) => x.name === 'x-dc');
  const script = find(doc, (x) => x.name === 'script' && x.attribs && 'data-dc-script' in x.attribs);
  let css = '';
  const collectStyles = (node) => { for (const c of node.children || []) { if (c.name === 'style') css += c.children.map((t) => t.data).join('') + '\n'; else collectStyles(c); } };
  collectStyles(xdc);
  const kfMap = {};
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) kfMap[m[1]] = `${name}__${m[1]}`;
  const scope = 'dc-' + name;
  const scoped = scopeCss(css, scope, kfMap);

  const imports = new Set();
  const loopVars = [];
  const expr = (e) => {
    e = e.trim();
    if (/^(true|false|null|\d+(\.\d+)?)$/.test(e)) return e;
    const head = e.split('.')[0];
    return loopVars.includes(head) ? e : 'v.' + e;
  };
  const tmpl = (s) => { // "a {{b}} c" -> JS expression
    const parts = s.split(/(\{\{[^}]*\}\})/).filter((p) => p !== '');
    if (parts.length === 1 && /^\{\{/.test(parts[0])) return expr(parts[0].slice(2, -2));
    return '`' + parts.map((p) => (/^\{\{/.test(p) ? '${' + expr(p.slice(2, -2)) + '}' : p.replace(/[`\\$]/g, '\\$&'))).join('') + '`';
  };
  const styleObj = (s) => {
    const o = {};
    for (const d of splitDecls(s)) {
      const k = d.indexOf(':'); if (k < 0) continue;
      let prop = d.slice(0, k).trim(), val = d.slice(k + 1).trim();
      if (/^animation(-name)?$/.test(prop)) val = val.replace(/[A-Za-z_][\w-]*/g, (w) => kfMap[w] || w);
      const key = prop.startsWith('--') ? prop : camel(prop.replace(/^-(webkit|moz|ms)-/, (m, v) => v[0].toUpperCase() + v.slice(1) + '-')).replace(/^ms/, 'ms');
      o[key] = val;
    }
    return JSON.stringify(o);
  };

  const ind = (d) => '  '.repeat(d);
  const emit = (node, d) => {
    if (node.type === 'text') {
      const t = node.data; if (!t) return '';
      if (/\{\{/.test(t)) return ind(d) + '{' + tmpl(t) + '}\n';
      if (!t.trim()) return /\n/.test(t) ? '' : ind(d) + '{' + JSON.stringify(t) + '}\n';
      return ind(d) + '{' + JSON.stringify(t) + '}\n';
    }
    if (node.type === 'comment' || node.type === 'directive') return '';
    if (node.type !== 'tag' && node.type !== 'script' && node.type !== 'style') return '';
    const tag = node.name;
    if (tag === 'style' || tag === 'helmet' || tag === 'script') return '';
    const kids = (dd) => (node.children || []).map((c) => emit(c, dd)).join('');
    if (tag === 'sc-if') {
      return `${ind(d)}{${expr(node.attribs.value.replace(/^\{\{|\}\}$/g, ''))} ? (<>\n${kids(d + 1)}${ind(d)}</>) : null}\n`;
    }
    if (tag === 'sc-for') {
      const as = node.attribs.as || 'it';
      const list = expr(node.attribs.list.replace(/^\{\{|\}\}$/g, ''));
      loopVars.push(as);
      const body = kids(d + 2);
      loopVars.pop();
      return `${ind(d)}{(${list} || []).map((${as}: any, i${loopVars.length}: number) => (<Fragment key={i${loopVars.length}}>\n${body}${ind(d)}</Fragment>))}\n`;
    }
    if (tag === 'dc-import') { imports.add(node.attribs.name); return `${ind(d)}<${node.attribs.name}Screen embedded />\n`; }
    const attrs = [];
    for (const [k, val] of Object.entries(node.attribs || {})) {
      if (k.startsWith('hint-')) continue;
      if (k === 'dc-html') { attrs.push(`dangerouslySetInnerHTML={{ __html: ${tmpl(val)} }}`); continue; }
      if (/^on[A-Z]/.test(k)) { attrs.push(`${k}={${tmpl(val)}}`); continue; }
      if (tag === 'a' && k === 'href') {
        const m = /^(?:Phone)?([A-Za-z]+)\.dc\.html$/.exec(val);
        if (m) { attrs.push(`href="#"`, `onClick={(e) => { e.preventDefault(); go(${JSON.stringify(m[1])}); }}`); continue; }
        if (/\{\{/.test(val)) { attrs.push(`href="#"`, `onClick={(e) => { e.preventDefault(); go(String(${tmpl(val)}).replace(/^(?:Phone)?([A-Za-z]+)\\.dc\\.html$/, '$1')); }}`); continue; }
      }
      const rk = reactAttr(k);
      if (k === 'style') attrs.push(/\{\{/.test(val) ? `style={sx(${tmpl(val)}, KF)}` : `style={${styleObj(val)}}`);
      else if (/\{\{/.test(val)) attrs.push(`${rk}={${tmpl(val)}}`);
      else if (val === '' && !['value', 'placeholder', 'alt', 'd'].includes(k)) attrs.push(`${rk}`);
      else attrs.push(`${rk}=${JSON.stringify(val)}`);
    }
    const open = `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
    if (VOID.has(tag) || !(node.children || []).length) return `${ind(d)}${open} />\n`;
    return `${ind(d)}${open}>\n${kids(d + 1)}${ind(d)}</${tag}>\n`;
  };
  const body = (xdc.children || []).map((c) => emit(c, 3)).join('');

  let logic = script ? script.children.map((t) => t.data).join('') : 'class Component extends DCLogic { renderVals() { return {}; } }';
  logic = logic.replace(/class Component extends DCLogic/, 'class Logic extends DCLogic');
  const preview = script ? JSON.parse(script.attribs['data-props'] || '{}').$preview || {} : {};
  const W = preview.width || (name.startsWith('Phone') ? 844 : 1180), H = preview.height || (name.startsWith('Phone') ? 390 : 820);

  const imp = [...imports].map((i) => `import ${i}Screen from './${i}';`).join('\n');
  const tsx = `// GENERATED by tools/dc2tsx.mjs from design/screens/${name}.dc.html — do not edit by hand.
/* eslint-disable */
// @ts-nocheck
import { Fragment } from 'react';
import { DCLogic, useDc, sx, type ScreenProps } from '../../dc/runtime';
import css from './${name}.css?inline';
${imp}

const KF: Record<string, string> = ${JSON.stringify(kfMap)};

${logic}

export const size = { w: ${W}, h: ${H} };

export default function ${name}Screen(props: ScreenProps) {
  const { v, go, setState } = useDc(Logic, props);
  return (
    <div className="dc-root ${scope}" style={{ width: ${W}, height: ${H} }}>
      <style>{css}</style>
${body}      {props.extra?.(v, setState)}
    </div>
  );
}
`;
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, name + '.tsx'), tsx);
  fs.writeFileSync(path.join(OUT, name + '.css'), scoped);
  return { name, bytes: tsx.length };
}

for (const s of SCREENS) {
  try { const r = convert(s); console.log('ok', r.name, r.bytes); } catch (e) { console.error('FAIL', s, e.message); process.exitCode = 1; }
}
