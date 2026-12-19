// 앱이 실행 중에 그리는 화면(문제·보상)을 그대로 떠서 캔버스 시안(.dc.html)으로 만든다.
// 시안의 <head>·<helmet>(스타일)은 그대로 두고 <x-dc> 안 화면만 앱 모습으로 바꾼다.
// 앱은 이 시안에서 CSS만 가져다 쓰므로(…Screen.tsx의 gen/*.css) 앱 동작은 바뀌지 않는다.
//   개발 서버(5173)를 켠 채로: node tools/snapdc.mjs [이름...]   (이름을 빼면 전부)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SCREENS = path.resolve(here, '../../design/screens');
const GLOSS = fs.readFileSync(path.resolve(here, '../src/problems/gloss.css'), 'utf8');

// 시안 이름 → 앱 경로, 스타일을 빌려 올 시안, 기다릴 시간, 보여 줄 상태
const LIST = [
  ['ProblemOp', 'ProblemOp?u=3&l=1', 'ProblemOp', 4200, 'pick'],
  ['PhoneProblemOp', 'ProblemOp?u=3&l=1', 'PhoneProblemOp', 4200, 'pick'],
  ['ProblemThink', 'ProblemThink?u=0&l=1', 'ProblemThink', 4200, 'pick'],
  ['PhoneProblemThink', 'ProblemThink?u=0&l=1', 'PhoneProblemThink', 4200, 'pick'],
  ['BakeClear', 'BakeClear', 'BakeClear', 4800],
  ['PhoneBakeClear', 'BakeClear', 'PhoneBakeClear', 4800],
  ['BreadShelf', 'BreadShelf', 'BreadShelf', 2500],
  ['PhoneBreadShelf', 'BreadShelf', 'PhoneBreadShelf', 2500],
  ['PuzzleClear', 'PuzzleClear', 'BakeClear', 4800],
  ['PhonePuzzleClear', 'PuzzleClear', 'PhoneBakeClear', 4800],
];

const want = process.argv.slice(2);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [name, route, styleFrom, wait, state] of LIST) {
  let logic = '  renderVals() { return {}; }';
  if (want.length && !want.includes(name)) continue;
  const phone = name.startsWith('Phone');
  const page = await (await b.newContext({ viewport: phone ? { width: 844, height: 390 } : { width: 1180, height: 820 }, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  // 같은 문제가 나오게 난수를 고정(상태마다 다시 열어 뜨기 때문)
  await page.addInitScript(() => { let x = 12345; Math.random = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648); });
  await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
  // 시안용 친구·진도: 지우니, 몇 단원은 통과
  await page.evaluate(async () => {
    const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r));
    const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval');
    os.put({ profiles: [{ id: 't', name: '테스트', char: 'eraser', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1');
    const lv = {}; ['op:0:0', 'op:0:1', 'op:0:2', 'op:1:0', 'op:3:0', 'op:3:1', 'op:4:0', 'think:0:0', 'think:0:1', 'think:1:0'].forEach((k, i) => (lv[k] = { clears: 1, best: 9, shiny: i === 0, at: i }));
    os.put({ levels: lv, days: [] }, 'ssukssuk/progress/t');
    await new Promise((r) => (tx.oncomplete = r));
  });
  await page.goto('http://localhost:5173/#/' + route); await page.reload(); await page.waitForTimeout(wait);
  const clean = () => page.evaluate(() => {
    const root = document.querySelector('.dc-root').cloneNode(true);
    root.querySelectorAll('style').forEach((s) => s.remove());
    // 고르는 칸은 시안에서 누를 수 있게 남김(나머지 투명 칸은 뺌)
    root.querySelectorAll('[data-choice]').forEach((el) => el.setAttribute('data-dcclick', 'pick_c' + el.getAttribute('data-choice')));
    root.querySelectorAll('[role="button"]').forEach((el) => { if (!el.children.length && !el.textContent.trim() && !el.hasAttribute('data-dcclick')) el.remove(); });
    root.querySelectorAll('[tabindex]').forEach((el) => el.removeAttribute('tabindex'));
    root.querySelectorAll('[data-choice]').forEach((el) => el.removeAttribute('data-choice'));
    root.removeAttribute('data-answer');
    root.querySelectorAll('.pstart').forEach((el) => el.remove());
    const pi = root.querySelector('.pintro'); if (pi) pi.className = 'pintro';
    const svgs = root.querySelectorAll('.pintro > svg');
    const go = root.querySelector('.go');
    const parts = { ans: svgs[1] ? svgs[1].outerHTML : '', go: go ? go.outerHTML : '' };
    if (svgs[0]) svgs[0].setAttribute('data-dcframe', '1');
    if (svgs[1]) svgs[1].outerHTML = '<i data-dcans></i>';
    if (go) go.outerHTML = '<i data-dcgo></i>';
    return { html: root.outerHTML, ...parts };
  });
  let html;
  if (state === 'pick') {
    // 상태: 안 고름 / i번 고름 / i번 고르고 확인(맞음·틀림)
    const base = await clean();
    const ans = +(await page.getAttribute('[data-answer]', 'data-answer'));
    const n = await page.locator('[data-choice]').count();
    const instant = (await page.locator('.go').count()) === 0; // 고르자마자 채점하는 화면
    const vars = [['none', base]];
    for (let i = 0; i < n; i++) {
      for (const checked of instant ? [true] : [false, true]) {
        await page.reload(); await page.waitForTimeout(wait);
        await page.click(`[data-choice="${i}"]`, { force: true }); await page.waitForTimeout(450);
        if (checked && !instant) { await page.click('.go', { force: true }); await page.waitForTimeout(450); }
        vars.push([checked ? (i === ans ? 'ok' : 'no') + '_' + i : 'sel_' + i, await clean()]);
      }
    }
    const blocks = vars.map(([k, v]) => `<sc-if value="{{v_${k}}}" hint-placeholder-val="{{ ${k === 'none'} }}">${v.ans}${v.go.replace('<div role="button"', '<div role="button" onClick="{{done}}"')}</sc-if>`).join('\n');
    html = base.html.replace('<i data-dcans=""></i>', blocks).replace('<i data-dcgo=""></i>', '')
      .replace(/data-dcclick="(pick_c\d)"/g, 'onClick="{{$1}}"').replace('data-dcframe="1"', 'data-dcframe="1" class="{{frameCls}}"');
    logic = `  renderVals() {
    const st = this.state || {}; const sel = st.sel == null ? null : st.sel, res = st.res || null;
    const key = sel === null ? 'none' : res ? res + '_' + sel : 'sel_' + sel;
    const v = { frameCls: res === 'ok' ? 'cheer' : '',
      pick: (i) => { if (${instant}) { if (res === 'ok') return; this.setState({ sel: i, res: i === ${ans} ? 'ok' : 'no' }); clearTimeout(this._t); this._t = setTimeout(() => this.setState({ sel: null, res: null }), i === ${ans} ? 2600 : 1700); } else if (res !== 'ok') this.setState({ sel: i, res: null }); },
      done: () => { if (sel !== null && !res) this.setState({ res: sel === ${ans} ? 'ok' : 'no' }); else if (res) this.setState({ sel: null, res: null }); } };
    for (const k of ${JSON.stringify(vars.map(([k]) => k))}) v['v_' + k] = k === key;
    for (let i = 0; i < ${n}; i++) v['pick_c' + i] = () => v.pick(i);
    return v;
  }`;
  } else {
    const c = await clean();
    html = c.html.replace('<i data-dcans=""></i>', c.ans).replace('<i data-dcgo=""></i>', c.go).replace(/ data-dcclick="[^"]*"/g, '').replace(' data-dcframe="1"', '');
  }
  if (errs.length) console.log(name, 'page errors:', errs.join(' | '));
  const src = fs.readFileSync(path.join(SCREENS, styleFrom + '.dc.html'), 'utf8');
  const head = src.slice(0, src.indexOf('<x-dc>'));
  let helmet = (/<helmet>[\s\S]*?<\/helmet>/.exec(src) || ['<helmet></helmet>'])[0];
  if (!helmet.includes('/* gloss.css */')) helmet = helmet.replace('</style>', `\n/* gloss.css */\n${GLOSS}\n</style>`);
  const W = phone ? 844 : 1180, H = phone ? 390 : 820;
  const out = `${head.replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`)}<x-dc>
${helmet}
${html}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
// 앱 화면을 떠 온 시안 (app/tools/snapdc.mjs). 다시 뜨려면 그 도구를 실행.
class Component extends DCLogic {
${logic}
}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(SCREENS, name + '.dc.html'), out);
  console.log('ok', name, Math.round(out.length / 1024) + 'KB');
  await page.context().close();
}
await b.close();
