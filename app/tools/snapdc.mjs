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
const OVEN = fs.readFileSync(path.resolve(here, '../src/rewards/oven.css'), 'utf8');
const BREADCSS = fs.readFileSync(path.resolve(here, '../src/rewards/breads.css'), 'utf8');
const WRCSS = fs.readFileSync(path.resolve(here, '../src/writing/writing.css'), 'utf8');
// 한자 마을: 글꼴 파일(@font-face)은 앱 안에만 있으니 빼고, 시안은 Google Fonts의 Noto Sans KR로
const HJCSS = fs.readFileSync(path.resolve(here, '../src/hanja/hanja.css'), 'utf8').replace(/@font-face \{[\s\S]*?\}\n/, '');

// 시안 이름 → 앱 경로, 스타일을 빌려 올 시안, 기다릴 시간, 보여 줄 상태
const LIST = [
  ['ProblemOp', 'ProblemOp?u=3&l=0', 'ProblemOp', 4200, 'pick'],
  ['PhoneProblemOp', 'ProblemOp?u=3&l=0', 'PhoneProblemOp', 4200, 'pick'],
  ['ProblemThink', 'ProblemThink?u=0&l=1', 'ProblemThink', 4200, 'pick'],
  ['PhoneProblemThink', 'ProblemThink?u=0&l=1', 'PhoneProblemThink', 4200, 'pick'],
  // 퍼즐 탑 새 단원 (2026-12-21): 공간 감각 L4 돌린 모양 / 논리 퍼즐 L4 화살표 길 / 시간 알기 L2 몇 시간 뒤
  ['ProblemThinkSpace', 'ProblemThink?u=2&l=3', 'ProblemThink', 4200, 'pick'],
  ['PhoneProblemThinkSpace', 'ProblemThink?u=2&l=3', 'PhoneProblemThink', 4200, 'pick'],
  ['ProblemThinkLogic', 'ProblemThink?u=3&l=3', 'ProblemThink', 4200, 'pick'],
  ['PhoneProblemThinkLogic', 'ProblemThink?u=3&l=3', 'PhoneProblemThink', 4200, 'pick'],
  ['ProblemThinkTime', 'ProblemThink?u=5&l=1', 'ProblemThink', 4200, 'pick'],
  ['PhoneProblemThinkTime', 'ProblemThink?u=5&l=1', 'PhoneProblemThink', 4200, 'pick'],
  // 레벨 통과 오븐: 굽는 중 / 땡!·눌러 봐 / 문 열고 짠! (?ph= 로 그 단계에 멈춤)
  ['BakeClearBake', 'BakeClear?ph=bake', 'BakeClear', 1500],
  ['PhoneBakeClearBake', 'BakeClear?ph=bake', 'PhoneBakeClear', 1500],
  ['BakeClearTap', 'BakeClear?ph=tap', 'BakeClear', 1500],
  ['PhoneBakeClearTap', 'BakeClear?ph=tap', 'PhoneBakeClear', 1500],
  ['BakeClear', 'BakeClear?ph=open', 'BakeClear', 2500],
  ['PhoneBakeClear', 'BakeClear?ph=open', 'PhoneBakeClear', 2500],
  ['BreadShelf', 'BreadShelf', 'BreadShelf', 2500],
  ['PhoneBreadShelf', 'BreadShelf', 'PhoneBreadShelf', 2500],
  // 고른 빵으로 문제 풀기 (2026-12-21): 진열장에서 '이 빵으로 문제 풀기'를 누른 뒤 / 고른 빵이 나오는 문제 (b= 로 빵 지정)
  ['BreadShelfPick', 'BreadShelf', 'BreadShelf', 2500, 'pickbread'],
  ['PhoneBreadShelfPick', 'BreadShelf', 'PhoneBreadShelf', 2500, 'pickbread'],
  ['ProblemOpBreadDonut', 'ProblemOp?u=0&l=0&b=donut', 'ProblemOp', 4200, 'pick'],
  ['PhoneProblemOpBreadDonut', 'ProblemOp?u=0&l=0&b=donut', 'PhoneProblemOp', 4200, 'pick'],
  ['ProblemOpBreadCupcake', 'ProblemOp?u=3&l=0&b=cupcake', 'ProblemOp', 4200, 'pick'],
  ['PhoneProblemOpBreadCupcake', 'ProblemOp?u=3&l=0&b=cupcake', 'PhoneProblemOp', 4200, 'pick'],
  ['ProblemOpBreadCroissant', 'ProblemOp?u=5&l=1&b=croissant', 'ProblemOp', 4200, 'pick'],
  ['PhoneProblemOpBreadCroissant', 'ProblemOp?u=5&l=1&b=croissant', 'PhoneProblemOp', 4200, 'pick'],
  ['PuzzleClear', 'PuzzleClear', 'BakeClear', 4800],
  ['PhonePuzzleClear', 'PuzzleClear', 'PhoneBakeClear', 4800],
  // 퍼즐 도감 (2026-12-23)
  ['PuzzleBook', 'PuzzleBook', 'BreadShelf', 1800],
  ['PhonePuzzleBook', 'PuzzleBook', 'PhoneBreadShelf', 1800],
  // 글씨 공방 (2026-12-21): 앱 화면 그대로 (?l= 레벨, d= 숫자, ph= draw|oops|done 상태 고정)
  ...[['WritingSubject', 'WritingSubject'], ['WritingGo', 'WritingSubject?l=0&go=1'], ['WritingTrace', 'WritingProblem?l=0&d=2'], ['WritingDraw', 'WritingProblem?l=0&d=3&ph=draw'], ['WritingOops', 'WritingProblem?l=0&d=4&ph=oops'],
    ['WritingDone', 'WritingProblem?l=0&d=2&ph=done'], ['WritingArrow', 'WritingProblem?l=1&d=7'], ['WritingAlone', 'WritingProblem?l=2&d=6'], ['WritingCount', 'WritingProblem?l=3&d=5'], ['WritingTwo', 'WritingProblem?l=4&d=14'],
    ['WritingClear', 'WritingClear'], ['WritingBook', 'WritingBook?d=2']].flatMap(([n, r]) => [[n, r, 'WritingBook', 1800], ['Phone' + n, r, 'PhoneWritingBook', 1800]]),
  // 한자 마을 (2026-12-21): 스타일은 같은 이름의 처음 시안에서 (Jua·Noto Sans KR 글꼴 링크)
  ...[['HanjaPond', 'HanjaPond'], ['HanjaShop', 'HanjaShop'], ['HanjaMorph', 'HanjaLesson?c=日&s=0&u=0'], ['HanjaName', 'HanjaLesson?c=日&s=1&u=0'], ['HanjaWords', 'HanjaLesson?c=日&s=2&u=0'], ['HanjaWordsTap', 'HanjaLesson?c=日&s=2&u=0&wc=0&ws=0'], ['HanjaWordsDone', 'HanjaLesson?c=日&s=2&u=0&wc=2&ws=012'], ['HanjaFind', 'HanjaLesson?c=日&s=3&u=0'],
    ['HanjaWrite', 'HanjaLesson?c=火&s=4&u=0'], ['HanjaNumber', 'HanjaLesson?c=三&s=3&u=1'], ['HanjaWeek', 'HanjaLesson?c=金&s=3&u=4'], ['HanjaWord', 'HanjaWord'], ['HanjaMerge', 'HanjaMerge'],
    ['HanjaReview', 'HanjaReview?c=火木'], ['HanjaRewardStamp', 'HanjaStamp?c=火'], ['HanjaStampBook', 'HanjaStampBook?u=0']].flatMap(([n, r]) => [[n, r, n, 2200], ['Phone' + n, r, 'Phone' + n, 2200]]),
  // ③ 낱말 친구 그림 모음 (패드만, 단원별: 1단원은 시안 보드 이름 그대로)
  ...[0, 1, 2, 3, 4].map((u) => [u ? 'HanjaWordsIcons' + (u + 1) : 'HanjaWordsIcons', 'HanjaWordsIcons?u=' + u, 'HanjaWordsIcons', 1500]),
];

const DEV = process.env.DEV || 'http://localhost:5173';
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
  await page.goto(DEV + '/'); await page.waitForTimeout(800);
  // 시안용 친구·진도: 지우니, 몇 단원은 통과
  await page.evaluate(async () => {
    const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r));
    const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval');
    os.put({ profiles: [{ id: 't', name: '테스트', char: 'eraser', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1');
    const lv = {}; ['op:0:0', 'op:0:1', 'op:0:2', 'op:1:0', 'op:3:0', 'op:3:1', 'op:4:0', 'think:0:0', 'think:0:1', 'think:1:0'].forEach((k, i) => (lv[k] = { clears: 1, best: 9, shiny: i === 0, at: i }));
    lv['write:0:0'] = { clears: 1, best: 9, at: -1 };
    const d = new Date(), day = (n) => { const x = new Date(d); x.setDate(d.getDate() - n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    const hj = {}; ['日', '月', '木', '人', '火'].forEach((c, i) => (hj[c] = { day: day(3 - (i >> 1)), at: i + 1, n: 1 }));
    os.put({ levels: lv, days: [], met: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, hanja: { learned: hj, reviewDay: day(0) } }, 'ssukssuk/progress/t');
    await new Promise((r) => (tx.oncomplete = r));
  });
  await page.goto(DEV + '/#/' + route); await page.reload(); await page.waitForTimeout(wait);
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
    if (state === 'pickbread') { await page.click('[data-pick]'); await page.waitForTimeout(500); }
    const c = await clean();
    html = c.html.replace('<i data-dcans=""></i>', c.ans).replace('<i data-dcgo=""></i>', c.go).replace(/ data-dcclick="[^"]*"/g, '').replace(' data-dcframe="1"', '');
  }
  if (errs.length) console.log(name, 'page errors:', errs.join(' | '));
  const src = fs.readFileSync(path.join(SCREENS, styleFrom + '.dc.html'), 'utf8');
  const head = src.slice(0, src.indexOf('<x-dc>'));
  let helmet = (/<helmet>[\s\S]*?<\/helmet>/.exec(src) || ['<helmet></helmet>'])[0];
  if (!helmet.includes('/* gloss.css */')) helmet = helmet.replace('</style>', `\n/* gloss.css */\n${GLOSS}\n</style>`);
  // 오븐 연출 스타일(레벨 통과 시안만): 늘 최신 oven.css로 갈아 끼움
  helmet = helmet.replace(/\n\/\* oven\.css \*\/[\s\S]*?\/\* \/oven\.css \*\//, '');
  if (name.includes('BakeClear')) helmet = helmet.replace('</style>', `\n/* oven.css */\n${OVEN}\n/* /oven.css */\n</style>`);
  // 빵 친구 얼굴 움직임(전역 bf* 클래스): 늘 최신 breads.css로 갈아 끼움
  helmet = helmet.replace(/\n\/\* breads\.css \*\/[\s\S]*?\/\* \/breads\.css \*\//, '').replace('</style>', `\n/* breads.css */\n${BREADCSS}\n/* /breads.css */\n</style>`);
  // 글씨 공방 스타일(.wr): 늘 최신 writing.css로 갈아 끼움
  helmet = helmet.replace(/\n\/\* writing\.css \*\/[\s\S]*?\/\* \/writing\.css \*\//, '');
  helmet = helmet.replace(/\n\/\* hanja\.css \*\/[\s\S]*?\/\* \/hanja\.css \*\//, '');
  if (name.includes('Hanja')) helmet = helmet.replace('</style>', `\n/* hanja.css */\n${HJCSS}\n/* /hanja.css */\n</style>`);
  if (name.includes('Writing') || name.includes('Hanja')) helmet = helmet.replace('</style>', `\n/* writing.css */\n${WRCSS}\n/* /writing.css */\n</style>`);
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
