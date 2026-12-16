// ================= 보상: 빵 친구 (레벨 통과 + 진열장) =================
const fc = (x, y, k) => `<circle cx="${r(x - 11 * k)}" cy="${r(y)}" r="${r(4.2 * k)}" fill="${INK}"/><circle cx="${r(x - 9.8 * k)}" cy="${r(y - 1.6 * k)}" r="${r(1.5 * k)}" fill="#fff"/><circle cx="${r(x + 11 * k)}" cy="${r(y)}" r="${r(4.2 * k)}" fill="${INK}"/><circle cx="${r(x + 12.2 * k)}" cy="${r(y - 1.6 * k)}" r="${r(1.5 * k)}" fill="#fff"/><path d="M${r(x - 5 * k)} ${r(y + 8 * k)} Q${r(x)} ${r(y + 13.5 * k)} ${r(x + 5 * k)} ${r(y + 8 * k)}" fill="none" stroke="${INK}" stroke-width="${r(2.8 * k)}" stroke-linecap="round"/><ellipse cx="${r(x - 19 * k)}" cy="${r(y + 9 * k)}" rx="${r(5 * k)}" ry="${r(3 * k)}" fill="#FF8FA3" opacity=".85"/><ellipse cx="${r(x + 19 * k)}" cy="${r(y + 9 * k)}" rx="${r(5 * k)}" ry="${r(3 * k)}" fill="#FF8FA3" opacity=".85"/>`;
let uid = 0;
// bread friends: drawn at origin, bottom centre, about 100 wide
const BF = {
  sik: { name: '식빵', g: () => `<g class="still">${TO.slice(0, 0, 0.86)}</g>` },
  danpat: { name: '단팥빵', g: () => `<ellipse cx="0" cy="-40" rx="48" ry="38" fill="#C7783A" ${S()}/><ellipse cx="-16" cy="-62" rx="17" ry="7" fill="#E39A55" transform="rotate(-14 -16 -62)"/><g fill="#FFF3D6">${[[-4, -70], [8, -73], [2, -64], [14, -66]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="2.4" ry="1.4" transform="rotate(30 ${a} ${b})"/>`).join('')}</g>` + fc(0, -34, 0.9) },
  melon: { name: '멜론빵', g: () => { const id = 'ml' + uid++, d = 'M-50 -4 C-52 -80 52 -80 50 -4 Q0 5 -50 -4 Z'; let l = ''; for (let i = -4; i <= 4; i++) l += `M${i * 22 - 50} -84 L${i * 22 + 34} 4 M${i * 22 + 50} -84 L${i * 22 - 34} 4 `; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#F4E58C"/><path clip-path="url(#${id})" d="${l}" stroke="#D8C45A" stroke-width="3"/><path d="${d}" fill="none" ${S()}/><path d="M-30 -56 Q-18 -66 -4 -68" stroke="#FFFBD8" stroke-width="5" fill="none" stroke-linecap="round"/>` + fc(0, -28, 0.9); } },
  sora: { name: '소라빵', g: () => { const yT = (x) => -18 + (x + 54) * (-56 / 84), yB = (x) => -18 + (x + 54) * (12 / 84); let b = ''; [-30, -8, 14].forEach((x) => { b += `M${x} ${r(yT(x))} Q${x + 8} ${r((yT(x) + yB(x)) / 2)} ${x} ${r(yB(x))} `; }); return `<path d="M-54 -18 L30 -74 L30 -6 Z" fill="#E3A050" stroke-linejoin="round"/><path d="${b}" stroke="#C47A30" stroke-width="3.5" fill="none"/><path d="M-54 -18 L30 -74 M-54 -18 L30 -6" ${S()} fill="none"/><ellipse cx="32" cy="-40" rx="16" ry="34" fill="#E3A050" ${S()}/><ellipse cx="34" cy="-40" rx="11" ry="27" fill="#7A4A2A" ${S(2.5)}/><path d="M30 -56 Q40 -48 31 -40 Q24 -32 34 -24" stroke="#A86A42" stroke-width="3" fill="none" stroke-linecap="round"/>` + fc(-4, -38, 0.72); } },
  donut: { name: '도넛', g: () => { const ring = (R, rr) => `M${-R} -46 a${R} ${R} 0 1 0 ${2 * R} 0 a${R} ${R} 0 1 0 ${-2 * R} 0 Z M${-rr} -46 a${rr} ${rr} 0 1 1 ${2 * rr} 0 a${rr} ${rr} 0 1 1 ${-2 * rr} 0 Z`; const sp = [[-24, -70, 30, '#5BC0EB'], [-6, -80, -20, '#FFE14D'], [16, -76, 50, '#A6D84A'], [30, -60, -40, '#FFFFFF'], [-32, -50, 70, '#FFE14D'], [28, -40, 10, '#5BC0EB']]; return `<path d="${ring(44, 14)}" fill="#E7A35A" fill-rule="evenodd" ${S()}/><path d="${ring(37, 19)}" fill="#FF9EC4" fill-rule="evenodd" ${S(2.5)}/>` + sp.map(([a, b, rot, c]) => `<rect x="${a - 4}" y="${b - 1.6}" width="8" height="3.2" rx="1.6" fill="${c}" transform="rotate(${rot} ${a} ${b})"/>`).join('') + fc(0, -16, 0.62); } },
  baguette: { name: '바게트', g: () => `<g transform="rotate(-16 0 -36)"><rect x="-62" y="-54" width="124" height="36" rx="18" fill="#E2A055" ${S()}/>${[-34, -4, 26].map((x) => `<path d="M${x - 8} -44 Q${x + 2} -40 ${x + 12} -28" stroke="#F6CF8E" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>` + fc(0, -36, 0.7) },
  croissant: { name: '크루아상', g: () => { const lobe = (x, y, rx, ry, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="#E8A048" ${S()}/>`; return lobe(-48, -16, 11, 16, -58) + lobe(48, -16, 11, 16, 58) + lobe(-28, -28, 17, 23, -30) + lobe(28, -28, 17, 23, 30) + lobe(0, -36, 22, 28, 0) + `<path d="M-34 -42 Q-28 -30 -34 -16 M34 -42 Q28 -30 34 -16" stroke="#C47A30" stroke-width="3" fill="none" stroke-linecap="round"/>` + `<path d="M-12 -66 Q-4 -70 6 -68" stroke="#FFD89A" stroke-width="5" fill="none" stroke-linecap="round"/>` + fc(0, -32, 0.78); } },
  pretzel: { name: '프레첼', g: () => { const d = 'M-26 -10 C-62 -30 -54 -88 -14 -78 C8 -72 10 -46 0 -34 C-10 -46 -8 -72 14 -78 C54 -88 62 -30 26 -10 M-26 -10 L14 -42 M26 -10 L-14 -42'; return `<path d="${d}" stroke="${INK}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#C7783A" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; } },
  waffle: { name: '와플', g: () => `<rect x="-44" y="-80" width="88" height="76" rx="16" fill="#F0B35A" ${S()}/>` + [-22, 0, 22].map((x) => `<path d="M${x} -76 V-8" stroke="#C98B3A" stroke-width="3"/>`).join('') + [-60, -42, -24].map((y) => `<path d="M-40 ${y} H40" stroke="#C98B3A" stroke-width="3"/>`).join('') },
  madeleine: { name: '마들렌', g: () => `<path d="M-48 -8 C-48 -74 48 -74 48 -8 Q0 2 -48 -8 Z" fill="#F2C266" ${S()}/>` },
};
// level order: 수 세기 row, 덧셈 row, 뺄셈 row (each 5 levels)
const ROWS = [['① 수 세기', ['sik', 'danpat', 'melon', 'sora', 'donut']], ['② 덧셈', ['baguette', 'croissant', 'pretzel', 'waffle', 'madeleine']], ['③ 뺄셈', [null, null, null, null, null]]];
const GOT = { sik: '수 세기 레벨 1', danpat: '수 세기 레벨 2', melon: '수 세기 레벨 3', sora: '수 세기 레벨 4', donut: '수 세기 레벨 5', baguette: '덧셈 레벨 1', croissant: '덧셈 레벨 2' };
const SHINY = 'sik', NEW = 'croissant', OWNED = Object.keys(GOT);
const friend = (key, x, y, k) => `<g transform="translate(${r(x)} ${r(y)}) scale(${k})">${BF[key].g()}</g>`;
const silhouette = (key, x, y, k) => `<g style="filter: brightness(0); opacity: .14">${friend(key, x, y, k)}</g>`;
const shinyHalo = (x, y, rr, pad) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="url(#gold)" class="halo"/>` + [[-0.9, -0.7, 0], [0.85, -0.5, 0.4], [0.7, 0.55, 0.8], [-0.75, 0.4, 1.1]].map(([a, b, dl]) => spark(x + rr * a, y + rr * b, rr * 0.22, dl, 'spk', pad ? 2 : 1.4)).join('');
const GOLD = `<defs><radialGradient id="gold"><stop offset="0" stop-color="#FFF2A8"/><stop offset=".6" stop-color="#FFE066" stop-opacity=".6"/><stop offset="1" stop-color="#FFE066" stop-opacity="0"/></radialGradient></defs>`;
const awningBg = (W, H, aw, pad) => { let g = `<rect width="${W}" height="${H}" fill="#FFF4E2"/>`; for (let x = 0; x < W; x += (pad ? 60 : 36)) g += `<rect x="${x}" y="0" width="${pad ? 30 : 18}" height="${H}" fill="#FFE9CC" opacity=".7"/>`; const n = Math.ceil(W / (aw * 1.1)), st = W / n; for (let i = 0; i < n; i++) { const x = i * st; g += `<path d="M${r(x)} 0 H${r(x + st)} V${aw * 0.62} A${r(st / 2)} ${aw * 0.38} 0 0 1 ${r(x)} ${aw * 0.62} Z" fill="${i % 2 ? '#FFFFFF' : '#FF8FA3'}" ${S(3)}/>`; } return g; };
const sign = (sx, sy, sw, sh, sfs, txt, fill = '#FF8FA3') => `<path d="M${sx + sw * 0.25} ${sy - 18} V${sy} M${sx + sw * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${sh * 0.3}" fill="${fill}" ${S(3.5)}/><g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${TO.slice()}</g><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${sfs}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${sfs * 0.1}" paint-order="stroke">${txt}</text>`;
const pentoChef = (x, y, w, sw) => { const ph = w * 170 / 120, hk = w / 120; return `<g class="chefw" style="--sw: ${sw}px"><g class="chef"><foreignObject x="${x}" y="${y}" width="${w}" height="${ph}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(w)}</div></foreignObject><g transform="translate(${x} ${y}) scale(${hk})"><path d="M36 38 V22 C22 22 20 2 38 4 C42 -12 78 -12 82 4 C100 2 98 22 84 22 V38 Z" fill="#FFFFFF" ${S(3.5)}/><path d="M36 30 H84" stroke="${INK}" stroke-width="3"/></g></g></g>`; };
const bubble = (bx, by, bw, bh, fs, txt, pad, tail = 'left') => `<g class="bubw"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/>` + (tail === 'left' ? `<path d="M${bx + 2} ${by + bh * 0.62} L${bx - (pad ? 14 : 8)} ${by + bh * 0.8} L${bx + 6} ${by + bh * 0.36}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><rect x="${bx + 3}" y="${by + bh * 0.36}" width="8" height="${bh * 0.3}" fill="#FFFFFF"/>` : `<path d="M${bx + bw * 0.22} ${by + bh - 2} L${bx + bw * 0.14} ${by + bh + (pad ? 16 : 9)} L${bx + bw * 0.34} ${by + bh - 4}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><rect x="${bx + bw * 0.2}" y="${by + bh - 8}" width="${bw * 0.15}" height="7" fill="#FFFFFF"/>`) + `<text x="${bx + bw / 2}" y="${by + bh / 2 + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">${txt}</text></g>`;
const btn = (x, y, w, h, fs, bg, fg, label, href, cls = '') => `<a href="${href}" class="h press ${cls}" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: ${bg}; color: ${fg}; text-decoration: none; border: 3px solid ${INK}; border-radius: ${h * 0.32}px; box-shadow: 0 ${h * 0.08}px 0 ${INK}; font-size: ${fs}px">${label}</a>`;
const RCSS = `
.rays{animation:spin 18s linear infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes spin{to{transform:rotate(360deg)}}
.newf{animation:newin .7s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:50% 100%}@keyframes newin{from{transform:translateY(60%) scale(.3);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}
.newh{animation:newh 1.1s ease-in-out .7s infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes newh{0%,100%{transform:translateY(0) scale(1.04,.96)}40%{transform:translateY(-12%) scale(.97,1.04) rotate(-4deg)}60%{transform:translateY(-12%) rotate(4deg)}}
.conf{animation:conf 3.2s linear infinite}@keyframes conf{from{transform:translateY(-60px) rotate(0)}to{transform:translateY(var(--fall)) rotate(540deg)}}
.zzan{animation:pop2 .6s cubic-bezier(.3,1.8,.5,1) .5s both;transform-box:fill-box;transform-origin:50% 100%}@keyframes pop2{from{transform:scale(0) rotate(-20deg)}to{transform:scale(1) rotate(-8deg)}}
.badge{animation:badge 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes badge{0%,100%{transform:rotate(-8deg) scale(1)}50%{transform:rotate(6deg) scale(1.1)}}
.slot{cursor:pointer}.pick{opacity:0;transition:opacity .2s}.slot.on .pick{opacity:1}
.cheer2 .chefw{animation:chefyay .55s ease-in-out infinite}.cheer2 .chef{animation:none}
@media (prefers-reduced-motion: reduce){.rays,.newh,.conf,.badge,.spk{animation:none}}
`;

// ---------- 레벨 통과: 오븐에서 새 빵 친구 ----------
function bakeClear(dev) {
  const pad = dev === 'pad', W = pad ? 1180 : 844, H = pad ? 820 : 390;
  const L = pad ? { aw: 60, rib: [590, 84, 460, 72, 40], ov: [440, 430, 300, 290], fk: 1.9, pento: [96, 410, 128], bub: [70, 330, 250, 56, 24], next: [872, 300, 260, 250], b1: [64, 712, 330, 80, 32], b2: [786, 712, 330, 80, 32] }
    : { aw: 34, rib: [422, 42, 300, 44, 24], ov: [342, 236, 160, 148], fk: 0.98, pento: [56, 210, 66], bub: [24, 160, 150, 32, 14], next: [604, 96, 200, 150], b1: [24, 322, 260, 52, 20], b2: [560, 322, 260, 52, 20] };
  let g = GOLD + awningBg(W, H, L.aw, pad);
  const [ox, oy, ow, oh] = L.ov, cx = ox + ow / 2, fy = oy;
  // rays behind the new friend
  { const rc = pad ? 330 : 165; let ray = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180, b = a + 0.2; ray += `<path d="M${cx} ${fy - 95 * L.fk} L${r(cx + rc * Math.cos(a))} ${r(fy - 95 * L.fk + rc * Math.sin(a))} L${r(cx + rc * Math.cos(b))} ${r(fy - 95 * L.fk + rc * Math.sin(b))} Z" fill="#FFE7A0"/>`; } g += `<g class="rays" opacity=".75">${ray}</g><circle cx="${cx}" cy="${fy - 95 * L.fk}" r="${pad ? 150 : 76}" fill="url(#gold)"/>`; }
  // confetti
  { const CC = ['#FF8FA3', '#FFC845', '#5BC0EB', '#A6D84A', '#B79CF0'], n = pad ? 26 : 18; for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n + ((i * 37) % 23) - 11, s = pad ? 1 : 0.6; g += `<g class="conf" style="--fall: ${H + 80}px; animation-delay: -${((i * 0.53) % 3.2).toFixed(2)}s; animation-duration: ${(2.8 + (i % 5) * 0.35).toFixed(2)}s"><rect x="${r(x)}" y="0" width="${12 * s}" height="${7 * s}" rx="${2 * s}" fill="${CC[i % 5]}" stroke="${INK}" stroke-width="${1.6 * s}" transform="rotate(${i * 41} ${r(x)} 0)"/></g>`; } }
  // ribbon title
  { const [rx, ry, rw, rh, rfs] = L.rib, t = rh * 0.5; g += `<path d="M${rx - rw / 2 - t * 1.4} ${ry + t * 0.5} H${rx - rw / 2 + 8} V${ry + rh + t * 0.5} H${rx - rw / 2 - t * 1.4} L${rx - rw / 2 - t * 0.7} ${ry + rh / 2 + t * 0.5} Z" fill="#E8573A" ${S(3)}/><path d="M${rx + rw / 2 + t * 1.4} ${ry + t * 0.5} H${rx + rw / 2 - 8} V${ry + rh + t * 0.5} H${rx + rw / 2 + t * 1.4} L${rx + rw / 2 + t * 0.7} ${ry + rh / 2 + t * 0.5} Z" fill="#E8573A" ${S(3)}/><rect x="${rx - rw / 2}" y="${ry}" width="${rw}" height="${rh}" rx="${rh * 0.2}" fill="#FF8FA3" ${S(3.5)}/><text x="${rx}" y="${ry + rh * 0.7}" text-anchor="middle" font-size="${rfs}" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="${rfs * 0.1}" paint-order="stroke">덧셈 레벨 2 통과!</text>`; }
  // oven
  { const k = ow / 300; g += `<rect x="${ox + 4}" y="${oy + 7}" width="${ow}" height="${oh}" rx="${30 * k}" fill="${INK}" opacity=".18"/><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" rx="${30 * k}" fill="#FFD6DE" ${S(pad ? 4 : 3)}/>`;
    g += `<rect x="${ox}" y="${oy}" width="${ow}" height="${78 * k}" rx="${30 * k}" fill="#FF8FA3" ${S(pad ? 4 : 3)}/><rect x="${ox + 2}" y="${oy + 50 * k}" width="${ow - 4}" height="${26 * k}" fill="#FF8FA3"/><path d="M${ox} ${oy + 78 * k} H${ox + ow}" stroke="${INK}" stroke-width="${pad ? 4 : 3}"/>`;
    [0.16, 0.84].forEach((p) => { g += `<circle cx="${ox + ow * p}" cy="${oy + 39 * k}" r="${15 * k}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${ox + ow * p} ${oy + 39 * k} V${oy + 28 * k}" stroke="${INK}" stroke-width="${pad ? 3.4 : 2.4}" stroke-linecap="round"/>`; });
    const nw = 150 * k, nh = 44 * k; g += `<rect x="${cx - nw / 2}" y="${oy + 17 * k}" width="${nw}" height="${nh}" rx="${nh * 0.3}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><text x="${cx}" y="${oy + 17 * k + nh * 0.72}" text-anchor="middle" font-size="${28 * k}" class="h" fill="${INK}">크루아상</text>`;
    // open oven: glowing inside, door folded down
    const ix = ox + 34 * k, iy = oy + 100 * k, iw = ow - 68 * k, ih = 120 * k;
    g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${14 * k}" fill="#7A3B2A" ${S(pad ? 3.5 : 2.5)}/><ellipse cx="${cx}" cy="${iy + ih * 0.7}" rx="${iw * 0.42}" ry="${ih * 0.4}" fill="#FFB14A" opacity=".75" class="halo"/><path d="M${ix + 14 * k} ${iy + ih - 22 * k} H${ix + iw - 14 * k}" stroke="#D9D2C7" stroke-width="${6 * k}" stroke-linecap="round"/>`;
    g += `<path d="M${ix} ${iy + ih + 4 * k} H${ix + iw} L${ix + iw + 14 * k} ${oy + oh - 10 * k} H${ix - 14 * k} Z" fill="#FFFFFF" ${S(pad ? 3.5 : 2.5)}/><rect x="${cx - 40 * k}" y="${iy + ih + 18 * k}" width="${80 * k}" height="${12 * k}" rx="${6 * k}" fill="#B9C3CE" ${S(pad ? 2.5 : 2)}/>`;
  }
  // the new friend jumps out and lands on the oven
  g += `<g class="newf"><g class="newh">${friend(NEW, cx, fy - 2, L.fk)}</g></g>`;
  g += `<g class="zzan"><text x="${cx + 96 * L.fk}" y="${fy - 98 * L.fk}" font-size="${pad ? 56 : 28}" class="h" fill="#FFE14D" stroke="${INK}" stroke-width="${pad ? 5 : 3}" paint-order="stroke">짠!</text></g>`;
  [[-1.15, -1.1, 0], [1.2, -0.55, 0.3], [-1.3, -0.35, 0.6], [0.95, -1.5, 0.9]].forEach(([a, b, dl]) => { g += spark(cx + 80 * L.fk * a, fy + 70 * L.fk * b, pad ? 16 : 9, dl, 'spk', pad ? 2 : 1.4); });
  // pento cheers
  { const [px, py, pw] = L.pento; g += `<g class="cheer2">${pentoChef(px, py, pw, pad ? 6 : 3)}</g>`; const [bx, by, bw, bh, bfs] = L.bub; g += bubble(bx, by, bw, bh, bfs, '와! 새 빵 친구다!', pad, 'down'); }
  // next friend preview
  { const [nx, ny, nw, nh] = L.next; g += card(nx, ny, nw, nh, pad ? 24 : 14, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3);
    g += `<text x="${nx + nw / 2}" y="${ny + (pad ? 40 : 22)}" text-anchor="middle" font-size="${pad ? 24 : 14}" class="h" fill="${INK}">다음엔 누가 나올까?</text>`;
    g += `<ellipse cx="${nx + nw / 2}" cy="${ny + nh * 0.72}" rx="${nw * 0.3}" ry="${pad ? 10 : 6}" fill="#F1E4D0"/>` + silhouette('pretzel', nx + nw / 2, ny + nh * 0.72, pad ? 1.05 : 0.58);
    g += `<g class="qm"><text x="${nx + nw / 2}" y="${ny + nh * 0.6}" text-anchor="middle" font-size="${pad ? 54 : 30}" class="h" fill="#C9A27A">?</text></g>`;
    g += `<text x="${nx + nw / 2}" y="${ny + nh - (pad ? 18 : 10)}" text-anchor="middle" font-size="${pad ? 19 : 11}" fill="#7A7F8C">덧셈 레벨 3을 깨면 만나요</text>`; }
  const html = btn(...L.b1, '#FFFFFF', INK, '다음 레벨', pad ? 'ProblemOp.dc.html' : 'PhoneProblemOp.dc.html') + btn(...L.b2, '#E8573A', '#FFFFFF', '진열장에 놓기', pad ? 'BreadShelf.dc.html' : 'PhoneBreadShelf.dc.html', 'go');
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>`;
  return page('보상 · 레벨 통과 (새 빵 친구)', W, H, svg + html, `class Component extends DCLogic { renderVals() { return {}; } }`).replace('</style>', RCSS + '</style>');
}

// ---------- 빵 친구 진열장 ----------
function breadShelf(dev) {
  const pad = dev === 'pad', W = pad ? 1180 : 844, H = pad ? 820 : 390;
  const L = pad ? { aw: 60, back: [28, 74, 60], sign: [104, 72, 290, 64, 30], chip: [896, 80, 250, 56], cab: [36, 156, 836, 632], card: [896, 156, 250, 458], pento: [904, 628, 74], bub: [994, 640, 152, 48, 19], go: [896, 712, 250, 76, 28] }
    : { aw: 34, back: [14, 40, 40], sign: [62, 36, 196, 44, 20], chip: [604, 42, 226, 40], cab: [14, 92, 552, 290], card: [578, 92, 252, 214], go: [578, 318, 252, 56, 20] };
  let g = GOLD + awningBg(W, H, L.aw, pad);
  g += sign(...L.sign, '빵 친구 진열장');
  { const [x, y, w, h] = L.chip; g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.4)}/><g transform="translate(${x + h * 0.55} ${y + h * 0.86}) scale(${h / 150})">${TO.slice()}</g><text x="${x + h * 1.2}" y="${y + h * 0.66}" font-size="${h * 0.42}" class="h" fill="${INK}"><tspan fill="#E8573A">7</tspan> / 30 모았어요</text>`; }
  // cabinet
  const [cx0, cy0, cw, ch] = L.cab, fr = pad ? 18 : 10, ix = cx0 + fr, iy = cy0 + fr + (pad ? 10 : 4), iw = cw - fr * 2, ih = ch - fr * 2 - (pad ? 10 : 4), rh = ih / 3, sw = iw / 5;
  g += `<rect x="${cx0 + 3}" y="${cy0 + 6}" width="${cw}" height="${ch}" rx="${pad ? 24 : 14}" fill="${INK}" opacity=".18"/><rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="${pad ? 24 : 14}" fill="#C98B5A" ${S(pad ? 4 : 3)}/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${pad ? 12 : 8}" fill="#FFF7E8" ${S(pad ? 3 : 2.2)}/>`;
  let html = '';
  const ks = pad ? 0.92 : 0.44, plank = pad ? 34 : 18;
  ROWS.forEach(([label, keys], ri) => { const ry = iy + ri * rh, by = ry + rh - plank;
    g += `<rect x="${ix}" y="${by}" width="${iw}" height="${plank}" fill="#E2AA74" ${S(pad ? 3 : 2.2)}/>`;
    const lw = pad ? 118 : 70, lh = pad ? 30 : 18; g += `<rect x="${ix + (pad ? 10 : 6)}" y="${ry + (pad ? 10 : 5)}" width="${lw}" height="${lh}" rx="${lh / 2}" fill="#FF8FA3" ${S(pad ? 2.5 : 2)}/><text x="${ix + (pad ? 10 : 6) + lw / 2}" y="${ry + (pad ? 10 : 5) + lh * 0.72}" text-anchor="middle" font-size="${lh * 0.62}" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="${lh * 0.06}" paint-order="stroke">${label}</text>`;
    keys.forEach((key, i) => { const sx = ix + sw * i + sw / 2, own = key && OWNED.includes(key), next = key && !own;
      if (own) {
        if (key === SHINY) g += shinyHalo(sx, by - 46 * ks, 64 * ks, pad);
        g += `<g class="${key === 'sik' ? '' : 'slot'} {{cls_${key}}}"><ellipse class="pick" cx="${sx}" cy="${by - 2}" rx="${sw * 0.42}" ry="${pad ? 12 : 7}" fill="#FFE14D"/></g>`;
        g += key === NEW ? `<g class="newh">${friend(key, sx, by - 1, ks)}</g>` : friend(key, sx, by - 1, ks);
        if (key === NEW) g += `<g class="badge"><path d="${(() => { let d = ''; for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8, rr = j % 2 ? (pad ? 17 : 10) : (pad ? 25 : 14); d += (j ? 'L' : 'M') + r(sx + sw * 0.3 + rr * Math.cos(a)) + ' ' + r(ry + (pad ? 34 : 18) + rr * Math.sin(a)) + ' '; } return d + 'Z'; })()}" fill="#FFE14D" ${S(pad ? 2.5 : 1.8)}/><text x="${sx + sw * 0.3}" y="${ry + (pad ? 39 : 21)}" text-anchor="middle" font-size="${pad ? 14 : 8}" class="h" fill="#E8573A">NEW</text></g>`;
        g += `<text x="${sx}" y="${by + plank * 0.72}" text-anchor="middle" font-size="${pad ? 19 : 10}" class="h" fill="${INK}">${BF[key].name}${key === SHINY ? ' ★' : ''}</text>`;
        html += hit(sx - sw / 2, ry + (pad ? 40 : 22), sw, rh - (pad ? 40 : 22), BF[key].name, 'pick_' + key);
      } else {
        if (next) g += silhouette(key, sx, by - 1, ks);
        else g += `<rect x="${sx - sw * 0.3}" y="${by - rh * 0.56}" width="${sw * 0.6}" height="${rh * 0.5}" rx="${pad ? 14 : 8}" fill="none" stroke="#D9C2A2" stroke-width="${pad ? 3 : 2}" stroke-dasharray="${pad ? '8 6' : '5 4'}"/>`;
        g += `<text x="${sx}" y="${by - rh * (next ? 0.24 : 0.22)}" text-anchor="middle" font-size="${pad ? 40 : 20}" class="h" fill="#C9A27A">?</text><text x="${sx}" y="${by + plank * 0.72}" text-anchor="middle" font-size="${pad ? 19 : 10}" class="h" fill="#B9A58C">???</text>`;
      }
    });
  });
  // glass shine
  g += `<path d="M${ix + iw * 0.08} ${iy} L${ix + iw * 0.02} ${iy + ih} M${ix + iw * 0.56} ${iy} L${ix + iw * 0.5} ${iy + ih}" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="${pad ? 10 : 6}"/>`;
  // detail card (per selected friend)
  { const [x, y, w, h] = L.card; g += card(x, y, w, h, pad ? 24 : 14, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3);
    OWNED.forEach((key) => { const fk = pad ? 1.45 : 0.9, fy = y + (pad ? 216 : 110);
      let c = `<ellipse cx="${x + w / 2}" cy="${fy}" rx="${w * 0.32}" ry="${pad ? 12 : 7}" fill="#FFE9CC"/>`;
      if (key === SHINY) c += shinyHalo(x + w / 2, fy - 50 * fk, 66 * fk, pad);
      c += friend(key, x + w / 2, fy, fk);
      if (key === NEW) c += `<rect x="${x + w / 2 - (pad ? 52 : 34)}" y="${y + (pad ? 18 : 10)}" width="${pad ? 104 : 68}" height="${pad ? 30 : 20}" rx="${pad ? 15 : 10}" fill="#FFE14D" ${S(pad ? 2.5 : 2)}/><text x="${x + w / 2}" y="${y + (pad ? 39 : 24)}" text-anchor="middle" font-size="${pad ? 17 : 11}" class="h" fill="${INK}">새로 온 친구</text>`;
      c += `<text x="${x + w / 2}" y="${fy + (pad ? 56 : 30)}" text-anchor="middle" font-size="${pad ? 36 : 20}" class="h" fill="${INK}">${BF[key].name}</text>`;
      c += `<text x="${x + w / 2}" y="${fy + (pad ? 92 : 50)}" text-anchor="middle" font-size="${pad ? 18 : 11}" fill="#7A7F8C">${GOT[key]}에서 구웠어요</text>`;
      if (key === SHINY) c += `<text x="${x + w / 2}" y="${fy + (pad ? 124 : 68)}" text-anchor="middle" font-size="${pad ? 18 : 11}" class="h" fill="#D9930D">10문제 다 맞혀서 반짝반짝!</text>`;
      g += `<sc-if value="{{show_${key}}}" hint-placeholder-val="{{ ${key === NEW} }}"><g>${c}</g></sc-if>`; }); }
  if (pad) { const [px, py, pw] = L.pento; g += pentoChef(px, py, pw, 4); const [bx, by, bw, bh, bfs] = L.bub; g += bubble(bx, by, bw, bh, bfs, '또 구우러 가자!', pad); }
  html += btn(...L.go, '#E8573A', '#FFFFFF', '빵 구우러 가기', pad ? 'Subject.dc.html' : 'PhoneSubject.dc.html', 'go');
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>`;
  const lg = `class Component extends DCLogic {
  renderVals() {
    const sel = (this.state && this.state.sel) || '${NEW}', v = {};
    for (const k of ${JSON.stringify(OWNED)}) { v['show_' + k] = sel === k; v['cls_' + k] = sel === k ? 'slot on' : 'slot'; v['pick_' + k] = () => this.setState({ sel: k }); }
    return v;
  }
}`;
  return page('보상 · 빵 친구 진열장', W, H, svg + closeBtn(...L.back, pad ? 'Subject.dc.html' : 'PhoneSubject.dc.html') + html, lg).replace('</style>', RCSS + '</style>');
}

fs.writeFileSync(path.join(OUT, 'BakeClear.dc.html'), bakeClear('pad'));
fs.writeFileSync(path.join(OUT, 'PhoneBakeClear.dc.html'), bakeClear('phone'));
fs.writeFileSync(path.join(OUT, 'BreadShelf.dc.html'), breadShelf('pad'));
fs.writeFileSync(path.join(OUT, 'PhoneBreadShelf.dc.html'), breadShelf('phone'));
