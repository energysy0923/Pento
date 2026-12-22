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

// ---- 녹음 폴더마다 대본과 맞춰 보기
let conv = null;
try {
  const dir = process.env.MP3TOOL || path.join(process.env.TEMP || '', 'claude/s/155249710016/scratchpad/mp3tool');
  const req = (m) => import(pathToFileURL(path.join(dir, 'node_modules', m, m.includes('lamejs') ? 'dist/lamejs.js' : 'index.js')).href);
  const [{ MPEGDecoder }, { Mp3Encoder }] = await Promise.all([req('mpg123-decoder'), req('@breezystack/lamejs')]);
  conv = async (src, dst) => {
    const dec = new MPEGDecoder(); await dec.ready;
    const r = dec.decode(new Uint8Array(fs.readFileSync(src))); dec.free();
    const sr = r.sampleRate, x = r.channelData[0];
    const pcm = new Int16Array(x.length); for (let i = 0; i < x.length; i++) pcm[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767)));
    const enc = new Mp3Encoder(1, sr, 64), out = [];
    for (let i = 0; i < pcm.length; i += 1152) { const m = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (m.length) out.push(Buffer.from(m)); }
    const e = enc.flush(); if (e.length) out.push(Buffer.from(e));
    fs.writeFileSync(dst, Buffer.concat(out));
  };
} catch { console.log('(압축 도구 없음: 그대로 복사)'); }
const put = async (src, dst) => (conv ? conv(src, dst) : fs.copyFileSync(src, dst));

const OUT = path.join(APP, 'public/voice/num');
fs.rmSync(OUT, { recursive: true, force: true }); // 예전 이름 파일이 남지 않게 새로 만듦
fs.mkdirSync(OUT, { recursive: true });
const friends = [];
let problems = 0;
for (const d of fs.readdirSync(path.join(ROOT, '말')).filter((x) => x.normalize('NFC').startsWith('숫자마을_'))) {
  const who = d.normalize('NFC').slice('숫자마을_'.length), ch = FRIEND[who];
  if (!ch) { console.log('모르는 친구 폴더:', d); continue; }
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
  friends.push([ch, [...friendCodes]]);
  console.log(`[${who}] ${got.size}/${lines.length}줄 맞춤`);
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
`);
console.log(`대사 ${code.size}개, 친구 줄 ${fi}, 해설 ${ni}, 문제 ${problems}`);
