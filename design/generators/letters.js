const INKC = '#1F2A44';
const eye = (x, y, r = 2.3) => `<g class="jeye"><circle cx="${x}" cy="${y}" r="${r}" fill="${INKC}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#FFFFFF"/></g>`;
const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.3" fill="#FF8FA3" opacity=".85"/>`;
const smile = (x, y, w = 2.6) => `<path d="M${x - w} ${y} Q${x} ${y + w * 1.1} ${x + w} ${y}" stroke="${INKC}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
const st = (d, c, w = 17, cw = 11.5) => `<path d="${d}" stroke="${INKC}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${cw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const face = (x1, x2, y, my, ck = true) => eye(x1, y) + eye(x2, y) + smile((x1 + x2) / 2, my) + (ck ? cheek(x1 - 3.5, y + 3) + cheek(x2 + 3.5, y + 3) : '');
const G = '#1E9E7A', Y = '#FFC845', C = '#FF8A6B', B = '#3A6FE0', P = '#8E57C8', R = '#E8573A', S = '#A6D84A';
const LETTERS = {
  ko: [
    st('M8 10 H31 V41', G) + face(15, 23, 9.5, 12),
    st('M9 7 V38 H32', Y) + eye(18, 36.5) + eye(26, 36.5) + smile(22, 39) + cheek(14.5, 39.5),
    st('M32 8 H9 V40 H32', C) + face(17, 25, 7.5, 10),
  ],
  ma: [
    st('M13 13 L21 6 V42', R) + eye(18.6, 20) + eye(23.4, 20, 2.1) + smile(21, 25, 2.2),
    st('M9 14 C9 2 32 2 32 14 C32 25 10 31 9 41 H32', Y) + face(18, 25, 40.5, 43),
    st('M9 7 H30 L19 20 C29 19 33 25 33 31 C33 43 17 45 9 38', B) + face(16, 23, 6.5, 9),
  ],
  en: [
    st('M7 43 L20 6 L33 43 M12.5 30 H27.5', B) + eye(17.6, 14.5, 2) + eye(22.4, 14.5, 2) + smile(20, 18.2, 1.9),
    st('M10 6 V42 M10 6 H19 C31 6 31 23 19 23 H10 M19 23 C34 23 34 42 19 42 H10', G) + eye(14.6, 22) + eye(21.2, 22) + smile(17.9, 25, 2.2),
    st('M32 12 C26 3 9 4 9 24 C9 44 26 45 32 36', Y) + eye(15.5, 7.6) + eye(22.5, 6.6) + smile(19, 10.4, 2.2),
  ],
  ha: [
    // 年
    st('M13 4 L8 13 M10 11 H33 M11 21 H31 M5 32 H35 M21 11 V45 M11 21 V32', B, 13, 8) + eye(14, 31.6, 2) + eye(28, 31.6, 2) + smile(21, 34.4, 2.2),
    // 月
    st('M11 5 V34 C11 40 9 43 5 45 M11 5 H31 V45 L26 43 M11 19 H31 M11 31 H31', S, 13, 8) + eye(17, 18.6, 2) + eye(25, 18.6, 2),
    // 日
    st('M9 5 V44 M9 5 H31 V44 M9 24.5 H31 M9 44 H31', C, 13, 8) + eye(16, 24.2, 2) + eye(24, 24.2, 2),
  ],
};
module.exports = { LETTERS };
