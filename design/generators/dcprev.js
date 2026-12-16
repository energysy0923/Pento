// static preview of a .dc.html: run renderVals once, fill holes, resolve sc-if
const fs = require('fs'); const [, , src, dst, stateJson] = process.argv;
const s = fs.readFileSync(src, 'utf8');
const style = (s.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
let body = s.match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1];
const code = s.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
class DCLogic { constructor() { this.state = stateJson ? JSON.parse(stateJson) : null; } setState() {} }
const Comp = new Function('DCLogic', code + '; return Component;')(DCLogic);
const v = new Comp().renderVals();
for (let i = 0; i < 5; i++) body = body.replace(/<sc-if value="\{\{(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (m, k, inner) => (v[k] ? inner : ''));
body = body.replace(/\{\{(\w+)\}\}/g, (m, k) => (typeof v[k] === 'function' ? '' : v[k] ?? ''));
fs.writeFileSync(dst, `<!doctype html><html><head><meta charset="utf-8">${style}</head><body>${body}</body></html>`);
