// 공통 목소리(한 목소리, 모든 친구 같음) → 앱 목소리 파일 + 문장 목록 만들기
//
//   node tools/make-common-voice.mjs
//
// 읽는 곳 (git에 안 올라가는 말/ 폴더):
//   말/대본/공통/목록.csv                     id, 화면 문장, 녹음용 문장 (node 말/대본/공통/_make.mts 가 만듦)
//   말/퍼즐탑문제/audio_<번호>_<문장>.mp3     목록.csv의 퍼즐 탑 문제(common-num-puzzle-q-NNN) 순서대로 녹음
//   말/숫자마을-빵집-문제/audio_<번호>_<문장>.mp3  목록.csv의 빵집 문제(common-num-bake-q-NNN) 순서대로 녹음
// 만드는 것:
//   public/voice/common/bake-q<NNN>.mp3, puzzle-q<NNN>.mp3
//   src/voice/commonLines.ts   화면 문장(공백·문장부호 뺌, 빵 이름은 '빵'으로) → 파일
// 파일 이름의 문장과 녹음용 문장을 글자로 맞춰 보고, 어긋나면 알려 줌.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const APP = path.join(ROOT, 'app');
const SETS = [{ dir: '숫자마을-빵집-문제', id: 'common-num-bake-q', out: 'bake-q', name: 'COMMON_BAKE_Q' },
  // 퍼즐 탑은 화면의 '?'를 '물음표'로 읽으므로(think.ts thinkSay) 녹음용 문장으로 찾음
  { dir: '퍼즐탑문제', id: 'common-num-puzzle-q', out: 'puzzle-q', name: 'COMMON_PUZZLE_Q', byRead: true }];
// KEEP=1: 이미 만든 파일은 두고 새 파일만 만듦 (기존 녹음을 바꿨으면 KEEP 없이)
const KEEP = !!process.env.KEEP;
const norm = (s) => s.normalize('NFC').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
/** 화면 문장 → 찾는 글자: 고른 빵 이름은 '빵'으로 (앱 voice/common.ts 와 같게) */
const keyOf = (s) => norm(s.replace(/식빵/g, '빵'));

// csv
const csv = fs.readFileSync(path.join(ROOT, '말/대본/공통/목록.csv'), 'utf8').replace(/^\uFEFF/, '');
const rows = [];
for (const line of csv.split(/\r?\n/).slice(1)) {
  if (!line) continue;
  const c = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { c.push(cur); cur = ''; } else cur += ch;
  }
  c.push(cur);
  rows.push({ id: c[0], screen: c[4], read: c[5] });
}

// 64kbps 모노로 줄이기 (make-num-voice.mjs 와 같은 도구)
let conv = null;
try {
  const dir = process.env.MP3TOOL || path.join(process.env.TEMP || '', 'claude/s/155249710016/scratchpad/mp3tool');
  const req = (m) => import(pathToFileURL(path.join(dir, 'node_modules', m, m.includes('lamejs') ? 'dist/lamejs.js' : 'index.js')).href);
  const [{ MPEGDecoder }, { Mp3Encoder }] = await Promise.all([req('mpg123-decoder'), req('@breezystack/lamejs')]);
  conv = async (src, dst) => {
    const dec = new MPEGDecoder(); await dec.ready;
    const r = dec.decode(new Uint8Array(fs.readFileSync(src))); dec.free();
    const x = r.channelData[0], pcm = new Int16Array(x.length);
    for (let i = 0; i < x.length; i++) pcm[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767)));
    const enc = new Mp3Encoder(1, r.sampleRate, 64), out = [];
    for (let i = 0; i < pcm.length; i += 1152) { const m = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (m.length) out.push(Buffer.from(m)); }
    const e = enc.flush(); if (e.length) out.push(Buffer.from(e));
    fs.writeFileSync(dst, Buffer.concat(out));
  };
} catch { console.log('(압축 도구 없음: 그대로 복사)'); }

const OUT = path.join(APP, 'public/voice/common');
if (!KEEP) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
let problems = 0;
const tables = [];
for (const S of SETS) {
  const d = path.join(ROOT, '말', S.dir);
  const want = rows.filter((r) => r.id.startsWith(S.id + '-'));
  const map = {};
  if (fs.existsSync(d)) {
    const files = fs.readdirSync(d).map((n) => ({ n, m: n.normalize('NFC').match(/^audio_(\d+)_(.*)\.mp3$/) })).filter((x) => x.m)
      .map((x) => ({ n: x.n, i: Number(x.m[1]), t: x.m[2] })).sort((a, b) => a.i - b.i);
    if (files.length !== want.length) { console.log(`[${S.dir}] 녹음 ${files.length}개, 대본 ${want.length}줄`); problems++; }
    for (const [i, r] of want.entries()) {
      const f = files[i];
      if (!f || norm(f.t) !== norm(r.read)) { console.log(`[${S.dir}] 안 맞음 ${r.id}: ${r.read} ↔ ${f ? f.n : '없음'}`); problems++; continue; }
      const name = `${S.out}${String(i + 1).padStart(3, '0')}.mp3`;
      if (!KEEP || !fs.existsSync(path.join(OUT, name))) await (conv ? conv(path.join(d, f.n), path.join(OUT, name)) : fs.copyFileSync(path.join(d, f.n), path.join(OUT, name)));
      map[S.byRead ? norm(r.read) : keyOf(r.screen)] = name;
    }
    console.log(`[${S.dir}] ${Object.keys(map).length}/${want.length}줄 맞춤`);
  }
  tables.push(`/** ${S.dir} */\nexport const ${S.name}: Record<string, string> = {\n${Object.entries(map).map(([k, v]) => `  ${JSON.stringify(k)}: '${v}',`).join('\n')}\n};`);
}
fs.writeFileSync(path.join(APP, 'src/voice/commonLines.ts'), `// tools/make-common-voice.mjs가 만든 파일 (고치지 말고 다시 만들기)
// 공통 목소리: 화면 문장(공백·문장부호 뺌, 빵 이름은 '빵') → public/voice/common/<파일>
${tables.join('\n')}
`);
console.log('문제', problems);
