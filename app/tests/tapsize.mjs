// Lists tappable things smaller than 64x64 (in design points) on each screen.
import { chromium } from 'playwright-core';
const mode = process.argv[2] || 'tablet';
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const routes = ['OnboardingBg', 'Home', 'Subject', 'SubjectThink', 'ProblemOp', 'ProblemThink', 'BakeClear', 'BreadShelf', 'PuzzleBook'];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: vp });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForTimeout(1200);
// make a profile so every screen opens
await page.evaluate(async () => {
  const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r));
  const db = req.result; const tx = db.transaction('keyval', 'readwrite');
  tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1');
  await new Promise((r) => (tx.oncomplete = r));
});
for (const r of routes) {
  await page.goto('http://localhost:4173/#/' + r); await page.reload(); await page.waitForTimeout(1500);
  const small = await page.evaluate(() => {
    const st = document.querySelector('.stage'); const k = st.getBoundingClientRect().width / st.offsetWidth;
    const out = [];
    for (const el of document.querySelectorAll('button, [role=button], a[href], input, .vpick')) {
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.getAttribute('aria-hidden') === 'true') continue;
      const rc = el.getBoundingClientRect(); if (!rc.width) continue;
      const w = rc.width / k, h = rc.height / k;
      if (w < 64 || h < 64) out.push(`${(el.getAttribute('aria-label') || el.textContent || el.className.baseVal || el.className || el.tagName).toString().trim().slice(0, 18)} ${Math.round(w)}x${Math.round(h)}`);
    }
    return out;
  });
  console.log(r.padEnd(13), small.length ? small.join(' | ') : 'OK');
}
await b.close();
