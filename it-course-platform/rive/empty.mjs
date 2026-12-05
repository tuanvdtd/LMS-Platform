// Trang trống: Window (học tập của tôi), Frame (chứng chỉ), Peak (hồ sơ năng lực), Cart (giỏ hàng), Search (không tìm thấy), Mailbox (tin nhắn).
// Input `mood`: 0 diễn một lần rồi giữ tư thế cuối, 10 vào thẳng tư thế cuối.
import { lumi, tr, path, a, lin, rad, stroke } from './scenes.mjs';
import { K, ik, star, sparks, anim } from './moments.mjs';
import { artboard, faceBase, ground, both, zeroScale, GROUND, S } from './errors.mjs';

const REST = { L: { r1: 28, r2: -16 }, R: { r1: -18, r2: 28 } };
const HAND_R = ['palmR', 'thumbR'], ARM_L = ['lowerL', 'upperL', 'elbowL'], HAND_L = ['thumbL', 'palmL'];
const local = (X, GY) => ([x, y]) => [(x - X) / S, (y - GY) / S];
const split = (L, p) => ({
  take: (names) => L.shapes.filter((s) => names.some((n) => s.id === p + n)),
  without: (names) => L.shapes.filter((s) => !names.some((n) => s.id === p + n)),
});
// Đạo cụ cầm trên tay quay ngược góc tay để luôn đứng thẳng
const arm = (p, side, keys, prop) => {
  const k = (f) => keys.map(([fr, q, e]) => (e ? [fr, f(q), e] : [fr, f(q)]));
  const t = [tr(p + 'arm' + side, 'rotation', k((q) => q.r1)), tr(p + 'fore' + side, 'rotation', k((q) => q.r2))];
  if (prop) t.push(tr(prop, 'rotation', k((q) => -(q.r1 + q.r2) + (q.tilt ?? 0))));
  return t;
};
const flip = (id, prop, v0, v1, spans) =>
  tr(id, prop, [[0, v0, 'hold'], ...spans.flatMap(([f, t]) => (t === undefined ? [[f, v1, 'hold']] : [[f, v1, 'hold'], [t, v0, 'hold']]))]);
const grin = (p, spans, mouthSpans = spans) => [
  flip(p + 'eyesOpen', 'opacity', 1, 0, spans), flip(p + 'eyesHappy', 'opacity', 0, 1, spans),
  flip(p + 'mouth', 'opacity', 1, 0, mouthSpans), flip(p + 'mouthOpen', 'opacity', 0, 1, spans),
];
const FACE = (p) => ({ [`${p}eyesOpen|opacity`]: 1, [`${p}eyesHappy|opacity`]: 0, [`${p}mouthOpen|opacity`]: 0 });
const f1 = (n) => +n.toFixed(2);
function dashRect(w, h, d = 6, g = 4, cx = 0, cy = 0) {
  const segs = [];
  const run = (x0, y0, dx, dy, len) => {
    for (let s = 0; s < len; s += d + g) {
      const e = Math.min(s + d, len);
      segs.push(`M${f1(x0 + dx * s)} ${f1(y0 + dy * s)} L${f1(x0 + dx * e)} ${f1(y0 + dy * e)}`);
    }
  };
  run(cx - w / 2, cy - h / 2, 1, 0, w); run(cx + w / 2, cy - h / 2, 0, 1, h); run(cx + w / 2, cy + h / 2, -1, 0, w); run(cx - w / 2, cy + h / 2, 0, -1, h);
  return segs;
}
function dashPoly(pts, d = 7, g = 5) {
  const segs = [];
  let walked = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    for (let s = 0; s < len;) {
      const phase = walked % (d + g), e = Math.min(len, s + (phase < d ? d : d + g) - phase);
      if (phase < d) segs.push(`M${f1(x0 + ux * s)} ${f1(y0 + uy * s)} L${f1(x0 + ux * e)} ${f1(y0 + uy * e)}`);
      walked += e - s; s = e;
    }
  }
  return segs;
}
const arch = (cx, by, r, h) => `M${cx - r} ${by} L${cx - r} ${by - h + r} Q${cx - r} ${by - h} ${cx} ${by - h} Q${cx + r} ${by - h} ${cx + r} ${by - h + r} L${cx + r} ${by} Z`;
const browQ = (p) => path(p + 'browQ', p + 'brows', ['M-25 -28 Q-17 -36 -9 -32', 'M9 -27 Q17 -28 25 -25'], { ...stroke(K.deep, 3.8), opacity: 0 });
const mouthQ = (p) => path(p + 'mouthQ', p + 'faceLook', 'M-7 18 Q0 13 7 15', { ...stroke(K.deep, 3), opacity: 0 });
const mouthF = (p) => path(p + 'mouthF', p + 'faceLook', 'M-6 17 L6 17', { ...stroke(K.deep, 3), opacity: 0 });
const mouthO = (p) => ({ id: p + 'mouthO', type: 'ellipse', parent: p + 'faceLook', x: 0, y: 18, width: 9, height: 10, opacity: 0, fill: { color: K.deep } });

// ═══ Window ═══
function windowScene() {
  const p = 'H_', X = 112, WX = 262, WY = 124, WW = 168, WH = 128;
  const loc = local(X, GROUND);
  const TAP_A = ik('R', loc([180, 126])), TAP_B = ik('R', loc([184, 127]));
  const L = lumi(p, undefined, X, GROUND, S);
  const ROWS = [0, 1, 2], ROW_Y = ROWS.map((i) => -14 + i * 30);
  const PULSE = [56, 86];
  const PLUS = [WX + WW / 2 - 4, WY - WH / 2 + 4];
  const TW = [[190, 52, 8, '#fdba74'], [352, 104, 7, '#93c5fd']];
  const groups = [
    { id: 'win', x: WX, y: WY },
    { id: 'load', parent: 'win', x: -32, y: -WH / 2 + 13, scaleX: 0 },
    ...ROWS.map((i) => ({ id: `row${i}`, parent: 'win', x: 0, y: ROW_Y[i] })),
    { id: 'plus', x: PLUS[0], y: PLUS[1], scaleX: 0, scaleY: 0 },
    ...L.groups,
  ];
  const shapes = [
    ground,
    { id: 'winSh', type: 'rect', parent: 'win', x: 3, y: 4, width: WW, height: WH, cornerRadius: 10, fill: { color: a(K.ink, 0.1) } },
    { id: 'winS', type: 'rect', parent: 'win', x: 0, y: 0, width: WW, height: WH, cornerRadius: 10, fill: { color: '#ffffff' }, stroke: { color: '#cbd5e1', thickness: 1.6 } },
    { id: 'bar', type: 'rect', parent: 'win', x: 0, y: -WH / 2 + 9, width: WW - 2, height: 16, cornerRadius: 9, fill: { color: '#f1f5f9' } },
    ...['#fca5a5', '#fcd34d', '#86efac'].map((c, i) => ({ id: `light${i}`, type: 'ellipse', parent: 'win', x: -WW / 2 + 12 + i * 9, y: -WH / 2 + 9, width: 6, height: 6, fill: { color: c } })),
    { id: 'url', type: 'rect', parent: 'win', x: 14, y: -WH / 2 + 9, width: 92, height: 8, cornerRadius: 4, fill: { color: '#ffffff' } },
    { id: 'loadS', type: 'rect', parent: 'load', x: 46, y: 0, width: 92, height: 2, cornerRadius: 1, fill: { color: '#2563eb' } },
    { id: 'tabA', type: 'rect', parent: 'win', x: -56, y: -36, width: 34, height: 4, cornerRadius: 2, fill: { color: '#2563eb' } },
    { id: 'tabAu', type: 'rect', parent: 'win', x: -56, y: -29, width: 38, height: 2, fill: { color: '#2563eb' } },
    { id: 'tabB', type: 'rect', parent: 'win', x: -14, y: -36, width: 28, height: 4, cornerRadius: 2, fill: { color: '#cbd5e1' } },
    ...ROWS.flatMap((i) => [
      path(`thumb${i}`, `row${i}`, dashRect(34, 19, 4, 3, -56, 0), stroke('#94a3b8', 1.3)),
      { id: `title${i}`, type: 'rect', parent: `row${i}`, x: -4, y: -5, width: 62, height: 4, cornerRadius: 2, fill: { color: '#e2e8f0' } },
      { id: `meta${i}`, type: 'rect', parent: `row${i}`, x: -16, y: 2, width: 38, height: 3, cornerRadius: 1.5, fill: { color: '#eef2f6' } },
      { id: `track${i}`, type: 'rect', parent: `row${i}`, x: 18, y: 9, width: 106, height: 4, cornerRadius: 2, fill: { color: '#e2e8f0' } },
    ]),
    { id: 'plusBg', type: 'ellipse', parent: 'plus', x: 0, y: 0, width: 22, height: 22, fill: { color: '#2563eb' }, stroke: { color: '#ffffff', thickness: 2 } },
    path('plusX', 'plus', ['M-4.5 0 L4.5 0', 'M0 -4.5 L0 4.5'], stroke('#ffffff', 2.4)),
    ...TW.map(([x, y, sz, c], i) => star(`tw${i}`, x, y, sz, c)),
    ...L.shapes,
    mouthO(p),
  ];
  const B = { ...faceBase(p), ...FACE(p), 'win|x': WX, 'win|rotation': 0, 'load|scaleX': 0, 'load|opacity': 1, [`${p}mouthO|opacity`]: 0, ...zeroScale(['plus']),
    ...Object.fromEntries(ROWS.map((i) => [`row${i}|opacity`, 1])) };
  const react = anim('tap', 236, B, [
    tr(p + 'pupils', 'x', [[0, 0], [5, 4], [126, 4], [134, 0]]),
    tr(p + 'pupils', 'y', [[0, 0], [5, -1], [56, -1], [62, 1], [100, 1], [126, 0]]),
    tr(p + 'faceLook', 'x', [[0, 0], [8, 0], [16, 3], [126, 3], [138, 0]]),
    tr(p + 'faceLook', 'y', [[0, 0], [206, 0], [212, 3], [218, 0]]),
    tr(p + 'hop', 'y', [[0, 0], [14, 0], [20, 2], [28, -2], [34, 0], [160, 0, 'out'], [168, -8, 'in'], [178, 0]]),
    ...arm(p, 'R', [[0, REST.R], [18, REST.R, 'back'], [30, TAP_A], [34, TAP_B], [38, TAP_A], [42, TAP_B], [46, TAP_A, 'out'], [62, REST.R]]),
    tr('win', 'x', [[0, WX], [33, WX], [35, WX + 1.5], [38, WX], [41, WX], [43, WX + 1.5], [46, WX]]),
    tr('load', 'scaleX', [[0, 0], [50, 0, 'out'], [96, 1]]),
    tr('load', 'opacity', [[0, 1], [96, 1], [110, 0]]),
    ...ROWS.map((i) => tr(`row${i}`, 'opacity', [[0, 1], ...PULSE.flatMap((f) => [[f + i * 8, 1], [f + i * 8 + 8, 0.35], [f + i * 8 + 16, 1]])])),
    tr(p + 'hop', 'rotation', [[0, 0], [100, 0], [112, 5], [128, 5], [140, 0]]),
    tr(p + 'brows', 'y', [[0, 0], [104, 0], [110, -4], [128, -4], [136, 0]]),
    flip(p + 'mouthO', 'opacity', 0, 1, [[106, 130]]),
    ...grin(p, [[160, 192]], [[106, 130], [160, 192]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [150, 0.6], [158, 0.9]]),
    ...both('plus', 'scale', [[0, 0], [140, 0, 'back'], [154, 1]]),
  ]);
  const env = { duration: 200, tracks: [
    ...ROWS.map((i) => tr(`thumb${i}`, 'opacity', [[0, 1], [60 + i * 20, 0.55], [120 + i * 20, 1], [200, 1]])),
    tr('plus', 'y', [[0, PLUS[1]], [100, PLUS[1] - 3], [200, PLUS[1]]]),
    ...TW.flatMap((_, i) => both(`tw${i}`, 'scale', [[0, 0], [30 + i * 80, 0], [54 + i * 80, 1], [78 + i * 80, 0], [200, 0]])),
  ] };
  return artboard('Window', p, L, { groups, shapes, B, react, env });
}

// ═══ Frame ═══
function frame() {
  const p = 'R_', X = 132, BACK = 120, FX = 236, FY = 110;
  const C = [118, -122], R0 = 8;
  const WIPE = Array.from({ length: 13 }, (_, i) => {
    const t = (i / 6) * 2 * Math.PI;
    return ik('R', [C[0] + R0 * Math.cos(t), C[1] + R0 * Math.sin(t)]);
  });
  const L = lumi(p, undefined, X, GROUND, S);
  const { take, without } = split(L, p);
  const DUST = [[-24, -14, 4], [-10, 12, 3], [8, -18, 3.5], [22, 6, 4], [-28, 8, 3], [26, -12, 3]];
  const SP = [[FX - 46, FY - 36, '#fde68a', 14], [FX + 46, FY - 30, K.orange, 11], [FX + 40, FY + 36, '#fde68a', 12], [FX - 40, FY + 30, '#93c5fd', 10]];
  const clothRot = -(REST.R.r1 + REST.R.r2);
  const groups = [
    { id: 'frame', x: FX, y: FY },
    { id: 'shine', parent: 'frame', x: -70, y: 0 },
    ...L.groups,
    { id: 'cloth', parent: p + 'handR', x: 0, y: 6, rotation: clothRot },
    { id: 'clothC', parent: 'cloth', x: 16, y: 10 },
  ];
  const shapes = [
    ground,
    path('string', 'frame', 'M-30 -34 L0 -56 L30 -34', stroke('#8b6a46', 2)),
    { id: 'nail', type: 'ellipse', parent: 'frame', x: 0, y: -56, width: 6, height: 6, fill: { color: K.mute } },
    { id: 'frameSh', type: 'rect', parent: 'frame', x: 3, y: 4, width: 88, height: 68, cornerRadius: 5, fill: { color: a(K.ink, 0.12) } },
    { id: 'frameS', type: 'rect', parent: 'frame', x: 0, y: 0, width: 88, height: 68, cornerRadius: 5,
      fill: lin([['#d9a766', 0], ['#8a5a2b', 1]], { x: -44, y: -34 }, { x: 44, y: 34 }), stroke: { color: '#7a4d22', thickness: 1.5 } },
    { id: 'lip', type: 'rect', parent: 'frame', x: 0, y: 0, width: 76, height: 56, cornerRadius: 3, fill: { color: '#6b4423' } },
    { id: 'mat', type: 'rect', parent: 'frame', x: 0, y: 0, width: 72, height: 52, cornerRadius: 2, fill: lin([['#f1f6fd', 0], ['#dce8f6', 1]], { x: 0, y: -26 }, { x: 0, y: 26 }) },
    path('ghost', 'frame', dashRect(52, 32, 5, 4), stroke('#b8c4d4', 1.6)),
    { id: 'ghostT', type: 'rect', parent: 'frame', x: -6, y: -7, width: 26, height: 3, cornerRadius: 1.5, fill: { color: '#cbd5e1' } },
    { id: 'ghostT2', type: 'rect', parent: 'frame', x: -10, y: 0, width: 18, height: 3, cornerRadius: 1.5, fill: { color: '#cbd5e1' } },
    { id: 'ghostSeal', type: 'ellipse', parent: 'frame', x: 15, y: 8, width: 12, height: 12, stroke: { color: '#b8c4d4', thickness: 1.8 } },
    ...DUST.map(([x, y, r], i) => ({ id: `dust${i}`, type: 'ellipse', parent: 'frame', x, y, width: r, height: r, fill: { color: a(K.mute, 0.5) } })),
    { id: 'shineS', type: 'rect', parent: 'shine', x: 0, y: 0, width: 12, height: 90, rotation: 25, fill: { color: a('#ffffff', 0.9) }, clipBy: 'mat' },
    { id: 'shineS2', type: 'rect', parent: 'shine', x: 14, y: 0, width: 4, height: 90, rotation: 25, fill: { color: a('#ffffff', 0.75) }, clipBy: 'mat' },
    ...without(HAND_R),
    path('clothS', 'clothC', 'M-18 -12 Q0 -18 16 -13 Q20 0 18 14 Q2 19 -16 15 Q-21 2 -18 -12 Z',
      { fill: { color: '#7dd3fc' }, stroke: { color: '#0284c7', thickness: 1.6, join: 'round' } }),
    path('clothF', 'clothC', ['M-8 -12 Q-4 0 -9 14', 'M5 -13 Q9 0 5 15'], stroke(a('#0369a1', 0.45), 1.6)),
    ...take(HAND_R),
    ...SP.map(([x, y, c, s], i) => star(`spark${i}`, x, y, s, c)),
  ];
  const B = { ...faceBase(p), ...FACE(p), [`${p}lumi|x`]: X, 'cloth|rotation': clothRot, 'shine|x': -70,
    ...Object.fromEntries(DUST.map((_, i) => [`dust${i}|opacity`, 1])), ...zeroScale(SP.map((_, i) => `spark${i}`)) };
  const keys = [[0, REST.R], [10, REST.R, 'out'], [30, WIPE[0]], ...WIPE.slice(1).map((q, i) => [38 + i * 8, q]), [128, WIPE[0], 'out'], [146, REST.R]];
  const react = anim('polish', 236, B, [
    ...arm(p, 'R', keys, 'cloth'),
    ...DUST.map((_, i) => tr(`dust${i}`, 'opacity', [[0, 1], [40 + i * 14, 1], [50 + i * 14, 0]])),
    tr(p + 'faceLook', 'x', [[0, 0], [10, 0], [22, 4], [176, 4], [188, 0]]),
    tr(p + 'faceLook', 'y', [[0, 0], [10, 0], [22, -2], [176, -2], [188, 0], [212, 0], [218, 3], [226, 0]]),
    tr(p + 'pupils', 'x', [[0, 0], [10, 0], [22, 4.5], [176, 4.5], [188, 0]]),
    tr(p + 'pupils', 'y', [[0, 0], [10, 0], [22, -2], [176, -2], [188, 0]]),
    tr('shine', 'x', [[0, -70], [136, -70], [168, 70]]),
    ...sparks(SP, 150),
    tr(p + 'lumi', 'x', [[0, X], [146, X, 'out'], [166, BACK]]),
    tr(p + 'hop', 'y', [[0, 0], [146, 0, 'out'], [154, -6, 'in'], [164, 0], [178, 0, 'out'], [186, -10, 'in'], [196, 0]]),
    ...grin(p, [[176, 212]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [170, 0.6], [178, 0.9]]),
  ]);
  const env = { duration: 180, tracks: [tr('ghostSeal', 'opacity', [[0, 1], [90, 0.45], [180, 1]])] };
  return artboard('Frame', p, L, { groups, shapes, B, react, env });
}

// ═══ Peak ═══
function peak() {
  // Lumi nhỏ hơn các cảnh khác để núi đủ lớn trong khung
  const p = 'K_', X = 100, FX = 160, SC = 0.48;
  const loc = ([x, y]) => [(x - X) / SC, (y - GROUND) / SC];
  const RAISE = ik('R', loc([147, 124])), PLANT = ik('R', loc([156, 168]));
  const L = lumi(p, undefined, X, GROUND, SC);
  const { take, without } = split(L, p);
  const RIDGE = [[164, 196], [192, 158], [214, 134], [240, 114], [270, 78], [298, 106], [318, 124], [332, 150], [342, 196]];
  const ROUTE = [[172, 186], [184, 176], [194, 166], [206, 158], [216, 148], [226, 140], [236, 130], [244, 120], [252, 108], [259, 97], [265, 88]];
  const DOT_AT = ROUTE.map((_, i) => 90 + i * 5);
  const handRot = -(REST.R.r1 + REST.R.r2);
  const CLOUDS = [[318, 76, 1], [208, 92, 0.75]], PINES = [[298, 196, 1], [312, 196, 0.75]];
  const TW = [[292, 54, 8, '#fdba74'], [246, 70, 6, '#93c5fd']];
  const groups = [
    ...CLOUDS.map(([x, y, s], i) => ({ id: `cloud${i}`, x, y, scaleX: s, scaleY: s })),
    { id: 'birds', x: 192, y: 66 },
    { id: 'bird0', parent: 'birds', x: 0, y: 0 }, { id: 'bird1', parent: 'birds', x: 13, y: -6 },
    ...PINES.map(([x, y, s], i) => ({ id: `pine${i}`, x, y, scaleX: s, scaleY: s })),
    { id: 'q', x: 270, y: 62 },
    { id: 'flagG', x: FX, y: GROUND, scaleY: 0 },
    { id: 'pf', x: FX, y: GROUND - 2, opacity: 0 },
    ...L.groups,
    { id: 'flagH', parent: p + 'handR', x: 0, y: 6, rotation: handRot },
  ];
  const shapes = [
    ground,
    ...CLOUDS.flatMap((_, i) => [[0, 0, 28, 12], [9, -5, 18, 12], [-9, -3, 16, 10]].map(([x, y, w, h], k) => ({
      id: `cloud${i}_${k}`, type: 'ellipse', parent: `cloud${i}`, x, y, width: w, height: h, fill: { color: a('#bfdbfe', 0.6) } }))),
    ...[0, 1].map((i) => path(`gull${i}`, `bird${i}`, 'M-5 0 Q-2.5 -3 0 0 Q2.5 -3 5 0', stroke('#94a3b8', 1.5))),
    { id: 'hill', type: 'polygon', x: 0, y: 0, closed: true, points: RIDGE.map(([x, y]) => ({ x, y })), fill: { color: a('#60a5fa', 0.08) } },
    ...PINES.flatMap((_, i) => [
      { id: `trunk${i}`, type: 'rect', parent: `pine${i}`, x: 0, y: -3, width: 3, height: 6, fill: { color: '#7a4d22' } },
      { id: `pineLo${i}`, type: 'polygon', parent: `pine${i}`, x: 0, y: 0, closed: true, points: [{ x: -9, y: -5 }, { x: 9, y: -5 }, { x: 0, y: -19 }], fill: { color: '#3f7d66' } },
      { id: `pineHi${i}`, type: 'polygon', parent: `pine${i}`, x: 0, y: 0, closed: true, points: [{ x: -7, y: -13 }, { x: 7, y: -13 }, { x: 0, y: -26 }], fill: { color: '#4b8a74' } },
    ]),
    ...TW.map(([x, y, sz, c], i) => star(`tw${i}`, x, y, sz, c)),
    path('ridge', undefined, dashPoly(RIDGE, 7, 5), stroke('#94a3b8', 2.4)),
    path('contour', undefined, [...dashPoly([[198, 154], [264, 146], [324, 154]], 4, 4), ...dashPoly([[226, 126], [270, 119], [310, 126]], 4, 4)], stroke(a('#94a3b8', 0.55), 1.4)),
    ...ROUTE.map(([x, y], i) => ({ id: `dot${i}`, type: 'ellipse', x, y, width: 4.8, height: 4.8, opacity: 0, fill: { color: K.orange } })),
    { id: 'qBg', type: 'ellipse', parent: 'q', x: 0, y: 0, width: 24, height: 24, fill: { color: '#ffffff' }, stroke: { color: '#60a5fa', thickness: 2 } },
    path('qMark', 'q', 'M-3.6 -3.6 Q-3.6 -7.8 0.4 -7.8 Q4.4 -7.8 4.4 -3.8 Q4.4 -0.8 0.4 0.8 L0.4 2.8', stroke('#2563eb', 2.6)),
    { id: 'qDot', type: 'ellipse', parent: 'q', x: 0.4, y: 6.4, width: 3.2, height: 3.2, fill: { color: '#2563eb' } },
    { id: 'poleG', type: 'rect', parent: 'flagG', x: 0, y: -20, width: 2.4, height: 40, cornerRadius: 1.2, fill: { color: '#64748b' } },
    { id: 'clothG', type: 'polygon', parent: 'flagG', x: 0, y: 0, closed: true, points: [{ x: 1, y: -40 }, { x: 17, y: -35 }, { x: 1, y: -30 }], fill: { color: K.orange } },
    ...[[-6, 0, 8], [5, -1, 7], [0, -3, 6]].map(([x, y, r], k) => ({ id: `pf${k}`, type: 'ellipse', parent: 'pf', x, y, width: r, height: r * 0.7, fill: { color: a(K.gray, 0.6) } })),
    ...without(HAND_R),
    { id: 'poleH', type: 'rect', parent: 'flagH', x: 0, y: 0, width: 4.2, height: 70, cornerRadius: 2.1, fill: { color: '#64748b' } },
    { id: 'clothH', type: 'polygon', parent: 'flagH', x: 0, y: 0, closed: true, points: [{ x: 2, y: -35 }, { x: 30, y: -26 }, { x: 2, y: -17 }], fill: { color: K.orange } },
    ...take(HAND_R),
  ];
  const B = { ...faceBase(p), ...FACE(p), 'flagH|rotation': handRot, 'flagH|opacity': 1, 'flagG|scaleY': 0, 'flagG|rotation': 0, 'pf|opacity': 0,
    'q|scaleX': 1, 'q|scaleY': 1, ...Object.fromEntries(ROUTE.map((_, i) => [`dot${i}|opacity`, 0])) };
  const react = anim('gaze', 236, B, [
    tr(p + 'pupils', 'x', [[0, 0], [6, 3], [50, 3], [56, 4], [86, 4], [136, 4], [150, 4], [164, 0]]),
    tr(p + 'pupils', 'y', [[0, 0], [6, -5], [50, -5], [56, 3], [62, -3], [74, -3], [78, 4], [88, 4], [136, -5], [150, -5], [164, 0]]),
    tr(p + 'faceLook', 'x', [[0, 0], [10, 0], [22, 3], [150, 3], [164, 0]]),
    tr(p + 'faceLook', 'y', [[0, 0], [10, 0], [22, -3], [50, -3], [58, 1], [88, 1], [136, -3], [150, -3], [164, 0], [206, 0], [212, 3], [218, 0]]),
    tr(p + 'hop', 'rotation', [[0, 0], [10, 0], [24, -4], [48, -4], [58, 0], [70, -2], [80, 4], [96, 0]]),
    tr(p + 'hop', 'scaleY', [[0, 1], [10, 1], [24, 1.03], [48, 1.03], [58, 1]]),
    tr(p + 'hop', 'y', [[0, 0], [60, 0], [70, -4], [78, 0], [82, 2], [90, 0], [172, 0, 'out'], [180, -8, 'in'], [190, 0]]),
    ...both(p + 'eyesOpen', 'scale', [[0, 1], [20, 1], [26, 1.12], [44, 1.08], [54, 1]]),
    ...both('q', 'scale', [[0, 1], [30, 1], [36, 1.25, 'back'], [46, 1], [136, 1], [142, 1.3, 'back'], [152, 1]]),
    ...arm(p, 'R', [[0, REST.R], [58, REST.R, 'out'], [72, RAISE], [76, RAISE, 'in'], [82, PLANT], [96, PLANT, 'out'], [114, REST.R]], 'flagH'),
    flip('flagH', 'opacity', 1, 0, [[82]]),
    tr('flagG', 'scaleY', [[0, 0, 'hold'], [82, 1.15], [88, 0.94], [94, 1]]),
    tr('flagG', 'rotation', [[0, 0], [82, 0], [86, 8], [92, -5], [98, 3], [104, 0]]),
    tr('pf', 'opacity', [[0, 0], [82, 0], [84, 0.9], [104, 0]]),
    ...both('pf', 'scale', [[0, 0.6], [82, 0.6], [104, 1.5]]),
    ...ROUTE.map((_, i) => tr(`dot${i}`, 'opacity', [[0, 0], [DOT_AT[i], 0], [DOT_AT[i] + 4, 1]])),
    ...grin(p, [[172, 200]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [168, 0.6], [176, 0.9]]),
  ]);
  const flap = Array.from({ length: 25 }, (_, k) => [k * 10, k % 2 ? 0.45 : 1]);
  const env = { duration: 240, tracks: [
    tr('q', 'y', [[0, 62], [60, 59], [120, 62], [180, 59], [240, 62]]),
    ...CLOUDS.map(([x], i) => tr(`cloud${i}`, 'x', [[0, x], [120, x + (i ? -8 : 8)], [240, x]])),
    tr('birds', 'x', [[0, 192], [120, 208], [240, 192]]),
    tr('birds', 'y', [[0, 66], [60, 62], [120, 66], [180, 62], [240, 66]]),
    tr('bird0', 'scaleY', flap), tr('bird1', 'scaleY', flap.map(([f, v]) => [f, v === 1 ? 0.45 : 1])),
    ...TW.flatMap((_, i) => both(`tw${i}`, 'scale', [[0, 0], [40 + i * 100, 0], [64 + i * 100, 1], [88 + i * 100, 0], [240, 0]])),
  ] };
  return artboard('Peak', p, L, { groups, shapes, B, react, env });
}

// ═══ Cart ═══
function cart() {
  const p = 'C_', X = 112, CX = 244, IN = 180;
  const loc = local(X, GROUND);
  const GRIP = ik('R', loc([174, 126]));
  const SH_L = { r1: 80, r2: 82 }, SH_R = { r1: -80, r2: -82 };
  const L = lumi(p, undefined, X, GROUND, S, { armR: GRIP.r1, foreR: GRIP.r2 });
  const { take, without } = split(L, p);
  const bx = (x) => f1(-44 + ((x + 58) / 112) * 88);
  const groups = [
    ...L.groups,
    { id: 'cart', x: CX, y: GROUND },
    { id: 'wheel0', parent: 'cart', x: -32, y: -8 }, { id: 'wheel1', parent: 'cart', x: 34, y: -8 },
    { id: 'tag', parent: 'cart', x: 40, y: -60 },
  ];
  const BASKET = 'M-58 -62 L54 -62 L44 -26 L-44 -26 Z', FRAME = '#64748b';
  const shapes = [
    ground,
    ...without(HAND_R),
    browQ(p), mouthF(p),
    path('handle', 'cart', 'M-70 -70 L-58 -62', stroke(FRAME, 4)),
    { id: 'grip', type: 'rect', parent: 'cart', x: -70, y: -70, width: 12, height: 7, cornerRadius: 3.5, rotation: 34, fill: { color: K.orange } },
    path('basketF', 'cart', BASKET, { fill: { color: a('#bfdbfe', 0.4) } }),
    path('grid', 'cart', [...[-30, -2, 26].map((x) => `M${x} -62 L${bx(x)} -26`), 'M-51 -44 L49 -44'], stroke(a(FRAME, 0.5), 2)),
    path('basket', 'cart', BASKET, stroke(FRAME, 3)),
    path('chassis', 'cart', 'M-44 -26 L-40 -14 L44 -14 L44 -26', stroke(FRAME, 3)),
    ...[0, 1].flatMap((i) => [
      { id: `tyre${i}`, type: 'ellipse', parent: `wheel${i}`, x: 0, y: 0, width: 16, height: 16, fill: { color: K.mute } },
      path(`spoke${i}`, `wheel${i}`, ['M-5 0 L5 0', 'M0 -5 L0 5'], stroke('#e2e8f0', 1.6)),
    ]),
    path('tagStr', 'tag', 'M0 0 L0 8', stroke(K.gray, 1.4)),
    { id: 'tagS', type: 'rect', parent: 'tag', x: 0, y: 17, width: 16, height: 18, cornerRadius: 4, fill: { color: K.orange } },
    { id: 'tagO', type: 'ellipse', parent: 'tag', x: -1.6, y: 18, width: 7, height: 7, stroke: { color: '#ffffff', thickness: 2 } },
    { id: 'tagI', type: 'rect', parent: 'tag', x: 3.2, y: 18.6, width: 2.2, height: 8.4, cornerRadius: 1.1, fill: { color: '#ffffff' } },
    ...take(HAND_R),
  ];
  const B = { ...faceBase(p), ...FACE(p), [`${p}armR|rotation`]: GRIP.r1, [`${p}foreR|rotation`]: GRIP.r2, [`${p}lumi|x`]: X,
    'cart|x': CX, 'cart|rotation': 0, 'wheel0|rotation': 0, 'wheel1|rotation': 0, [`${p}browQ|opacity`]: 0, [`${p}mouthF|opacity`]: 0 };
  const roll = [[0, 0], [8, 0, 'out'], [60, 600]];
  const react = anim('push', 210, B, [
    tr(p + 'lumi', 'x', [[0, X - IN], [8, X - IN, 'out'], [60, X]]),
    tr('cart', 'x', [[0, CX - IN], [8, CX - IN, 'out'], [60, CX]]),
    tr('wheel0', 'rotation', roll), tr('wheel1', 'rotation', roll),
    tr('cart', 'rotation', [[0, 0], [58, 0], [64, 3], [72, -1.5], [78, 0]]),
    tr(p + 'hop', 'y', [[0, 0], [8, 0], [14, -4], [20, 0], [26, -4], [32, 0], [38, -3], [44, 0], [50, -2], [56, 0]]),
    tr(p + 'hop', 'rotation', [[0, 5], [56, 5], [68, 0], [80, 0], [92, 10], [112, 10], [124, 0]]),
    tr(p + 'faceLook', 'x', [[0, 2], [56, 2], [80, 2], [92, 4], [112, 4], [124, 0]]),
    tr(p + 'faceLook', 'y', [[0, 0], [80, 0], [92, 3], [112, 3], [124, 0], [182, 0], [188, 3], [194, 0]]),
    tr(p + 'pupils', 'x', [[0, 3], [80, 3], [92, 4.5], [112, 4.5], [124, 0]]),
    tr(p + 'pupils', 'y', [[0, 0], [80, 0], [92, 4], [112, 4], [124, 0]]),
    ...both(p + 'eyesOpen', 'scale', [[0, 1], [98, 1], [104, 1.14], [116, 1]]),
    ...arm(p, 'R', [[0, GRIP], [124, GRIP, 'out'], [136, SH_R], [162, SH_R], [180, GRIP]]),
    ...arm(p, 'L', [[0, REST.L], [124, REST.L, 'out'], [136, SH_L], [162, SH_L], [180, REST.L]]),
    tr(p + 'brows', 'y', [[0, 0], [126, 0], [134, -5], [162, -5], [172, 0]]),
    tr(p + 'hop', 'scaleY', [[0, 1], [128, 1], [136, 0.96], [162, 0.96], [170, 1]]),
    flip(p + 'mouth', 'opacity', 1, 0, [[128, 166]]), flip(p + 'mouthF', 'opacity', 0, 1, [[128, 166]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [176, 0.6], [184, 0.9]]),
  ]);
  const env = { duration: 150, tracks: [tr('tag', 'rotation', [[0, -6], [75, 6], [150, -6]])] };
  return artboard('Cart', p, L, { groups, shapes, B, react, env });
}

// ═══ Search ═══
function search() {
  const p = 'Q_', X = 300, BX = 146, BY = 128, RX = 130;
  const loc = local(X, GROUND);
  const CLEAR = ik('L', loc([240, 128])), PRESS = ik('L', loc([237, 129]));
  const L = lumi(p, undefined, X, GROUND, S);
  const { take, without } = split(L, p);
  const CH = [0, 1, 2, 3, 4, 6, 7, 8].map((k) => -74 + k * 7);
  const TYPE = CH.map((_, i) => 6 + i * 5), WIPE = CH.map((_, i) => 172 + (CH.length - 1 - i));
  const ROWS = [152, 167, 182];
  const CHIPS = [[78, 92, 56, '#2563eb'], [150, 70, 66, K.orange], [218, 94, 46, '#7c3aed']], CHIP_AT = CHIPS.map((_, i) => 184 + i * 6);
  const TW = [[40, 64, 9, '#93c5fd'], [196, 52, 8, '#fdba74'], [116, 104, 6, '#c4b5fd']];
  const caret0 = -77;
  const groups = [
    { id: 'box', x: BX, y: BY },
    { id: 'mag', parent: 'box', x: -91, y: 0 },
    { id: 'clr', parent: 'box', x: 92, y: 0 },
    { id: 'caret', parent: 'box', x: caret0, y: 0 },
    ...ROWS.map((y, i) => ({ id: `row${i}`, x: RX, y, opacity: 0 })),
    ...CHIPS.map(([x, y], i) => ({ id: `chip${i}`, x, y, scaleX: 0, scaleY: 0 })),
    ...L.groups,
  ];
  const shapes = [
    ground,
    ...CHIPS.flatMap(([, , w, c], i) => [
      { id: `chipS${i}`, type: 'rect', parent: `chip${i}`, x: 0, y: 0, width: w, height: 18, cornerRadius: 9, fill: { color: a(c, 0.12) }, stroke: { color: a(c, 0.45), thickness: 1.3 } },
      path(`chipH${i}`, `chip${i}`, [`M${-w / 2 + 10} -4 L${-w / 2 + 9} 4`, `M${-w / 2 + 14} -4 L${-w / 2 + 13} 4`, `M${-w / 2 + 7.5} -1.5 L${-w / 2 + 16} -1.5`, `M${-w / 2 + 7} 1.8 L${-w / 2 + 15.5} 1.8`], stroke(c, 1.4)),
      { id: `chipT${i}`, type: 'rect', parent: `chip${i}`, x: 7, y: 0, width: w - 28, height: 4, cornerRadius: 2, fill: { color: a(c, 0.5) } },
    ]),
    ...TW.map(([x, y, sz, c], i) => star(`tw${i}`, x, y, sz, c)),
    { id: 'boxSh', type: 'rect', parent: 'box', x: 0, y: 3, width: 212, height: 28, cornerRadius: 14, fill: { color: a(K.ink, 0.08) } },
    { id: 'field', type: 'rect', parent: 'box', x: 0, y: 0, width: 212, height: 28, cornerRadius: 14, fill: { color: '#ffffff' }, stroke: { color: '#cbd5e1', thickness: 2 } },
    { id: 'lens', type: 'ellipse', parent: 'mag', x: -1, y: -1, width: 10, height: 10, stroke: { color: K.mute, thickness: 2.2 } },
    path('magH', 'mag', 'M3 3 L6.4 6.4', stroke(K.mute, 2.2)),
    ...CH.map((x, i) => ({ id: `ch${i}`, type: 'rect', parent: 'box', x: x + 2.5, y: 0, width: 5, height: 8, cornerRadius: 1.5, opacity: 0, fill: { color: K.slate } })),
    { id: 'caretS', type: 'rect', parent: 'caret', x: 0, y: 0, width: 1.8, height: 14, cornerRadius: 0.9, fill: { color: '#2563eb' } },
    { id: 'clrBg', type: 'ellipse', parent: 'clr', x: 0, y: 0, width: 18, height: 18, fill: { color: '#e2e8f0' } },
    path('clrX', 'clr', ['M-3.5 -3.5 L3.5 3.5', 'M3.5 -3.5 L-3.5 3.5'], stroke(K.mute, 2)),
    ...ROWS.flatMap((_, i) => [
      path(`rowD${i}`, `row${i}`, dashRect(168, 12, 5, 4), stroke('#b8c4d4', 1.4)),
      path(`rowT${i}`, `row${i}`, dashRect(14, 6, 3, 2, -72, 0), stroke('#b8c4d4', 1.2)),
    ]),
    ...without([...ARM_L, ...HAND_L]),
    browQ(p), mouthQ(p),
    ...take(ARM_L), ...take(HAND_L),
  ];
  const B = { ...faceBase(p), ...FACE(p), 'caret|x': caret0, ...zeroScale(CHIPS.map((_, i) => `chip${i}`)), 'mag|scaleX': 1, 'mag|scaleY': 1, 'clr|scaleX': 1, 'clr|scaleY': 1,
    [`${p}browQ|opacity`]: 0, [`${p}mouthQ|opacity`]: 0,
    ...Object.fromEntries(CH.map((_, i) => [`ch${i}|opacity`, 0])),
    ...Object.fromEntries(ROWS.flatMap((y, i) => [[`row${i}|opacity`, 0], [`row${i}|y`, y]])) };
  const react = anim('query', 236, B, [
    ...CH.map((_, i) => tr(`ch${i}`, 'opacity', [[0, 0, 'hold'], [TYPE[i], 1, 'hold'], [WIPE[i], 0, 'hold']])),
    tr('caret', 'x', [[0, caret0, 'hold'], ...CH.map((x, i) => [TYPE[i], x + 6.5, 'hold']), [172, caret0, 'hold']]),
    ...both('mag', 'scale', [[0, 1], [50, 1], [54, 1.3], [62, 1]]),
    ...ROWS.flatMap((y, i) => {
      const f = 58 + i * 6, out = 92 + i * 8;
      return [tr(`row${i}`, 'opacity', [[0, 0], [f, 0], [f + 8, 1], [out, 1], [out + 14, 0]]),
        tr(`row${i}`, 'y', [[0, y - 8], [f, y - 8, 'back'], [f + 10, y]])];
    }),
    tr(p + 'pupils', 'x', [[0, 0], [4, -4.5], [134, -4.5], [142, 0], [150, -4], [184, -4], [192, 0]]),
    tr(p + 'pupils', 'y', [[0, 0], [4, -2], [56, -2], [62, 2], [122, 2], [134, 0]]),
    tr(p + 'faceLook', 'x', [[0, 0], [10, -3], [134, -3], [144, 0], [150, -2], [184, -2], [192, 0]]),
    tr(p + 'faceLook', 'y', [[0, 0], [214, 0], [220, 3], [226, 0]]),
    tr(p + 'hop', 'rotation', [[0, 0], [80, 0], [92, -4], [118, -4], [126, -6], [140, -6], [150, 0]]),
    flip(p + 'browS', 'opacity', 1, 0, [[122, 148]]), flip(p + 'browQ', 'opacity', 0, 1, [[122, 148]]),
    flip(p + 'mouthQ', 'opacity', 0, 1, [[122, 148]]),
    ...grin(p, [[190, 214]], [[122, 148], [190, 214]]),
    ...arm(p, 'L', [[0, REST.L], [150, REST.L, 'out'], [166, CLEAR], [170, CLEAR, 'in'], [174, PRESS], [180, CLEAR, 'out'], [198, REST.L]]),
    tr(p + 'hop', 'y', [[0, 0], [150, 0], [156, 2], [164, -3], [172, 0]]),
    ...both('clr', 'scale', [[0, 1], [172, 1], [175, 0.78], [184, 1]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [186, 0.6], [194, 0.9]]),
    ...CHIPS.flatMap((_, i) => both(`chip${i}`, 'scale', [[0, 0], [CHIP_AT[i], 0, 'back'], [CHIP_AT[i] + 12, 1]])),
  ]);
  const env = { duration: 192, tracks: [
    tr('caret', 'opacity', [[0, 1, 'hold'], [32, 0, 'hold'], [64, 1, 'hold'], [96, 0, 'hold'], [128, 1, 'hold'], [160, 0, 'hold'], [192, 1]]),
    ...CHIPS.map(([, y], i) => tr(`chip${i}`, 'y', i % 2 ? [[0, y - 3], [96, y], [192, y - 3]] : [[0, y], [96, y - 3], [192, y]])),
    ...TW.flatMap((_, i) => both(`tw${i}`, 'scale', [[0, 0], ...(i ? [[i * 50, 0]] : []), [i * 50 + 24, 1], [i * 50 + 48, 0], [192, 0]])),
  ] };
  return artboard('Search', p, L, { groups, shapes, B, react, env });
}

// ═══ Mailbox ═══
function mailbox() {
  const p = 'M_', X = 152, MX = 226, HY = 160;
  const loc = local(X, GROUND);
  const KNOB = ik('R', loc([224, 128])), PULL = ik('R', [112, -96]), TOP = ik('R', loc([208, 118]));
  const TAP = { r1: TOP.r1, r2: TOP.r2 + 6 };
  const L = lumi(p, undefined, X, GROUND, S);
  const groups = [
    { id: 'door', x: MX, y: HY },
    { id: 'flag', x: MX + 22, y: 146, rotation: 90 },
    ...L.groups,
  ];
  const shapes = [
    ground,
    { id: 'post', type: 'rect', x: MX, y: 178, width: 10, height: 36, fill: lin([['#8b6a46', 0], ['#5f4429', 1]], { x: -5, y: 0 }, { x: 5, y: 0 }) },
    path('cavity', undefined, arch(MX, HY, 22, 44), { fill: lin([['#0b1437', 0], ['#1e3a8a', 1]], { x: 0, y: HY - 44 }, { x: 0, y: HY }) }),
    path('rim', undefined, arch(MX, HY, 22, 44), stroke('#1e40af', 4)),
    { id: 'flagPole', type: 'rect', parent: 'flag', x: 0, y: -14, width: 3, height: 28, fill: { color: K.mute } },
    { id: 'flagS', type: 'rect', parent: 'flag', x: 7, y: -24, width: 12, height: 9, cornerRadius: 1.5, fill: { color: K.bad } },
    path('doorS', 'door', arch(0, 0, 22, 44), { fill: lin([['#60a5fa', 0], ['#2563eb', 1]], { x: 0, y: -44 }, { x: 0, y: 0 }), stroke: { color: '#1e40af', thickness: 2 } }),
    { id: 'knob', type: 'rect', parent: 'door', x: 0, y: -34, width: 12, height: 5, cornerRadius: 2.5, fill: { color: '#e2e8f0' } },
    { id: 'env', type: 'rect', parent: 'door', x: 0, y: -16, width: 18, height: 12, cornerRadius: 2, fill: { color: '#ffffff' } },
    path('envV', 'door', 'M-8 -21 L0 -15 L8 -21', stroke('#93c5fd', 1.6)),
    ...L.shapes,
    mouthO(p),
  ];
  const B = { ...faceBase(p), ...FACE(p), 'door|scaleY': 1, 'env|opacity': 1, 'envV|opacity': 1, [`${p}mouthO|opacity`]: 0 };
  const react = anim('mail', 236, B, [
    ...arm(p, 'R', [[0, REST.R], [10, REST.R, 'out'], [28, KNOB], [36, KNOB, 'in'], [46, PULL, 'out'], [60, REST.R],
      [150, REST.R, 'out'], [172, TOP], [188, TOP], [194, TAP], [200, TOP], [206, TAP], [212, TOP]]),
    tr('door', 'scaleY', [[0, 1], [36, 1, 'in'], [48, -0.42], [54, -0.3], [60, -0.42]]),
    flip('env', 'opacity', 1, 0, [[43]]), flip('envV', 'opacity', 1, 0, [[43]]),
    tr(p + 'hop', 'rotation', [[0, 0], [60, 0], [74, 9], [112, 9], [126, 0], [170, 0], [184, 4]]),
    tr(p + 'faceLook', 'x', [[0, 0], [10, 0], [22, 3], [60, 3], [74, 4], [112, 4], [126, 0]]),
    tr(p + 'faceLook', 'y', [[0, 0], [60, 0], [74, 3], [112, 3], [126, 0]]),
    tr(p + 'pupils', 'x', [[0, 0], [10, 0], [22, 4], [112, 4], [126, 0]]),
    tr(p + 'pupils', 'y', [[0, 0], [60, 0], [74, 3], [112, 3], [126, 0]]),
    ...both(p + 'eyesOpen', 'scale', [[0, 1], [84, 1], [90, 1.14], [104, 1.1], [114, 1]]),
    flip(p + 'mouth', 'opacity', 1, 0, [[86, 114]]), flip(p + 'mouthO', 'opacity', 0, 1, [[86, 114]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [176, 0.6], [186, 0.9]]),
  ]);
  const env = { duration: 120, tracks: [tr('flag', 'rotation', [[0, 88], [60, 93], [120, 88]])] };
  return artboard('Mailbox', p, L, { groups, shapes, B, react, env });
}

// Khung 360×220 của trang lỗi thừa phần trên: dời cảnh lên rồi cắt để Lumi to hơn trong ô trống
const crop = (ab, top, height) => ({
  ...ab, height,
  groups: [{ id: 'stage', x: 0, y: -top }, ...ab.groups.map((g) => (g.parent ? g : { ...g, parent: 'stage' }))],
  shapes: ab.shapes.map((sh) => (sh.parent ? sh : { ...sh, parent: 'stage' })),
});

export const emptyArtboards = [windowScene(), frame(), peak(), cart(), search(), mailbox()].map((ab) => crop(ab, 44, 164));
