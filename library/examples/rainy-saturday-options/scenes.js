// Pictures for "A rainy Saturday with kids: three plans": RAIN ON THE WINDOW. Every picture is seen through a rain-streaked
// window pane (drops run down as an ambient loop), drawn as flat gouache-like shapes: warm lamp light against cool rain.
// Palette: rain blue-grey, lamp yellow, wellington red, leaf green, and one deep ink navy.
// Contents: hero window, three header pictures, three emblems, nineteen little pictures (one per stop of a plan), the day
// pictures (a day-arc from 9 to 6 in a wide and a tall form; the plan's stops are beads that appear in order), rain gauges.
import { mv, appear, loop, drawOn, svg } from '../../kit/scene.js';

export const P = { rain: '#7C98AD', rainLt: '#DDE8EF', rainMd: '#B7C9D6', rainDk: '#3F5A72', lamp: '#F2B93B', lampLt: '#FBE3A1', red: '#C9433B', leaf: '#5C9B58', navy: '#1B2A45', cream: '#FFF8E6', wood: '#A9774A', tan: '#D9A862', sky: '#CFDCE5' };
const { rain, rainLt, rainMd, rainDk, lamp, lampLt, red, leaf, navy, cream, wood, tan, sky } = P;
const f = (n) => +(+n).toFixed(1);
const R = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const FONT = "'Fraunces', 'Nunito Sans', system-ui, sans-serif";
const T = (x, y, t, size = 30, c = navy, anchor = 'middle', w = 800) => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${anchor}">${t}</text>`;

// ---- the pane: a window frame, glass, rain (static streaks + drops that run down) ----------------------------------------------
function drops(gx, gy, gw, gh, seed, n, runs) {
  const r = R(seed); let st = '', rn = '';
  for (let i = 0; i < n; i++) {
    const x = gx + 20 + r() * (gw - 40), y = gy + 8 + r() * gh * 0.72, len = 16 + r() * 52, w = 1.5 + r() * 1.8;
    st += `<path d="M${f(x)} ${f(y)} q${f((r() - 0.5) * 7)} ${f(len / 2)} ${f((r() - 0.5) * 4)} ${f(len)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${f(w)}" stroke-linecap="round"/><ellipse cx="${f(x)}" cy="${f(y + len)}" rx="${f(w * 1.4)}" ry="${f(w * 1.9)}" fill="#fff" fill-opacity=".55"/>`;
  }
  for (let i = 0; i < runs; i++) {
    const x = gx + 24 + r() * (gw - 48), y0 = r() * gh * 0.55, d = -r() * 6, du = 4.5 + r() * 4.5;
    rn += `<g class="lp run" style="--run:${f(gh)}px;animation-delay:${f(d)}s;animation-duration:${f(du)}s"><path d="M${f(x)} ${f(gy + y0 - 12)} v26" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${f(x)}" cy="${f(gy + y0 + 18)}" rx="5" ry="7" fill="#fff" fill-opacity=".8"/><ellipse cx="${f(x - 1.6)}" cy="${f(gy + y0 + 15)}" rx="1.6" ry="2.4" fill="#fff"/></g>`;
  }
  return st + rn;
}
export function pane(uid, W, H, inner, o = {}) {
  const m = o.m ?? 26, sill = o.sill ?? 34, gx = m, gy = m, gw = W - 2 * m, gh = H - m - sill - 6;
  return `<defs><clipPath id="${uid}c"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="12"/></clipPath>
<linearGradient id="${uid}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${rainLt}" stop-opacity=".4"/></linearGradient></defs>
<rect x="0" y="0" width="${W}" height="${H}" rx="26" fill="#EAE2D0"/><rect x="${gx - 8}" y="${gy - 8}" width="${gw + 16}" height="${gh + 16}" rx="18" fill="#B9AE96"/>
<g clip-path="url(#${uid}c)">${inner}<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${rainDk}" opacity=".09"/><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="url(#${uid}f)"/>${drops(gx, gy, gw, gh, o.seed || 3, o.n ?? 26, o.run ?? 9)}</g>
<rect x="${m - 14}" y="${H - sill - 6}" width="${W - 2 * m + 28}" height="${sill + 6}" rx="12" fill="#CDBFA2"/><rect x="${m - 14}" y="${H - sill - 6}" width="${W - 2 * m + 28}" height="7" rx="3" fill="${lampLt}" opacity=".85"/>`;
}
const svgOf = (W, H, inner, label, cls = '') => svg(W, H, inner, label).replace('<svg ', `<svg ${cls ? `class="${cls}" ` : ''}`);

// ---- little pictures, one per stop (local box 160 × 110) ------------------------------------------------------------------------
const M = {
  // Plan 1
  pancakes: () => `<ellipse cx="80" cy="90" rx="64" ry="13" fill="${rainMd}"/><ellipse cx="80" cy="86" rx="52" ry="9" fill="#fff"/>
<rect x="38" y="62" width="84" height="18" rx="9" fill="#D3974A"/><rect x="42" y="48" width="76" height="17" rx="8" fill="#E6B068"/><rect x="46" y="35" width="68" height="16" rx="8" fill="#D3974A"/>
<rect x="66" y="26" width="26" height="12" rx="3" fill="${lamp}"/><path d="M52 52 q-4 15 2 25 M108 53 q4 13 -1 23" stroke="#A04F1D" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  fort: () => `<rect x="20" y="62" width="10" height="38" rx="3" fill="${wood}"/><rect x="130" y="62" width="10" height="38" rx="3" fill="${wood}"/><rect x="12" y="98" width="136" height="7" rx="3" fill="${rainDk}" opacity=".5"/>
<polygon points="16,98 80,14 144,98" fill="${red}"/><polygon points="80,14 144,98 104,98" fill="${leaf}"/><polygon points="16,98 80,14 52,98" fill="${lamp}"/><polygon points="52,98 80,48 104,98" fill="${rain}"/>
<path d="M62 98 v-26 q18 -16 36 0 v26z" fill="${navy}"/><circle cx="26" cy="66" r="5" fill="${cream}"/><circle cx="134" cy="66" r="5" fill="${cream}"/>`,
  picnic: () => `<polygon points="14,98 146,98 128,64 32,64" fill="${red}"/><g fill="${cream}"><rect x="40" y="64" width="16" height="17"/><rect x="72" y="64" width="16" height="17"/><rect x="104" y="64" width="16" height="17"/><rect x="24" y="81" width="16" height="17"/><rect x="56" y="81" width="16" height="17"/><rect x="88" y="81" width="16" height="17"/><rect x="120" y="81" width="16" height="17"/></g>
<rect x="20" y="30" width="46" height="34" rx="6" fill="${wood}"/><path d="M30 30 q13 -26 26 0" fill="none" stroke="${wood}" stroke-width="6"/><rect x="82" y="26" width="20" height="38" rx="6" fill="${rain}"/><rect x="84" y="20" width="16" height="9" rx="3" fill="${navy}"/>
<circle cx="122" cy="52" r="12" fill="${red}"/><path d="M122 40 q6 -8 11 -6" stroke="${leaf}" stroke-width="4" fill="none"/>`,
  quiet: () => `<path d="M80 38 q-32 -14 -62 0 v52 q30 -14 62 0z" fill="${cream}" stroke="${navy}" stroke-width="3" stroke-linejoin="round"/><path d="M80 38 q32 -14 62 0 v52 q-30 -14 -62 0z" fill="#FFF1C9" stroke="${navy}" stroke-width="3" stroke-linejoin="round"/>
<path d="M30 52 q22 -8 40 0 M30 64 q22 -8 40 0 M90 52 q22 -8 40 0 M90 64 q22 -8 40 0" stroke="${rain}" stroke-width="3" fill="none"/>
<rect x="104" y="6" width="30" height="26" rx="5" fill="${red}"/><path d="M134 12 q12 0 12 9 t-12 9" fill="none" stroke="${red}" stroke-width="5"/><g class="lp drift" style="animation-duration:5s"><path d="M112 0 q-6 -6 0 -10 M124 0 q-6 -6 0 -10" stroke="${rainMd}" stroke-width="3" fill="none"/></g>`,
  hunt: () => `<path d="M24 14 l112 6 -8 82 -104 -4z" fill="#F0D79B"/><path d="M24 14 l112 6 -8 82 -104 -4z" fill="none" stroke="${wood}" stroke-width="3"/>
<path d="M40 82 q16 -40 36 -22 t40 -34" fill="none" stroke="${navy}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><path d="M108 22 l22 22 M130 22 l-22 22" stroke="${red}" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="82" r="6" fill="${leaf}"/>`,
  film: () => `<rect x="14" y="10" width="132" height="70" rx="8" fill="${navy}"/><polygon points="68,30 68,60 96,45" fill="${lamp}"/><rect x="60" y="82" width="40" height="8" rx="3" fill="${rainDk}"/>
<path d="M104 96 l6 -32 h32 l6 32z" fill="${red}"/><path d="M114 96 l3 -32 M126 96 v-32 M138 96 l-3 -32" stroke="${cream}" stroke-width="5"/><g fill="${cream}"><circle cx="112" cy="60" r="7"/><circle cx="125" cy="55" r="8"/><circle cx="139" cy="60" r="7"/></g>`,
  // Plan 2
  puddle: () => `<ellipse cx="80" cy="82" rx="64" ry="18" fill="${rain}"/><ellipse cx="80" cy="82" rx="42" ry="10" fill="${rainLt}"/>
<g class="lp ripple" style="transform-origin:80px 82px;animation-duration:3s"><ellipse cx="80" cy="82" rx="30" ry="7" fill="none" stroke="#fff" stroke-width="3"/></g>
<path d="M44 14 h18 v38 q6 6 16 8 v14 h-34z" fill="${red}"/><path d="M94 22 h18 v32 q6 6 16 8 v14 h-34z" fill="${red}"/><rect x="44" y="14" width="18" height="7" fill="${navy}" opacity=".35"/><rect x="94" y="22" width="18" height="7" fill="${navy}" opacity=".35"/>`,
  library: () => `<polygon points="14,38 80,6 146,38" fill="${rainDk}"/><rect x="22" y="38" width="116" height="8" fill="${rain}"/><g fill="${rainLt}"><rect x="30" y="46" width="14" height="42"/><rect x="58" y="46" width="14" height="42"/><rect x="88" y="46" width="14" height="42"/><rect x="116" y="46" width="14" height="42"/></g>
<rect x="14" y="88" width="132" height="8" fill="${rain}"/><rect x="6" y="96" width="148" height="9" fill="${rainDk}"/><rect x="76" y="62" width="16" height="26" rx="8" fill="${lamp}"/>`,
  cafe: () => `<ellipse cx="80" cy="90" rx="62" ry="12" fill="${rainMd}"/><path d="M40 40 h72 q0 44 -36 44 t-36 -44z" fill="${red}"/><ellipse cx="76" cy="40" rx="36" ry="8" fill="#6D3A22"/><path d="M112 48 q22 0 22 16 t-22 14" fill="none" stroke="${red}" stroke-width="7"/>
<g class="lp drift" style="animation-duration:5s"><path d="M62 28 q-8 -8 0 -16 M82 28 q-8 -8 0 -16 M100 28 q-8 -8 0 -16" stroke="${rain}" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`,
  museum: () => `<rect x="14" y="8" width="132" height="92" rx="4" fill="${wood}"/><rect x="24" y="18" width="112" height="72" fill="${rainLt}"/>
<path d="M62 30 h36 q4 12 -4 22 q14 14 6 30 h-44 q-8 -16 6 -30 q-8 -10 -4 -22z" fill="${tan}"/><path d="M62 30 h36" stroke="${navy}" stroke-width="4"/><path d="M62 52 h28 M58 68 h40" stroke="${red}" stroke-width="4"/>`,
  bus: () => `<rect x="10" y="24" width="140" height="58" rx="12" fill="${red}"/><g fill="${lampLt}"><rect x="22" y="34" width="22" height="22" rx="3"/><rect x="52" y="34" width="22" height="22" rx="3"/><rect x="82" y="34" width="22" height="22" rx="3"/><rect x="112" y="34" width="28" height="30" rx="3"/></g>
<rect x="10" y="68" width="140" height="6" fill="${navy}" opacity=".3"/><circle cx="42" cy="86" r="12" fill="${navy}"/><circle cx="118" cy="86" r="12" fill="${navy}"/><circle cx="42" cy="86" r="5" fill="${rainMd}"/><circle cx="118" cy="86" r="5" fill="${rainMd}"/>`,
  draw: () => `<rect x="16" y="10" width="102" height="86" rx="5" fill="${cream}"/><rect x="16" y="10" width="102" height="86" rx="5" fill="none" stroke="${rain}" stroke-width="3"/>
<polygon points="40,70 66,38 92,70" fill="${rain}"/><rect x="48" y="70" width="36" height="20" fill="${tan}"/><circle cx="98" cy="30" r="9" fill="${lamp}"/>
<g stroke-linecap="round" stroke-width="9"><path d="M128 18 l14 70" stroke="${red}"/><path d="M138 14 l10 74" stroke="${leaf}"/><path d="M120 24 l6 66" stroke="${lamp}"/></g>`,
  // Plan 3
  slow: () => `<path d="M24 56 h112 q0 40 -56 40 t-56 -40z" fill="${rain}"/><ellipse cx="80" cy="56" rx="56" ry="10" fill="${cream}"/><circle cx="64" cy="54" r="6" fill="${red}"/><circle cx="82" cy="52" r="6" fill="${red}"/><circle cx="98" cy="55" r="5" fill="${leaf}"/>
<path d="M112 22 l-18 36" stroke="${navy}" stroke-width="5" stroke-linecap="round"/><ellipse cx="116" cy="18" rx="8" ry="6" transform="rotate(-24 116 18)" fill="${navy}"/><circle cx="26" cy="22" r="12" fill="${lamp}"/>`,
  travel: () => `<path d="M14 72 q4 -22 28 -24 l16 -18 h46 l22 20 q18 2 20 22 v12 h-132z" fill="${red}"/><polygon points="62,34 104,34 120,52 52,52" fill="${lampLt}"/><circle cx="42" cy="86" r="13" fill="${navy}"/><circle cx="122" cy="86" r="13" fill="${navy}"/><circle cx="42" cy="86" r="5" fill="${rainMd}"/><circle cx="122" cy="86" r="5" fill="${rainMd}"/>
<g class="lp drift" style="animation-duration:6s"><path d="M10 18 h24 M26 8 h30 M4 32 h22" stroke="${rainMd}" stroke-width="4" stroke-linecap="round"/></g>`,
  slide: () => `<rect x="20" y="10" width="14" height="92" fill="${navy}"/><rect x="12" y="10" width="30" height="8" rx="3" fill="${navy}"/>
<path d="M34 24 q60 4 56 30 t30 22" fill="none" stroke="${red}" stroke-width="22" stroke-linecap="round"/><path d="M34 24 q60 4 56 30 t30 22" fill="none" stroke="${lamp}" stroke-width="6" stroke-linecap="round" opacity=".9"/>
<ellipse cx="116" cy="94" rx="40" ry="8" fill="${rain}"/><g class="lp pulse" style="transform-origin:130px 80px"><circle cx="128" cy="78" r="9" fill="${rainLt}"/><circle cx="144" cy="70" r="6" fill="${rainLt}"/><circle cx="116" cy="68" r="5" fill="${rainLt}"/><circle cx="138" cy="88" r="5" fill="${rainLt}"/></g>`,
  lunch: () => `<rect x="12" y="74" width="136" height="20" rx="8" fill="${rainDk}"/><ellipse cx="62" cy="68" rx="40" ry="9" fill="${tan}"/><ellipse cx="62" cy="56" rx="40" ry="14" fill="#E0A55A"/><rect x="24" y="40" width="76" height="9" rx="4" fill="${leaf}"/><ellipse cx="62" cy="38" rx="38" ry="12" fill="#E6B068"/>
<path d="M112 38 h28 l-4 36 h-20z" fill="${red}"/><rect x="108" y="32" width="36" height="8" rx="3" fill="${cream}"/><rect x="124" y="14" width="5" height="22" fill="${navy}"/>`,
  wind: () => `<rect x="14" y="14" width="132" height="86" rx="4" fill="${wood}"/><rect x="20" y="20" width="120" height="34" fill="${rainLt}"/><rect x="20" y="62" width="120" height="32" fill="${rainLt}"/>
<g><rect x="26" y="26" width="10" height="28" fill="${red}"/><rect x="38" y="30" width="9" height="24" fill="${leaf}"/><rect x="49" y="24" width="12" height="30" fill="${lamp}"/><rect x="63" y="28" width="9" height="26" fill="${rain}"/><rect x="74" y="32" width="12" height="22" fill="${navy}"/><rect x="26" y="68" width="14" height="26" fill="${leaf}"/><rect x="42" y="64" width="10" height="30" fill="${red}"/><rect x="54" y="70" width="12" height="24" fill="${rain}"/></g>
<path d="M98 78 h26 q0 18 -13 18 t-13 -18z" fill="${red}"/><path d="M124 82 q9 0 9 6 t-9 5" fill="none" stroke="${red}" stroke-width="4"/>`,
  home: () => `<polygon points="14,52 80,8 146,52" fill="${red}"/><rect x="26" y="50" width="108" height="50" fill="${rainLt}"/><rect x="38" y="62" width="30" height="26" rx="3" fill="${lamp}"/><rect x="92" y="62" width="28" height="38" rx="3" fill="${navy}"/>
<g class="lp bob" style="animation-duration:3.4s"><text x="108" y="30" font-family="${FONT}" font-size="26" font-weight="800" fill="${navy}">z</text><text x="124" y="18" font-family="${FONT}" font-size="20" font-weight="800" fill="${navy}">z</text></g>`,
  dinner: () => `<path d="M14 54 h132 q0 38 -44 38 h-44 q-44 0 -44 -38z" fill="${rain}"/><rect x="26" y="90" width="10" height="12" fill="${navy}"/><rect x="124" y="90" width="10" height="12" fill="${navy}"/>
<g fill="#fff"><circle cx="38" cy="46" r="13"/><circle cx="56" cy="38" r="11"/><circle cx="92" cy="42" r="14"/><circle cx="116" cy="46" r="10"/></g><ellipse cx="80" cy="52" rx="62" ry="8" fill="${rainMd}" opacity=".6"/>
<g class="lp bob" style="animation-duration:3s"><ellipse cx="78" cy="30" rx="13" ry="10" fill="${lamp}"/><circle cx="68" cy="18" r="7" fill="${lamp}"/><polygon points="58,16 48,19 58,22" fill="${red}"/></g>`,
};

// ---- the day pictures ---------------------------------------------------------------------------------------------------------------
function cardAt(x, y, key, time, a, b, origin) {
  return mv(`<g transform="translate(${f(x)} ${f(y)})"><rect x="0" y="0" width="170" height="152" rx="16" fill="#FFFBEF" stroke="${navy}" stroke-width="3.5"/><g transform="translate(5 6)">${M[key]()}</g>${T(85, 140, time, 28)}</g>`, a, b, { s: 0.25, o: 0 }, {}, { origin });
}
export function slots(n) { const A = 0.1, S = 0.8 / n; return Array.from({ length: n }, (_, k) => [A + k * S, A + k * S + 0.12]); }
function dayWide(uid, stops, ends) {
  const W = 1200, H = 720, n = stops.length, P0 = [110, 410], C0 = [600, 210], P2 = [1090, 410];
  const pt = (t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C0[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C0[1] + t * t * P2[1]];
  const sl = slots(n);
  let g = `<rect x="26" y="26" width="1148" height="640" fill="${sky}"/><g class="lp drift" style="animation-duration:14s"><path d="M120 110 q30 -40 70 -14 q30 -30 66 0 q36 -2 36 24 h-190z" fill="#E8EFF4"/><path d="M820 70 q26 -34 62 -12 q28 -22 56 2 q32 0 32 20 h-168z" fill="#E8EFF4"/></g>
<ellipse cx="600" cy="330" rx="470" ry="260" fill="${lampLt}" opacity=".28"/>`;
  const arc = `<path d="M${P0[0]} ${P0[1]} Q${C0[0]} ${C0[1]} ${P2[0]} ${P2[1]}" fill="none" stroke="${lamp}" stroke-width="12" stroke-linecap="round"/>`;
  g += drawOn(`<path d="M${P0[0]} ${P0[1]} Q${C0[0]} ${C0[1]} ${P2[0]} ${P2[1]}" fill="none" stroke="${navy}" stroke-opacity=".18" stroke-width="20" stroke-linecap="round"/>`, 0.04, 0.9) + drawOn(arc, 0.05, 0.9);
  stops.forEach((s, k) => {
    const [bx, by] = pt((k + 0.5) / n), up = k % 2 === 0, cy = up ? by - 64 - 152 : by + 64, [a, b] = sl[k];
    const stemY = up ? by - 64 : by + 64;
    g += mv(`<path d="M${f(bx)} ${f(by)} L${f(bx)} ${f(stemY)}" stroke="${navy}" stroke-width="4" fill="none"/>`, a, b - 0.02, { o: 0 }, {});
    g += cardAt(bx - 85, cy, s.mini, s.time, a, b, [bx, by]);
    g += mv(`<circle cx="${f(bx)}" cy="${f(by)}" r="30" fill="${lamp}" opacity=".3"/><circle cx="${f(bx)}" cy="${f(by)}" r="15" fill="${lamp}" stroke="${navy}" stroke-width="4.5"/>`, a, a + 0.07, { s: 0.2, o: 0 }, {}, { origin: [bx, by] });
  });
  g += T(52, 648, ends[0], 26, navy, 'start', 700) + T(1148, 648, ends[1], 26, navy, 'end', 700);
  return svgOf(W, H, pane(uid + 'w', W, H, g, { seed: 11, n: 30, run: 10 }), `The day, with its stops as beads on an arc: ${stops.map((s) => s.time).join(', ')}`, 'w');
}
function dayTall(uid, stops, ends) {
  const W = 600, H = 1000, n = stops.length, sl = slots(n);
  const xAt = (y) => 300 + 38 * Math.sin(((y - 60) / 860) * Math.PI * 3);
  let g = `<rect x="26" y="26" width="548" height="900" fill="${sky}"/><g class="lp drift" style="animation-duration:14s"><path d="M40 90 q26 -34 60 -12 q26 -22 52 2 q30 0 30 20 h-150z" fill="#E8EFF4"/></g><ellipse cx="300" cy="480" rx="270" ry="420" fill="${lampLt}" opacity=".28"/>`;
  let d = ''; for (let y = 62; y <= 910; y += 12) d += `${y === 62 ? 'M' : 'L'}${f(xAt(y))} ${y} `;
  g += drawOn(`<path d="${d}" fill="none" stroke="${navy}" stroke-opacity=".18" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`, 0.04, 0.9) + drawOn(`<path d="${d}" fill="none" stroke="${lamp}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, 0.05, 0.9);
  stops.forEach((s, k) => {
    const by = 120 + (k + 0.5) * (770 / n), bx = xAt(by), left = k % 2 === 0, cx = left ? bx - 28 - 170 : bx + 28, [a, b] = sl[k];
    g += mv(`<path d="M${f(bx)} ${f(by)} L${f(left ? cx + 170 : cx)} ${f(by)}" stroke="${navy}" stroke-width="4" fill="none"/>`, a, b - 0.02, { o: 0 }, {});
    g += cardAt(cx, by - 76, s.mini, s.time, a, b, [bx, by]);
    g += mv(`<circle cx="${f(bx)}" cy="${f(by)}" r="26" fill="${lamp}" opacity=".3"/><circle cx="${f(bx)}" cy="${f(by)}" r="14" fill="${lamp}" stroke="${navy}" stroke-width="4.5"/>`, a, a + 0.07, { s: 0.2, o: 0 }, {}, { origin: [bx, by] });
  });
  g += T(300, 54, ends[0], 26, navy, 'middle', 700) + T(300, 922, ends[1], 26, navy, 'middle', 700);
  return svgOf(W, H, pane(uid + 't', W, H, g, { seed: 17, n: 20, run: 8 }), `The day, with its stops as beads on a winding road: ${stops.map((s) => s.time).join(', ')}`, 't');
}
// the day picture of one plan: both forms; the page shows the wide one on a desktop and the tall one on a phone
export const day = (uid, stops, ends) => dayWide(uid, stops, ends) + dayTall(uid, stops, ends);
export const stop = (mini, time) => ({ mini, time });

// ---- header pictures (1200 × 340): a plan seen through the glass -----------------------------------------------------------------------
const HW = 1200, HH = 340;
const hdr = (uid, inner, label, seed) => svgOf(HW, HH, pane(uid, HW, HH, inner, { seed, n: 22, run: 8 }), label).replace('preserveAspectRatio="xMidYMid meet"', 'preserveAspectRatio="xMidYMid slice"');
export function headerFort() {
  let g = `<rect x="26" y="26" width="1148" height="290" fill="#F1D49A"/><rect x="26" y="236" width="1148" height="80" fill="#B98A58"/><path d="M26 262 H1174 M26 290 H1174" stroke="#8F663C" stroke-width="3"/>`;
  g += mv(`<circle cx="170" cy="120" r="230" fill="${lampLt}" opacity=".7"/>`, 0, 0.18, { o: 0 }, {});
  g += mv(`<rect x="60" y="150" width="210" height="96" rx="22" fill="${rain}"/><rect x="48" y="130" width="40" height="116" rx="16" fill="${rainDk}"/><rect x="250" y="130" width="40" height="116" rx="16" fill="${rainDk}"/><rect x="76" y="108" width="170" height="52" rx="20" fill="${rainMd}"/>`, 0.02, 0.2, { x: -60, o: 0 }, {});
  g += mv(`<rect x="880" y="150" width="14" height="96" fill="${wood}"/><rect x="1060" y="150" width="14" height="96" fill="${wood}"/>`, 0.05, 0.2, { o: 0 }, {});
  g += mv(`<polygon points="350,246 600,52 850,246" fill="${red}"/><polygon points="600,52 850,246 700,246" fill="${leaf}"/><polygon points="350,246 600,52 480,246" fill="${lamp}"/><polygon points="480,246 600,120 700,246" fill="${rain}"/><path d="M350 246 L600 52 L850 246" fill="none" stroke="${navy}" stroke-opacity=".35" stroke-width="4"/><path d="M552 246 v-62 q48 -50 96 0 v62z" fill="${navy}"/><circle cx="352" cy="242" r="9" fill="${cream}"/><circle cx="848" cy="242" r="9" fill="${cream}"/><rect x="574" y="150" width="52" height="18" rx="4" fill="${cream}"/>`, 0.1, 0.5, { s: 0.2, o: 0 }, {}, { origin: [600, 246] });
  g += mv(loop(`<polygon points="600,232 1000,170 1000,258" fill="${lampLt}" opacity=".7"/>`, 'pulse', { origin: [600, 232], dur: 3 }), 0.5, 0.7, { o: 0 }, {});
  g += mv(loop(`<polygon points="600,232 230,184 230,270" fill="${lampLt}" opacity=".6"/>`, 'pulse', { origin: [600, 232], dur: 3.6, delay: -1 }), 0.55, 0.75, { o: 0 }, {});
  g += mv(`<rect x="900" y="262" width="64" height="40" rx="14" fill="${red}"/><rect x="980" y="268" width="60" height="38" rx="14" fill="${leaf}"/><rect x="1060" y="262" width="66" height="40" rx="14" fill="${lamp}"/><rect x="330" y="270" width="60" height="38" rx="14" fill="${lamp}"/>`, 0.6, 0.85, { y: 24, o: 0 }, {});
  return hdr('h1', g, 'The blanket fort in a living room, lit by two torches, seen through a rainy window', 5);
}
export function headerWalk() {
  let g = `<rect x="26" y="26" width="1148" height="290" fill="#BFCFDA"/>`;
  g += mv(`<rect x="26" y="96" width="150" height="150" fill="${rainDk}"/><rect x="190" y="70" width="120" height="176" fill="${rain}"/><rect x="326" y="110" width="150" height="136" fill="${rainDk}"/><g fill="${lampLt}"><rect x="46" y="116" width="26" height="30"/><rect x="100" y="116" width="26" height="30"/><rect x="212" y="94" width="24" height="28"/><rect x="258" y="94" width="24" height="28"/><rect x="348" y="130" width="26" height="30"/><rect x="410" y="130" width="26" height="30"/></g>`, 0, 0.2, { o: 0 }, {});
  g += mv(`<polygon points="880,92 1010,40 1140,92" fill="${rainDk}"/><rect x="890" y="92" width="240" height="12" fill="${rain}"/><g fill="${rainLt}"><rect x="906" y="104" width="22" height="104"/><rect x="960" y="104" width="22" height="104"/><rect x="1038" y="104" width="22" height="104"/><rect x="1092" y="104" width="22" height="104"/></g><rect x="880" y="208" width="260" height="12" fill="${rain}"/><rect x="866" y="220" width="288" height="14" fill="${rainDk}"/><rect x="852" y="234" width="316" height="14" fill="${rain}"/><rect x="988" y="140" width="40" height="68" rx="20" fill="${lamp}"/>`, 0.15, 0.45, { o: 0 }, {});
  g += `<rect x="26" y="246" width="1148" height="70" fill="#8FA2B0"/>`;
  g += mv(`<ellipse cx="470" cy="286" rx="110" ry="14" fill="${rainLt}" opacity=".85"/><ellipse cx="780" cy="292" rx="90" ry="12" fill="${rainLt}" opacity=".85"/>${loop(`<ellipse cx="470" cy="286" rx="46" ry="6" fill="none" stroke="#fff" stroke-width="3"/>`, 'ripple', { origin: [470, 286], dur: 3 })}`, 0.3, 0.5, { o: 0 }, {});
  const umb = (x, c) => `<path d="M${x - 56} 168 q56 -84 112 0 q-28 -14 -56 0 q-28 -14 -56 0z" fill="${c}"/><path d="M${x} 118 V232" stroke="${navy}" stroke-width="5"/><circle cx="${x}" cy="206" r="13" fill="${navy}"/><rect x="${x - 12}" y="214" width="24" height="34" rx="9" fill="${navy}"/><rect x="${x - 16}" y="248" width="12" height="22" rx="4" fill="${red}"/><rect x="${x + 4}" y="248" width="12" height="22" rx="4" fill="${red}"/>`;
  g += mv(loop(umb(560, red), 'sway', { origin: [560, 270], dur: 4 }), 0.35, 0.55, { y: -30, o: 0 }, {});
  g += mv(loop(umb(670, lamp), 'sway', { origin: [670, 270], dur: 4.6, delay: -1 }), 0.42, 0.62, { y: -30, o: 0 }, {});
  g += mv(loop(umb(770, leaf), 'sway', { origin: [770, 270], dur: 5, delay: -2 }), 0.5, 0.7, { y: -30, o: 0 }, {});
  g += mv(loop(`<rect x="50" y="170" width="290" height="76" rx="22" fill="${red}"/><g fill="${lampLt}"><rect x="70" y="184" width="40" height="30" rx="4"/><rect x="124" y="184" width="40" height="30" rx="4"/><rect x="178" y="184" width="40" height="30" rx="4"/><rect x="232" y="184" width="40" height="30" rx="4"/></g><circle cx="110" cy="248" r="20" fill="${navy}"/><circle cx="280" cy="248" r="20" fill="${navy}"/>`, 'drift', { dur: 11 }), 0.05, 0.3, { x: -120, o: 0 }, {});
  return hdr('h2', g, 'A wet walk through town: umbrellas, puddles, a bus and the library steps, seen through a rainy window', 9);
}
export function headerOuting() {
  let g = `<rect x="26" y="26" width="1148" height="290" fill="#A9C4D8"/><rect x="26" y="236" width="1148" height="80" fill="#6FB4D8"/>`;
  g += mv(loop(`<path d="M26 252 q40 -12 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 v70 h-1200z" fill="#8CC6E4" opacity=".8"/>`, 'drift', { dur: 8 }), 0, 0.2, { o: 0 }, {});
  g += mv(`<rect x="170" y="70" width="20" height="170" fill="${navy}"/><rect x="330" y="140" width="16" height="100" fill="${navy}"/><rect x="130" y="62" width="76" height="14" rx="5" fill="${navy}"/>`, 0.02, 0.2, { y: -40, o: 0 }, {});
  g += drawOn(`<path d="M190 84 q300 -10 200 54 t210 70" fill="none" stroke="${red}" stroke-width="40" stroke-linecap="round"/>`, 0.15, 0.5) + drawOn(`<path d="M190 84 q300 -10 200 54 t210 70" fill="none" stroke="${lamp}" stroke-width="10" stroke-linecap="round"/>`, 0.2, 0.55);
  g += mv(loop(`<circle cx="610" cy="200" r="22" fill="${rainLt}"/><circle cx="650" cy="178" r="15" fill="${rainLt}"/><circle cx="572" cy="178" r="13" fill="${rainLt}"/><circle cx="632" cy="150" r="10" fill="${rainLt}"/><circle cx="676" cy="214" r="12" fill="${rainLt}"/><circle cx="560" cy="212" r="10" fill="${rainLt}"/>`, 'pulse', { origin: [612, 214], dur: 2.4 }), 0.5, 0.65, { s: 0.2, o: 0 }, {}, { origin: [612, 214] });
  g += mv(`<rect x="800" y="60" width="250" height="176" rx="10" fill="${rainDk}"/>${[[836, 96, red], [902, 82, lamp], [968, 110, leaf], [1010, 150, red], [860, 148, leaf], [930, 164, lamp], [1000, 90, rain], [880, 206, red], [960, 214, lamp]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/>`).join('')}`, 0.45, 0.75, { x: 40, o: 0 }, {});
  g += mv(`<circle cx="930" cy="120" r="9" fill="${navy}"/><rect x="922" y="128" width="16" height="26" rx="6" fill="${navy}"/><path d="M922 134 l-14 -16 M938 134 l16 -22 M926 152 l-10 18 M936 152 l12 14" stroke="${navy}" stroke-width="5" stroke-linecap="round"/>`, 0.65, 0.85, { y: 30, o: 0 }, {});
  return hdr('h3', g, 'One big outing: a pool slide with a splash and a climbing wall, seen through a rainy window', 13);
}
export function headerHero() {
  const W = 1000, H = 700;
  const lampG = `<defs><radialGradient id="hlg"><stop offset="0" stop-color="${lampLt}" stop-opacity=".9"/><stop offset="1" stop-color="${lampLt}" stop-opacity="0"/></radialGradient></defs>`;
  let g = lampG + `<rect x="26" y="26" width="948" height="620" fill="#9FB3C2"/>`;
  // pane 1: the fort, lamp-lit
  g += `<rect x="26" y="26" width="308" height="602" fill="#F1D49A"/><rect x="26" y="470" width="308" height="158" fill="#B98A58"/><path d="M26 520 H334 M26 575 H334" stroke="#8F663C" stroke-width="3"/>`;
  g += mv(`<polygon points="70,490 180,170 290,490" fill="${red}"/><polygon points="180,170 290,490 230,490" fill="${leaf}"/><polygon points="70,490 180,170 130,490" fill="${lamp}"/><polygon points="130,490 180,290 230,490" fill="${rain}"/><path d="M152 490 v-70 q28 -48 56 0 v70z" fill="${navy}"/><rect x="150" y="262" width="60" height="20" rx="4" fill="${cream}"/>`, 0.05, 0.4, { s: 0.2, o: 0 }, {}, { origin: [180, 490] });
  g += mv(loop(`<polygon points="180,470 330,420 330,520" fill="${lampLt}" opacity=".75"/>`, 'pulse', { origin: [180, 470], dur: 3 }), 0.35, 0.55, { o: 0 }, {});
  g += mv(`<rect x="50" y="540" width="70" height="40" rx="14" fill="${red}"/><rect x="250" y="548" width="66" height="40" rx="14" fill="${lamp}"/>`, 0.4, 0.6, { y: 30, o: 0 }, {});
  // pane 2: the wet walk
  g += `<rect x="350" y="26" width="300" height="602" fill="#BFCFDA"/>`;
  g += mv(`<rect x="350" y="250" width="110" height="260" fill="${rainDk}"/><rect x="470" y="200" width="90" height="310" fill="${rain}"/><rect x="570" y="290" width="80" height="220" fill="${rainDk}"/><g fill="${lampLt}"><rect x="372" y="290" width="24" height="28"/><rect x="496" y="240" width="24" height="28"/><rect x="590" y="330" width="24" height="28"/></g>`, 0.1, 0.35, { y: 50, o: 0 });
  g += `<rect x="350" y="500" width="300" height="128" fill="#8FA2B0"/><ellipse cx="500" cy="580" rx="110" ry="14" fill="${rainLt}" opacity=".85"/>${loop(`<ellipse cx="500" cy="580" rx="50" ry="6" fill="none" stroke="#fff" stroke-width="3"/>`, 'ripple', { origin: [500, 580], dur: 3 })}`;
  g += mv(loop(`<path d="M400 360 q100 -150 200 0 q-50 -26 -100 0 q-50 -26 -100 0z" fill="${red}"/><path d="M500 262 V500" stroke="${navy}" stroke-width="6"/><circle cx="500" cy="440" r="20" fill="${navy}"/><rect x="480" y="456" width="40" height="46" rx="14" fill="${navy}"/><rect x="474" y="500" width="18" height="30" rx="5" fill="${red}"/><rect x="508" y="500" width="18" height="30" rx="5" fill="${red}"/>`, 'sway', { origin: [500, 530], dur: 4 }), 0.3, 0.6, { y: -40, o: 0 });
  // pane 3: the big outing
  g += `<rect x="666" y="26" width="308" height="602" fill="#A9C4D8"/><rect x="666" y="500" width="308" height="128" fill="#6FB4D8"/>`;
  g += mv(`<rect x="700" y="150" width="20" height="350" fill="${navy}"/><rect x="684" y="140" width="60" height="14" rx="5" fill="${navy}"/>`, 0.2, 0.4, { y: -40, o: 0 });
  g += drawOn(`<path d="M718 160 q170 -20 110 100 t120 170" fill="none" stroke="${red}" stroke-width="44" stroke-linecap="round"/>`, 0.45, 0.8) + drawOn(`<path d="M718 160 q170 -20 110 100 t120 170" fill="none" stroke="${lamp}" stroke-width="11" stroke-linecap="round"/>`, 0.5, 0.85);
  g += mv(loop(`<circle cx="900" cy="470" r="30" fill="${rainLt}"/><circle cx="944" cy="436" r="18" fill="${rainLt}"/><circle cx="860" cy="436" r="16" fill="${rainLt}"/><circle cx="920" cy="400" r="11" fill="${rainLt}"/>`, 'pulse', { origin: [900, 480], dur: 2.4 }), 0.75, 0.95, { s: 0.2, o: 0 }, {}, { origin: [900, 480] });
  // mullions
  g += `<rect x="334" y="26" width="16" height="602" fill="#EAE2D0"/><rect x="650" y="26" width="16" height="602" fill="#EAE2D0"/>`;
  // a lamp on the sill, warm light spilling
  g += mv(`<circle cx="500" cy="560" r="230" fill="url(#hlg)" opacity=".55"/>`, 0, 0.3, { o: 0 }, {});
  return svgOf(W, H, pane('hh', W, H, g, { seed: 21, n: 30, run: 12, sill: 40 }), 'A rainy window with three panes: the blanket fort, a wet walk and a big outing, warm lamp light inside');
}

// ---- emblems (64 × 64) --------------------------------------------------------------------------------------------------------------
const em = (inner, label) => svg(64, 64, `<circle cx="32" cy="32" r="31" fill="${rainLt}"/>${inner}`, label).replace('<svg ', '<svg class="emb" ');
export const emblemFort = () => em(`<polygon points="10,48 32,12 54,48" fill="${red}"/><polygon points="32,12 54,48 42,48" fill="${leaf}"/><polygon points="10,48 32,12 22,48" fill="${lamp}"/><path d="M26 48 v-12 q6 -9 12 0 v12z" fill="${navy}"/>`, 'A blanket fort');
export const emblemBoot = () => em(`<path d="M22 10 h14 v26 q6 6 16 8 v10 h-30z" fill="${red}"/><rect x="22" y="10" width="14" height="6" fill="${navy}" opacity=".35"/><ellipse cx="32" cy="55" rx="22" ry="3.5" fill="${rain}"/>`, 'A wellington boot');
export const emblemSlide = () => em(`<rect x="12" y="10" width="5" height="44" fill="${navy}"/><path d="M17 16 q26 2 22 14 t12 10" fill="none" stroke="${red}" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="48" r="5" fill="${rain}"/><circle cx="43" cy="52" r="3" fill="${rain}"/>`, 'A pool slide');

// ---- rain gauges for the comparison (140 × 260): a cloud rains into a tube; fuller means more ---------------------------------------
export function gauge(uid, level, label, a, b) {
  const W = 140, Hh = 260, x = 38, y = 84, w = 56, h = 164, top = y + h * (1 - level / 3);
  const cloud = `<path d="M30 62 q-18 0 -18 -14 q0 -16 20 -16 q6 -22 32 -20 q22 -2 28 18 q26 -2 26 18 q0 14 -18 14z" fill="${rainMd}"/>`;
  const dr = [48, 70, 92].map((cx, i) => `<g class="lp run" style="--run:${Math.round(h * (1 - level / 3) + 64)}px;animation-delay:${-i * 0.7}s;animation-duration:${2.4 + i * 0.5}s"><path d="M${cx} 66 v16" stroke="${rainLt}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join('');
  const inner = `<defs><clipPath id="${uid}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs>
${mv(cloud, a, a + 0.2, { y: -70, s: 0.3, o: 0 }, {})}${dr}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" fill-opacity=".14" stroke="${rainLt}" stroke-width="4"/>
<g clip-path="url(#${uid})">${mv(`<rect x="${x}" y="${f(top)}" width="${w}" height="${h}" fill="${rain}"/><rect x="${x}" y="${f(top)}" width="${w}" height="8" fill="${rainLt}" opacity=".8"/>`, a + 0.05, b, { y: h * (level / 3) + 8 }, {})}</g>
<path d="M${x + w} ${y + h / 3} h14 M${x + w} ${y + (2 * h) / 3} h14" stroke="${rainLt}" stroke-width="4" stroke-linecap="round"/>`;
  return svg(W, Hh, inner, label).replace('<svg ', '<svg class="gau" ');
}
