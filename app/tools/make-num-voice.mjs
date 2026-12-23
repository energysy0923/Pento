// 숫자 마을 녹음 → 앱 목소리 파일 + 대사 목록 만들기
//
//   node tools/make-num-voice.mjs
//
// 읽는 곳 (git에 안 올라가는 말/ 폴더):
//   말/대본/02-숫자마을-빵집.txt, 03-숫자마을-빵집힌트.txt, 04-숫자마을-퍼즐탑-쓰기공방.txt
//     '──'로 시작하는 줄은 덩어리 제목: '친구 5명이 각자' / '해설 한 목소리' / '숫자 친구'
//   말/숫자마을_<친구>/audio_<번호>_<대사>.mp3  (대본 순서대로 녹음, 예: 숫자마을_펜토)
//     친구 이름: 펜토 지우니 싹둑이 쫀쫀이 재미
// 만드는 것:
//   public/voice/num/<친구>-<줄>.mp3  친구마다 대본 전체를 자기 목소리로: f<번호> 친구 반응 줄, n<번호> 해설 줄, d<숫자> 숫자 친구 한 마디
//   src/voice/numLines.ts              대사(공백·문장부호 뺀 글자) → 줄, 친구마다 녹음이 있는 줄
// 앱(voice/num.ts)은 고른 친구 녹음으로 틀고, 그 친구 녹음이 없으면 해설·숫자 친구 줄만 NARRATOR(기본 펜토) 녹음으로 대신 틂.
// 친구 폴더가 새로 생기면(숫자마을_싹둑이 등) 이 스크립트를 다시 돌리면 됨.
// 파일 이름의 대사와 대본 줄을 글자로 맞춰 보고, 어긋나면 알려 줌(번호만 믿지 않음).
// 소리는 64kbps 모노로 줄여 담음(MP3TOOL 폴더에 mpg123-decoder·@breezystack/lamejs가 있으면). 없으면 그대로 복사.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const APP = path.join(ROOT, 'app');
const SCRIPTS = ['02-숫자마을-빵집', '03-숫자마을-빵집힌트', '04-숫자마을-퍼즐탑-쓰기공방'];
const FRIEND = { 펜토: 'pento', 지우니: 'eraser', 싹둑이: 'scissors', 쫀쫀이: 'glue', 쫀존이: 'glue', 재미: 'ruler' };
const NARRATOR = process.env.NARRATOR || '펜토';
export const norm = (s) => s.normalize('NFC').replace(/^\[\d [^\]]+\]\s*/, '').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');

// ---- 대본
const lines = [];
for (const f of SCRIPTS) {
  let kind = 'n';
  for (let l of fs.readFileSync(path.join(ROOT, '말/대본', f + '.txt'), 'utf8').split(/\r?\n/)) {
    l = l.replace(/^\uFEFF/, '').trim();
    if (!l) continue;
    if (l.startsWith('──')) { kind = l.includes('친구 5명') ? 'f' : l.includes('숫자 친구') ? 'd' : 'n'; continue; }
    lines.push({ kind, text: l, digit: kind === 'd' ? Number(l.match(/^\[(\d)/)?.[1]) : null });
  }
}
let fi = 0, ni = 0;
const code = new Map(); // norm → 'f3' | 'n12' | 'd0'
for (const L of lines) {
  L.code = L.kind === 'f' ? 'f' + fi++ : L.kind === 'd' ? 'd' + L.digit : 'n' + ni++;
  const k = norm(L.text);
  if (!code.has(k)) code.set(k, L.code); else L.dup = true;
}

// ---- 추가 녹음: 말/숫자마을_<장소>_추가녹음 (친구 순서대로 대본 줄 수만큼씩: 펜토 지우니 싹둑이 쫀쫀이 재미)
//   대본: 말/대본/<EXTRA 대본>.txt (친구 반응 줄). 뒤에 붙여 번호를 이어 감(f27…), 기존 줄 번호는 그대로.
const EXTRA = [{ dir: '숫자마을_빵집_추가녹음', script: '02-1-숫자마을-빵집-추가녹음' }, { dir: '빵을하나씩세어봐', script: '02-2-숫자마을-빵집-추가녹음2' }];
const ORDER = ['펜토', '지우니', '싹둑이', '쫀쫀이', '재미'];
const extras = [];
for (const E of EXTRA) {
  const p = path.join(ROOT, '말/대본', E.script + '.txt');
  if (!fs.existsSync(p) || !fs.existsSync(path.join(ROOT, '말', E.dir))) continue;
  const ls = fs.readFileSync(p, 'utf8').split(/\r?\n/).map((l) => l.replace(/^\uFEFF/, '').trim()).filter((l) => l && !l.startsWith('──'))
    .map((text) => ({ kind: 'f', text, code: 'f' + fi++ }));
  for (const L of ls) { const k = norm(L.text); if (!code.has(k)) code.set(k, L.code); else L.dup = true; }
  const files = fs.readdirSync(path.join(ROOT, '말', E.dir)).map((n) => ({ n, m: n.normalize('NFC').match(/^audio_(\d+)_(.*)\.mp3$/) })).filter((x) => x.m)
    .map((x) => ({ n: x.n, i: Number(x.m[1]), t: x.m[2] })).sort((a, b) => a.i - b.i);
  extras.push({ E, ls, files });
}

// ---- 녹음 폴더마다 대본과 맞춰 보기
let conv = null;
try {
  const dir = process.env.MP3TOOL || path.join(process.env.TEMP || '', 'claude/s/155249710016/scratchpad/mp3tool');
  const req = (m) => import(pathToFileURL(path.join(dir, 'node_modules', m, m.includes('lamejs') ? 'dist/lamejs.js' : 'index.js')).href);
  const [{ MPEGDecoder }, { Mp3Encoder }] = await Promise.all([req('mpg123-decoder'), req('@breezystack/lamejs')]);
  conv = async (src, dst) => {
    const parts = []; let sr = 0; // src가 여럿이면 차례로 이어 붙임
    for (const s of [src].flat()) { const dec = new MPEGDecoder(); await dec.ready; const r = dec.decode(new Uint8Array(fs.readFileSync(s))); dec.free(); if (sr && sr !== r.sampleRate) throw new Error('샘플레이트가 다름: ' + s); sr = r.sampleRate; parts.push(r.channelData[0]); }
    const x = parts.length > 1 ? Float32Array.from(parts.flatMap((p) => [...p])) : parts[0];
    const pcm = new Int16Array(x.length); for (let i = 0; i < x.length; i++) pcm[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767)));
    const enc = new Mp3Encoder(1, sr, 64), out = [];
    for (let i = 0; i < pcm.length; i += 1152) { const m = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (m.length) out.push(Buffer.from(m)); }
    const e = enc.flush(); if (e.length) out.push(Buffer.from(e));
    fs.writeFileSync(dst, Buffer.concat(out));
  };
} catch { console.log('(압축 도구 없음: 그대로 복사)'); }
// KEEP=1: 이미 만든 파일은 두고 새 줄만 만듦 (뒤에 붙는 추가 녹음을 넣을 때 빠름. 기존 녹음을 바꿨으면 KEEP 없이)
const KEEP = !!process.env.KEEP;
const put = async (src, dst) => (KEEP && fs.existsSync(dst) ? undefined : conv ? conv(src, dst) : fs.copyFileSync(src, dst));

const OUT = path.join(APP, 'public/voice/num');
if (!KEEP) fs.rmSync(OUT, { recursive: true, force: true }); // 예전 이름 파일이 남지 않게 새로 만듦
fs.mkdirSync(OUT, { recursive: true });
const friends = [];
const extraPut = [];
let problems = 0;
for (const d of fs.readdirSync(path.join(ROOT, '말')).filter((x) => x.normalize('NFC').startsWith('숫자마을_'))) {
  const who = d.normalize('NFC').slice('숫자마을_'.length), ch = FRIEND[who];
  if (!ch) { if (!who.endsWith('_추가녹음')) console.log('모르는 친구 폴더:', d); continue; }
  const files = fs.readdirSync(path.join(ROOT, '말', d)).map((n) => ({ n, m: n.normalize('NFC').match(/^audio_(\d+)_(.*)\.mp3$/) })).filter((x) => x.m)
    .map((x) => ({ n: x.n, i: Number(x.m[1]), t: x.m[2] })).sort((a, b) => a.i - b.i);
  // 순서대로 맞추되, 녹음이 빠지거나 남으면 앞뒤 몇 줄 안에서 글자로 찾아 맞춤
  let j = 0; const got = new Map();
  for (let i = 0; i < lines.length; i++) {
    const want = norm(lines[i].text);
    let k = -1;
    for (let s = 0; s < 6 && j + s < files.length; s++) if (norm(files[j + s].t) === want) { k = j + s; break; }
    if (k < 0) { console.log(`[${who}] 녹음 없음: ${lines[i].text}`); problems++; continue; }
    for (let x = j; x < k; x++) { console.log(`[${who}] 대본에 없는 녹음: ${files[x].n}`); problems++; }
    got.set(i, files[k]); j = k + 1;
  }
  for (; j < files.length; j++) { console.log(`[${who}] 대본에 없는 녹음: ${files[j].n}`); problems++; }
  const friendCodes = new Set();
  for (const [i, L] of lines.entries()) {
    const f = got.get(i);
    if (!f || L.dup) continue;
    await put(path.join(ROOT, '말', d, f.n), path.join(OUT, `${ch}-${L.code}.mp3`));
    friendCodes.add(L.code);
  }
  for (const { E, ls, files } of extras) {
    const g = ORDER.indexOf(who);
    ls.forEach((L, x) => {
      const fl = files[g * ls.length + x];
      if (!fl || norm(fl.t) !== norm(L.text)) { console.log(`[${who}] 추가 녹음 안 맞음(${E.dir}): ${L.text} ↔ ${fl ? fl.n : '없음'}`); problems++; return; }
      if (L.dup) return;
      extraPut.push([path.join(ROOT, '말', E.dir, fl.n), path.join(OUT, `${ch}-${L.code}.mp3`)]);
      friendCodes.add(L.code);
    });
  }
  for (const [a, b] of extraPut.splice(0)) await put(a, b);
  friends.push([ch, [...friendCodes]]);
  console.log(`[${who}] ${got.size}/${lines.length}줄 맞춤`);
}

// ---- 빵집 레벨 안내: 말/숫자마을_빵집_레벨 (친구 순서대로 60개씩: 단원 6 × 레벨 5 × [제목 '수 세기 레벨 1', 설명 '10까지 세기'])
//   → voice/num/<친구>-bl<단원><레벨>a.mp3 (제목), …b.mp3 (설명)
const LV_SH = ['수 세기', '순서', '더하기 빼기', '모으기 가르기', '10 만들기', '10 넘는 셈'];
const LV_DESC = [['10까지 세기', '20까지 세기', '거꾸로 세기', '2씩 뛰어 세기', '많고 적음'], ['다음 수', '이전 수', '1 큰 수', '1 작은 수', '빈칸 수 채우기'], ['1 더하기', '1 빼기', '2 더하기', '2 빼기', '섞어서 더하고 빼기'], ['그림으로 모으기 (5까지)', '그림으로 가르기 (5까지)', '그림과 수 (7까지)', '수만 (9까지)', '모으기·가르기 섞기'], ['10칸 쟁반 채우기', '10의 짝꿍 (그림)', '10의 짝꿍 (수만)', '10 만들기', '10 가르기·모으기 섞기'], ['10 + 몇', '10 − 몇', '10 넘는 덧셈 (그림)', '10 넘는 덧셈 (수만)', '10을 지나는 뺄셈']];
const spoken = (t) => norm(t.replace(/\+/g, '더하기').replace(/−/g, '빼기'));
const lvHas = [];
{
  const d = path.join(ROOT, '말', '숫자마을_빵집_레벨');
  if (fs.existsSync(d)) {
    const files = fs.readdirSync(d).map((n) => ({ n, m: n.normalize('NFC').match(/^audio_(\d+)_(.*)\.mp3$/) })).filter((x) => x.m).map((x) => ({ n: x.n, i: Number(x.m[1]), t: x.m[2] })).sort((a, b) => a.i - b.i);
    for (const [g, who] of ORDER.entries()) {
      const ch = FRIEND[who]; let okAll = true;
      for (let t = 0; t < 6; t++) for (let l = 0; l < 5; l++) {
        const base = g * 60 + t * 10 + l * 2, A = files[base], B = files[base + 1];
        const wa = spoken(LV_SH[t] + ' 레벨 ' + (l + 1)), wb = spoken(LV_DESC[t][l]);
        if (!A || !B || norm(A.t) !== wa || norm(B.t) !== wb) { console.log(`[${who}] 빵집 레벨 안 맞음 ${t + 1}-${l + 1}: ${A?.n} / ${B?.n}`); problems++; okAll = false; continue; }
        await put(path.join(d, A.n), path.join(OUT, `${ch}-bl${t}${l}a.mp3`));
        await put(path.join(d, B.n), path.join(OUT, `${ch}-bl${t}${l}b.mp3`));
      }
      if (okAll) lvHas.push(ch);
      console.log(`[${who}] 빵집 레벨 안내 ${okAll ? '30/30' : '일부 안 맞음'}`);
    }
  }
}

// ---- 글씨 공방 추가 녹음: 말/숫자마을글씨공방추가녹음 (친구 순서대로, 대본 04-2). 친구마다 말 7줄 + 레벨 안내 5개 × ['레벨 1', '점선 따라쓰기']
//   말 → 친구 반응 줄(f31…), 레벨 안내 → voice/num/<친구>-wl<레벨>a|b.mp3. '야호!'와 '멋지게 써보자'가 두 파일로 나뉜 친구는 이어 붙임.
const WR_SAY = ['야호! 멋지게 써 보자!', '다시 써 볼까?', '여기서 다시 출발!', '다시 세어 볼까?', '초록 점에서 출발해 볼까?', '좋아! 이제 옆 칸이야!', '왼쪽에서 레벨을 골라 볼까?'];
const WR_LV = ['점선 따라쓰기', '화살표 보고 쓰기', '혼자 쓰기', '세고 쓰기', '두 자리 수'];
const PZ_SAY = ['어떤 퍼즐을 풀어 볼까?'];
// 퍼즐 탑 추가 녹음: 말/추가녹음 (대본 04-3). 친구마다 말 1줄 + 레벨 안내 30개 × ['패턴 레벨 1', '두 가지 모양 되풀이'] → <친구>-pl<단원><레벨>a|b.mp3
const PZ_LV = [
  ['패턴', ['두 가지 모양 되풀이', '세 가지 모양 되풀이', '색과 모양이 함께 바뀌는 규칙', '수가 커지는 규칙', '빈 곳 규칙 찾기']],
  ['비교와 분류', ['길이, 크기 비교하기', '무게, 넓이 비교하기', '한 가지 기준으로 나누기', '두 가지 기준으로 나누기', '나누고 세어 보기']],
  ['공간 감각', ['위, 아래, 왼쪽, 오른쪽 알기', '모양 조각 맞추기', '쌓기나무 세어 보기', '돌리고 뒤집어 보기', '거울에 비친 모양 찾기']],
  ['논리 퍼즐', ['모양이 나타내는 수 찾기', '무거운 순서 알아내기', '조건에 맞는 친구 찾기', '화살표 따라 길 찾기', '모양이 나타내는 수 찾기 2']],
  ['시계 읽기', ['몇 시 읽기', '몇 시 30분 읽기', '5분 단위로 읽기', '1분 단위로 읽기', '걸린 시간 알기']],
  ['시간 알기', ['아침, 낮, 저녁, 밤 알기', '몇 시간 뒤 알기', '몇 시간 전, 30분 뒤 알기', '걸린 시간 비교하기', '요일 알기']],
];
const wrHas = [], pzHas = [];
for (const [dir, label, SAY, LV, hasList] of [
  ['숫자마을글씨공방추가녹음', '글씨 공방', WR_SAY, WR_LV.map((t, l) => ['레벨 ' + (l + 1), t, `wl${l}`]), wrHas],
  ['추가녹음', '퍼즐 탑', PZ_SAY, PZ_LV.flatMap(([u, ts], i) => ts.map((t, l) => [`${u} 레벨 ${l + 1}`, t, `pl${i}${l}`])), pzHas],
]) {
  const d = path.join(ROOT, '말', dir);
  if (fs.existsSync(d)) {
    const files = fs.readdirSync(d).map((n) => ({ n, m: n.normalize('NFC').match(/^audio_(\d+)_(.*)\.mp3$/) })).filter((x) => x.m).map((x) => ({ n: x.n, i: Number(x.m[1]), t: x.m[2] })).sort((a, b) => a.i - b.i);
    const say = SAY.map((text) => { const c = 'f' + fi++; code.set(norm(text), c); return [norm(text), c]; });
    const want = [...say, ...LV.flatMap(([a, t, c]) => [[norm(a), c + 'a'], [norm(t), c + 'b']])];
    let j = 0;
    for (const who of ORDER) {
      const ch = FRIEND[who], mine = friends.find((x) => x[0] === ch); let okAll = true;
      for (const [w, c] of want) {
        const src = []; let t = '';
        while (j < files.length && t !== w && w.startsWith(t + norm(files[j].t))) { t += norm(files[j].t); src.push(path.join(d, files[j].n)); j++; }
        if (t !== w) { console.log(`[${who}] ${label} 안 맞음: ${w} ↔ ${files[j]?.n || '없음'}`); problems++; okAll = false; break; }
        if (src.length > 1 && !conv) { console.log(`[${who}] 이어 붙이려면 압축 도구가 필요함: ${w}`); problems++; okAll = false; continue; }
        await put(src.length > 1 ? src : src[0], path.join(OUT, `${ch}-${c}.mp3`));
        if (c[0] === 'f') mine?.[1].push(c);
      }
      if (!okAll) break; // 어긋나면 뒤 친구 목소리가 섞일 수 있어 멈춤
      hasList.push(ch); console.log(`[${who}] ${label} 추가 녹음 ${want.length}/${want.length}`);
    }
    if (j < files.length) { console.log(`${label}: 남은 녹음 ${files.length - j}개`); problems++; }
  }
}

// ---- 대사 목록
const entries = [...code].map(([k, c]) => `  ${JSON.stringify(k)}: '${c}',`).join('\n');
const all = new Set(code.values()).size;
const has = friends.map(([ch, cs]) => `  ${ch}: ${JSON.stringify(cs.length === all ? 'all' : cs)},`).join('\n');
fs.mkdirSync(path.join(APP, 'src/voice'), { recursive: true });
fs.writeFileSync(path.join(APP, 'src/voice/numLines.ts'), `// tools/make-num-voice.mjs가 만든 파일 (고치지 말고 다시 만들기)
// 숫자 마을 대사(공백·문장부호 뺀 글자) → 줄: f<번호> 친구 반응, n<번호> 해설, d<숫자> 숫자 친구. 파일은 voice/num/<친구>-<줄>.mp3
export const NUM_LINES: Record<string, string> = {
${entries}
};
/** 고른 친구 녹음이 없을 때 해설·숫자 친구 줄을 대신 읽는 친구 */
export const NUM_NARRATOR = '${FRIEND[NARRATOR]}';
/** 친구마다 녹음이 있는 줄 ('all' = 모두) */
export const NUM_FRIEND_HAS: Record<string, 'all' | string[]> = {
${has}
};
/** 빵집 레벨 안내 녹음이 있는 친구 (voice/num/<친구>-bl<단원><레벨>a|b.mp3) */
export const NUM_BAKE_LV: string[] = ${JSON.stringify(lvHas)};
/** 글씨 공방 레벨 안내 녹음이 있는 친구 (voice/num/<친구>-wl<레벨>a|b.mp3) */
export const NUM_WRITE_LV: string[] = ${JSON.stringify(wrHas)};
/** 퍼즐 탑 레벨 안내 녹음이 있는 친구 (voice/num/<친구>-pl<단원><레벨>a|b.mp3) */
export const NUM_PUZZLE_LV: string[] = ${JSON.stringify(pzHas)};
`);
console.log(`대사 ${code.size}개, 친구 줄 ${fi}, 해설 ${ni}, 문제 ${problems}`);
