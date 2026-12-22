import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const p = await b.newPage();
const data = fs.readFileSync(process.argv[2]).toString('base64');
const r = await p.evaluate(async (d) => {
  const bin = Uint8Array.from(atob(d), (c) => c.charCodeAt(0));
  const ctx = new OfflineAudioContext(1, 44100, 44100);
  const ab = await ctx.decodeAudioData(bin.buffer);
  const ch = ab.getChannelData(0); let first = -1, last = -1;
  for (let i = 0; i < ch.length; i++) if (Math.abs(ch[i]) > 0.02) { if (first < 0) first = i; last = i; }
  return { dur: ab.duration.toFixed(2), ch: ab.numberOfChannels, sr: ab.sampleRate, voiceStart: (first / ab.sampleRate).toFixed(2), voiceEnd: (last / ab.sampleRate).toFixed(2) };
}, data);
console.log(r); await b.close();
