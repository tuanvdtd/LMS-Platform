// Trang /teach. Studio: input lookX/lookY -1..1, cta (bool). Action: trigger go; still = 1 vào thẳng tư thế cuối.
import { lumi, tr, path, a, lin, rad, stroke } from './scenes.mjs';
import { ik, star, sparks, anim, holdOf, msOf } from './moments.mjs';

const hold = (target, prop, keys) => tr(target, prop, keys.map(([f, v]) => [f, v, 'hold']));
const face = (p, ranges, total) => {
  const on = (f) => ranges.some(([s, e]) => f >= s && f < e);
  const marks = [...new Set([0, ...ranges.flat(), total])].sort((x, y) => x - y);
  const k = (yes, no) => marks.map((f) => [f, on(f) ? yes : no]);
  return [
    hold(p + 'eyesOpen', 'opacity', k(0, 1)), hold(p + 'eyesHappy', 'opacity', k(1, 0)),
    hold(p + 'cheeks', 'opacity', k(0.95, 0.6)), hold(p + 'brows', 'y', k(-3, 0)),
  ];
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const rect = (id, parent, x, y, w, h, fill, r = 0, extra = {}) => clean({ id, type: 'rect', parent, x, y, width: w, height: h, cornerRadius: r, fill, ...extra });
const ell = (id, parent, x, y, w, h, fill, extra = {}) => clean({ id, type: 'ellipse', parent, x, y, width: w, height: h, fill, ...extra });
// Bỏ key trùng khung (giữ key sau) và sắp theo khung
const uniq = (keys) => [...new Map(keys.map((k) => [k[0], k])).values()].sort((x, y) => x[0] - y[0]);
const glow = (id, parent, x, y, w, h, color, alpha) => ell(id, parent, x, y, w, h, rad([[a(color, alpha), 0], [a(color, alpha * 0.35), 0.5], [a(color, 0), 1]], { x: 0, y: 0 }, { x: w / 2, y: 0 }));

// ═══ Studio ═══
const SW = 600, SH = 460, DESK = 352, S = 0.95, LX = 300, LY = 410;
// Tâm mặt (bát chữ "a") theo tỉ lệ artboard, để FE tính hướng nhìn theo con trỏ.
export const STUDIO_FACE = { x: (LX - 8 * S) / SW, y: (LY - 112 * S) / SH };

function studio() {
  const p = 'S_';
  const L = lumi(p, undefined, LX, LY, S);
  const toLocal = ([x, y]) => [(x - LX) / S, (y - LY) / S];
  const REST_L = ik('L', toLocal([212, 352])), REST_R = ik('R', toLocal([402, 352]));
  const TALK_L = ik('L', [-116, -128]), TALK_L2 = ik('L', [-110, -136]);
  const TAP_R = ik('R', toLocal([404, 346]));
  const WAVE = ik('L', [-108, -140]);
  const CODE = [[0, 92, '#c4b5fd'], [12, 70, '#93c5fd'], [12, 98, '#fdba74'], [24, 58, '#86efac'], [0, 40, '#c4b5fd']];
  const TYPE_AT = [60, 120, 180, 240, 300];
  const T = 480;
  const MON = { x: 132, y: 286, w: 168, h: 104 };
  const STEAM = [[-5, 0], [6, 14]];

  const groups = [
    { id: 'tiles', x: 300, y: 150 },
    { id: 'neon', x: 482, y: 104 },
    { id: 'rec', x: 300, y: 46 },
    { id: 'poster', x: 92, y: 150, rotation: -3 },
    { id: 'shelf', x: 520, y: 236 },
    ...L.groups,
    { id: 'mon', x: MON.x, y: MON.y },
    ...CODE.map(([dx], i) => ({ id: `code${i}`, parent: 'mon', x: -MON.w / 2 + 16 + dx, y: -MON.h / 2 + 22 + i * 15 })),
    { id: 'cursor', parent: 'mon', x: -MON.w / 2 + 16 + 44, y: -MON.h / 2 + 22 + 4 * 15 },
    { id: 'cam', parent: 'mon', x: 0, y: -MON.h / 2 - 8 },
    { id: 'mug', x: 528, y: 348 },
    ...STEAM.map(([dx], i) => ({ id: `steam${i}`, parent: 'mug', x: dx, y: -22 })),
    { id: 'mic', x: 352, y: 330, rotation: 22 },
  ];

  const wood = lin([['#b45309', 0], ['#92400e', 0.55], ['#78350f', 1]], { x: 0, y: -8 }, { x: 0, y: 8 });
  const TILE = 38, GAP = 6, COLS = 4, ROWS = 3;
  const tiles = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = (c - (COLS - 1) / 2) * (TILE + GAP), y = (r - (ROWS - 1) / 2) * (TILE + GAP), i = r * COLS + c;
    tiles.push(rect(`tile${i}`, 'tiles', x, y, TILE, TILE, lin([['#24408f', 0], ['#1a2f6e', 1]], { x: 0, y: -TILE / 2 }, { x: 0, y: TILE / 2 }), 6));
    tiles.push(...[-10, 0, 10].map((dy, k) => rect(`ridge${i}_${k}`, 'tiles', x, y + dy, TILE - 10, 2, { color: a('#93c5fd', 0.12) }, 1)));
  }
  const BOOKS = [[-44, 40, 12, '#2563eb'], [-30, 34, 11, '#f97316'], [-17, 44, 13, '#0f766e'], [-3, 30, 10, '#e2e8f0'], [12, 38, 12, '#7c3aed']];

  const ARMS = ['upperL', 'elbowL', 'lowerL', 'palmL', 'thumbL', 'upperR', 'elbowR', 'lowerR', 'palmR', 'thumbR'].map((s) => p + s);
  const shapes = [
    { id: 'bg', type: 'rect', x: SW / 2, y: SH / 2, width: SW, height: SH, cornerRadius: 28, fill: lin([['#1b2f74', 0], ['#13235c', 0.5], ['#0b1437', 1]], { x: 0, y: -SH / 2 }, { x: 0, y: SH / 2 }) },
    glow('backGlow', undefined, 300, 220, 420, 300, '#60a5fa', 0.16),
    ...tiles,
    glow('recGlow', 'rec', 0, 0, 90, 46, '#ef4444', 0.55),
    rect('recBox', 'rec', 0, 0, 58, 22, { color: '#450a0a' }, 11, { stroke: { color: '#7f1d1d', thickness: 2 } }),
    ell('recDot', 'rec', -12, 0, 9, 9, { color: '#ef4444' }),
    rect('recBar', 'rec', 9, 0, 22, 5, { color: '#fca5a5' }, 2.5),
    glow('neonGlow', 'neon', 4, 0, 150, 130, '#60a5fa', 0.5),
    ell('neonBowl', 'neon', -8, 6, 52, 52, undefined, { stroke: { color: '#93c5fd', thickness: 7 } }),
    rect('neonBar', 'neon', 24, 0, 8, 66, { color: '#93c5fd' }, 4),
    ell('neonBowlCore', 'neon', -8, 6, 52, 52, undefined, { stroke: { color: '#eff6ff', thickness: 2 } }),
    rect('neonBarCore', 'neon', 24, 0, 2.5, 60, { color: '#eff6ff' }, 1.25),
    rect('plank', 'shelf', 0, 0, 132, 7, { color: '#78350f' }, 2),
    ...BOOKS.map(([x, h, w, c], i) => rect(`book${i}`, 'shelf', x, -3.5 - h / 2, w, h, { color: c }, 2)),
    rect('pot', 'shelf', 46, -12, 20, 18, { color: '#c2410c' }, 4),
    ...[[-8, -20, -30], [0, -24, 0], [8, -20, 30]].map(([x, y, r], i) => ell(`leaf${i}`, 'shelf', 46 + x, y - 6, 11, 20, { color: '#16a34a' }, { rotation: r })),
    rect('posterFrame', 'poster', 0, 0, 80, 100, { color: '#78350f' }, 6),
    rect('posterIn', 'poster', 0, 0, 66, 86, { color: '#0b1437' }, 3),
    path('posterPrompt', 'poster', ['M-20 -14 L-8 -4 L-20 6'], stroke('#4ade80', 4)),
    rect('posterCursor', 'poster', 4, 4, 14, 4, { color: '#4ade80' }, 2),
    rect('posterLine0', 'poster', -6, 22, 40, 4, { color: a('#93c5fd', 0.6) }, 2),
    rect('posterLine1', 'poster', -12, 32, 28, 4, { color: a('#c4b5fd', 0.6) }, 2),
    glow('keyGlow', undefined, 200, 300, 320, 260, '#fde68a', 0.16),
    // Thân vẽ trước mặt bàn, tay vẽ sau để đặt lên bàn.
    ...L.shapes.filter((s) => !ARMS.includes(s.id)),
    rect('deskTop', undefined, 312, DESK + 7, 508, 14, wood, 4),
    rect('deskFront', undefined, 312, DESK + 58, 488, 90, lin([['#4a2108', 0], ['#2a1305', 1]], { x: 0, y: -45 }, { x: 0, y: 45 }), 6),
    rect('deskShade', undefined, 312, DESK + 16, 488, 4, { color: a('#000000', 0.25) }, 2),
    rect('deskEdge', undefined, 312, DESK + 1, 504, 2, { color: a('#fde68a', 0.35) }, 1),
    rect('monNeck', undefined, MON.x, DESK - 10, 12, 22, { color: '#334155' }, 3),
    rect('monFoot', undefined, MON.x, DESK - 1, 56, 6, { color: '#475569' }, 3),
    rect('monBody', 'mon', 0, 0, MON.w, MON.h, { color: '#1e293b' }, 10),
    rect('monScreen', 'mon', 0, 0, MON.w - 12, MON.h - 12, { color: '#0b1437' }, 6),
    ...CODE.map(([, w, c], i) => rect(`codeS${i}`, `code${i}`, w / 2, 0, w, 6, { color: c }, 3)),
    rect('cursorS', 'cursor', 4, 0, 6, 10, { color: '#e2e8f0' }, 1),
    rect('camBody', 'cam', 0, 0, 34, 14, { color: '#0f172a' }, 7),
    ell('camLens', 'cam', 0, 0, 8, 8, { color: '#1e3a8a' }, { stroke: { color: '#475569', thickness: 1.5 } }),
    ell('camLed', 'cam', 12, 0, 4, 4, { color: '#ef4444' }),
    ...STEAM.map((_, i) => path(`steamS${i}`, `steam${i}`, 'M0 0 Q-5 -8 0 -16 Q5 -24 0 -32', { ...stroke(a('#e2e8f0', 0.7), 2.5) })),
    rect('mugBody', 'mug', 0, -9, 24, 26, { color: '#f8fafc' }, 5),
    ell('mugHandle', 'mug', 14, -9, 12, 14, undefined, { stroke: { color: '#f8fafc', thickness: 3.5 } }),
    rect('mugBand', 'mug', 0, -10, 24, 6, { color: '#2563eb' }, 0),
    ...L.shapes.filter((s) => ARMS.includes(s.id)),
    path('boom', undefined, ['M446 352 L462 258', 'M462 258 L364 304'], stroke('#334155', 6)),
    ell('boomJoint', undefined, 462, 258, 12, 12, { color: '#475569' }),
    rect('clamp', undefined, 446, DESK + 4, 20, 14, { color: '#1f2937' }, 3),
    rect('micBody', 'mic', 0, 0, 30, 56, lin([['#334155', 0], ['#111827', 1]], { x: -15, y: 0 }, { x: 15, y: 0 }), 14),
    ...[-14, -5, 4].map((dy, i) => rect(`grille${i}`, 'mic', 0, dy, 22, 2, { color: a('#94a3b8', 0.5) }, 1)),
    rect('micRing', 'mic', 0, 14, 32, 5, { color: '#64748b' }, 2.5),
    rect('micHi', 'mic', -8, -6, 4, 30, { color: a('#ffffff', 0.18) }, 2),
  ];

  const armL = (keys) => [
    tr(p + 'armL', 'rotation', keys.map(([f, q, e]) => [f, q.r1, e])),
    tr(p + 'foreL', 'rotation', keys.map(([f, q, e]) => [f, q.r2, e])),
  ];
  const armR = (keys) => [
    tr(p + 'armR', 'rotation', keys.map(([f, q, e]) => [f, q.r1, e])),
    tr(p + 'foreR', 'rotation', keys.map(([f, q, e]) => [f, q.r2, e])),
  ];
  const talkRanges = [[40, 150], [176, 300], [410, 456]];
  const mouthKeys = [[0, 0]];
  talkRanges.forEach(([s, e]) => { for (let f = s; f < e; f += 13) mouthKeys.push([f, 1], [Math.min(e, f + 6 + (f % 4)), 0]); });
  mouthKeys.push([326, 1], [392, 0], [T, 0]);
  const mouthU = uniq(mouthKeys);
  const happy = [[326, 392]];

  const loop = { name: 'loop', fps: 60, duration: T, loop: 'loop', tracks: [
    ...armL([[0, REST_L], [40, REST_L], [62, TALK_L, 'out'], [92, TALK_L2], [122, TALK_L], [150, TALK_L], [174, REST_L, 'in'],
      [200, REST_L], [222, TALK_L2, 'out'], [252, TALK_L], [282, TALK_L2], [306, REST_L, 'in'], [T, REST_L]]),
    ...armR([[0, REST_R], ...[70, 110, 200, 260].flatMap((f) => [[f, REST_R], [f + 6, TAP_R], [f + 12, REST_R]]), [T, REST_R]]),
    tr(p + 'hop', 'rotation', [[0, 0], [62, -3], [150, -2], [176, 0], [222, -3], [306, 0], [T, 0]]),
    tr(p + 'hop', 'y', [[0, 0], [326, 0], [336, -6, 'out'], [348, 0, 'in'], [360, -4, 'out'], [372, 0], [T, 0]]),
    hold(p + 'mouth', 'opacity', mouthU.map(([f, v]) => [f, happy.some(([s, e]) => f >= s && f < e) ? 0 : 1 - v])),
    hold(p + 'mouthOpen', 'opacity', mouthU.map(([f, v]) => [f, happy.some(([s, e]) => f >= s && f < e) ? 1 : v])),
    ...face(p, happy, T).filter((t) => t.target !== p + 'brows'),
    tr(p + 'brows', 'y', [[0, 0], [60, -3], [80, 0], [220, -3], [240, 0], [326, -3], [392, -3], [400, 0], [T, 0]]),
    // Khung 0 phải đủ dòng code: giảm chuyển động chỉ hiện khung đầu.
    ...CODE.map((_, i) => tr(`code${i}`, 'scaleX', [[0, 1], [20, 1, 'in'], [36, 0], [TYPE_AT[i], 0, 'out'], [TYPE_AT[i] + 24, 1], [T, 1]])),
    tr('cursor', 'x', uniq([[0, -MON.w / 2 + 16 + 44, 'hold'], [36, -MON.w / 2 + 16, 'hold'],
      ...TYPE_AT.flatMap((f, i) => [[f, -MON.w / 2 + 16 + CODE[i][0], 'linear'], [f + 24, -MON.w / 2 + 16 + CODE[i][0] + CODE[i][1] + 4, 'hold']]), [T, -MON.w / 2 + 16 + 44]])),
    tr('cursor', 'y', uniq([[0, -MON.h / 2 + 22 + 60, 'hold'], [36, -MON.h / 2 + 22, 'hold'], ...TYPE_AT.map((f, i) => [f, -MON.h / 2 + 22 + i * 15, 'hold']), [T, -MON.h / 2 + 22 + 60]])),
    hold('cursorS', 'opacity', Array.from({ length: T / 30 + 1 }, (_, i) => [i * 30, i % 2 ? 0 : 1])),
    hold('recDot', 'opacity', Array.from({ length: T / 30 + 1 }, (_, i) => [i * 30, i % 2 ? 0.3 : 1])),
    hold('camLed', 'opacity', Array.from({ length: T / 30 + 1 }, (_, i) => [i * 30, i % 2 ? 0.3 : 1])),
    tr('recGlow', 'opacity', [[0, 1], [240, 0.75], [T, 1]]),
    hold('neonGlow', 'opacity', [[0, 1], [210, 0.45], [214, 1], [218, 0.6], [222, 1], [T, 1]]),
    ...STEAM.flatMap(([, d], i) => [
      tr(`steam${i}`, 'y', uniq([[0, -22], [d, -22, 'linear'], [d + 120, -40, 'hold'], [d + 121, -22], [d + 240, -22, 'linear'], [d + 360, -40, 'hold'], [d + 361, -22], [T, -22]])),
      tr(`steam${i}`, 'opacity', uniq([[0, d ? 0 : 0], [d, 0], [d + 30, 0.8], [d + 120, 0, 'hold'], [d + 240, 0], [d + 270, 0.8], [d + 360, 0, 'hold'], [T, 0]])),
    ]),
  ] };

  const invite = { name: 'invite', fps: 60, duration: 72, loop: 'loop', tracks: [
    tr(p + 'armL', 'rotation', [[0, WAVE.r1], [36, WAVE.r1 + 5], [72, WAVE.r1]]),
    tr(p + 'foreL', 'rotation', [[0, WAVE.r2], [18, WAVE.r2 - 16], [36, WAVE.r2], [54, WAVE.r2 - 16], [72, WAVE.r2]]),
    tr(p + 'hop', 'rotation', [[0, -4], [72, -4]]),
    hold(p + 'eyesOpen', 'opacity', [[0, 0]]), hold(p + 'eyesHappy', 'opacity', [[0, 1]]),
    hold(p + 'mouth', 'opacity', [[0, 0]]), hold(p + 'mouthOpen', 'opacity', [[0, 1]]),
    hold(p + 'cheeks', 'opacity', [[0, 0.95]]), hold(p + 'brows', 'y', [[0, -3]]),
  ] };
  const one = (name, tracks) => ({ name, fps: 60, duration: 1, loop: 'oneShot', tracks });

  return { name: 'Studio', width: SW, height: SH, groups, shapes, animations: [
    loop, invite, one('off', []),
    one('look0', [tr(p + 'faceLook', 'x', [[0, 0]]), tr(p + 'pupils', 'x', [[0, 0]]), tr(p + 'faceLook', 'y', [[0, 0]]), tr(p + 'pupils', 'y', [[0, 0]])]),
    one('lookL', [tr(p + 'faceLook', 'x', [[0, -6]]), tr(p + 'pupils', 'x', [[0, -4]])]),
    one('lookR', [tr(p + 'faceLook', 'x', [[0, 6]]), tr(p + 'pupils', 'x', [[0, 4]])]),
    one('lookU', [tr(p + 'faceLook', 'y', [[0, -4]]), tr(p + 'pupils', 'y', [[0, -4]])]),
    one('lookD', [tr(p + 'faceLook', 'y', [[0, 4]]), tr(p + 'pupils', 'y', [[0, 4]])]),
    { name: 'idle', fps: 60, duration: 240, loop: 'loop', tracks: L.idle },
    { name: 'blink', fps: 60, duration: 330, loop: 'loop', tracks: L.blink },
  ], stateMachine: { name: 'Studio', inputs: [
    { name: 'lookX', type: 'number', initial: 0 }, { name: 'lookY', type: 'number', initial: 0 }, { name: 'cta', type: 'bool' },
  ], layers: [
    { name: 'idle', states: [{ name: 'idle', animation: 'idle' }], transitions: [{ from: 'entry', to: 'idle' }] },
    { name: 'blink', states: [{ name: 'blink', animation: 'blink' }], transitions: [{ from: 'entry', to: 'blink' }] },
    { name: 'scene', states: [{ name: 'loop', animation: 'loop' }], transitions: [{ from: 'entry', to: 'loop' }] },
    { name: 'lookBase', states: [{ name: 'look0', animation: 'look0' }], transitions: [{ from: 'entry', to: 'look0' }] },
    { name: 'lookX', states: [{ name: 'lx', blend1d: { input: 'lookX', animations: [{ animation: 'lookL', value: -1 }, { animation: 'lookR', value: 1 }] } }], transitions: [{ from: 'entry', to: 'lx' }] },
    { name: 'lookY', states: [{ name: 'ly', blend1d: { input: 'lookY', animations: [{ animation: 'lookU', value: -1 }, { animation: 'lookD', value: 1 }] } }], transitions: [{ from: 'entry', to: 'ly' }] },
    { name: 'cta', states: [{ name: 'off', animation: 'off' }, { name: 'invite', animation: 'invite' }], transitions: [
      { from: 'entry', to: 'off' },
      { from: 'off', to: 'invite', durationMs: 220, condition: { input: 'cta', value: true } },
      { from: 'invite', to: 'off', durationMs: 280, condition: { input: 'cta', value: false } },
    ] },
  ] } };
}

// ═══ Action ═══
const AW = 380, AH = 300;

function action() {
  const p = 'A_';
  const L = lumi(p, undefined, 270, 286, 0.74);
  const LOW = ik('L', [-104, -92]), HIGH = ik('L', [-110, -132]);
  const upright = (q, tilt = 0) => -(q.r1 + q.r2) + tilt;
  const CHEER = ik('R', [118, -140]);
  const ARCS = [16, 30, 44];
  const MOUTH = -50;
  const arcD = (r) => {
    const cx = MOUTH, c = Math.cos(Math.PI / 6), sn = Math.sin(Math.PI / 6);
    return `M${(cx - r * c).toFixed(1)} ${(-r * sn).toFixed(1)} Q${(cx - r / c).toFixed(1)} 0 ${(cx - r * c).toFixed(1)} ${(r * sn).toFixed(1)}`;
  };

  const groups = [
    ...L.groups,
    { id: 'mega', parent: p + 'handL', x: 0, y: -2, rotation: upright(LOW, -12), scaleX: 1.7, scaleY: 1.7 },
    ...ARCS.map((_, i) => ({ id: `wave${i}`, parent: 'mega', x: 0, y: 0, opacity: 0 })),
  ];
  const ARM_L = ['upperL', 'elbowL', 'lowerL'].map((s) => p + s), HAND_L = ['palmL', 'thumbL'].map((s) => p + s);
  const shapes = [
    ...L.shapes.filter((s) => !ARM_L.includes(s.id) && !HAND_L.includes(s.id)),
    ...L.shapes.filter((s) => ARM_L.includes(s.id)),
    rect('megaHandle', 'mega', -6, 12, 8, 20, { color: '#1e293b' }, 3),
    { id: 'megaCone', type: 'polygon', parent: 'mega', x: 0, y: 0, closed: true, fill: lin([['#fdba74', 0], ['#f97316', 0.5], ['#c2410c', 1]], { x: 0, y: -24 }, { x: 0, y: 24 }),
      points: [{ x: 4, y: -7 }, { x: 4, y: 7 }, { x: MOUTH, y: 24 }, { x: MOUTH, y: -24 }] },
    rect('megaBand', 'mega', -14, 0, 6, 24, { color: '#ffffff' }, 1),
    ell('megaRim', 'mega', MOUTH, 0, 10, 50, { color: '#fed7aa' }, { stroke: { color: '#c2410c', thickness: 2 } }),
    ell('megaBack', 'mega', 6, 0, 8, 16, { color: '#1e293b' }),
    ...ARCS.map((r, i) => path(`waveS${i}`, `wave${i}`, arcD(r), stroke('#f97316', 3.2))),
    ...L.shapes.filter((s) => HAND_L.includes(s.id)),
  ];

  const B = {
    [`${p}armL|rotation`]: LOW.r1, [`${p}foreL|rotation`]: LOW.r2, 'mega|rotation': upright(LOW, -12),
    [`${p}armR|rotation`]: -18, [`${p}foreR|rotation`]: 28,
    [`${p}hop|y`]: 0, [`${p}hop|scaleY`]: 1, [`${p}hop|scaleX`]: 1,
    [`${p}eyesOpen|opacity`]: 1, [`${p}eyesHappy|opacity`]: 0, [`${p}mouth|opacity`]: 1, [`${p}mouthOpen|opacity`]: 0,
    [`${p}cheeks|opacity`]: 0.6, [`${p}brows|y`]: 0, [`${p}pupils|x`]: -3, [`${p}pupils|y`]: -1, [`${p}faceLook|x`]: -3,
    ...Object.fromEntries(ARCS.flatMap((_, i) => [[`wave${i}|opacity`, 0], [`wave${i}|scaleX`, 0.6], [`wave${i}|scaleY`, 0.6]])),
  };
  const H0 = 18;
  const pulse = (i, start) => {
    const t = start + i * 6;
    return [[t, 0], [t + 6, 1], [t + 22, 0]];
  };
  const go = anim('go', 110, B, [
    tr(p + 'armL', 'rotation', [[0, LOW.r1], [H0, HIGH.r1, 'out'], [H0 + 4, HIGH.r1 - 4], [H0 + 10, HIGH.r1]]),
    tr(p + 'foreL', 'rotation', [[0, LOW.r2], [H0, HIGH.r2, 'out'], [H0 + 10, HIGH.r2]]),
    tr('mega', 'rotation', [[0, upright(LOW, -12)], [H0, upright(HIGH, -6), 'out'], [H0 + 4, upright(HIGH, -10)], [H0 + 10, upright(HIGH, -6)]]),
    tr(p + 'hop', 'y', [[0, 0], [H0 - 6, 0, 'out'], [H0 + 4, -10, 'in'], [H0 + 16, 0]]),
    tr(p + 'hop', 'scaleY', [[0, 1], [H0 - 6, 0.94], [H0 + 4, 1.05], [H0 + 16, 1]]),
    tr(p + 'armR', 'rotation', [[0, -18], [H0, -18], [H0 + 12, CHEER.r1, 'out'], [110, CHEER.r1 + 4]]),
    tr(p + 'foreR', 'rotation', [[0, 28], [H0 + 12, CHEER.r2], [110, CHEER.r2]]),
    hold(p + 'eyesOpen', 'opacity', [[0, 1], [H0, 0]]), hold(p + 'eyesHappy', 'opacity', [[0, 0], [H0, 1]]),
    hold(p + 'mouth', 'opacity', [[0, 1], [H0 - 4, 0]]), hold(p + 'mouthOpen', 'opacity', [[0, 0], [H0 - 4, 1]]),
    tr(p + 'cheeks', 'opacity', [[0, 0.6], [H0, 0.95]]), tr(p + 'brows', 'y', [[0, 0], [H0, -4]]),
    ...ARCS.flatMap((_, i) => [
      tr(`wave${i}`, 'opacity', [[0, 0], ...pulse(i, H0), ...pulse(i, H0 + 30).slice(1), [110, 0]]),
      tr(`wave${i}`, 'scaleX', [[0, 0.6], [H0 + i * 6, 0.6], [H0 + i * 6 + 22, 1.15], [H0 + 30 + i * 6, 0.6], [H0 + 30 + i * 6 + 22, 1.15], [110, 1.15]]),
      tr(`wave${i}`, 'scaleY', [[0, 0.6], [H0 + i * 6, 0.6], [H0 + i * 6 + 22, 1.15], [H0 + 30 + i * 6, 0.6], [H0 + 30 + i * 6 + 22, 1.15], [110, 1.15]]),
    ]),
  ]);

  return { name: 'Action', width: AW, height: AH, groups, shapes, animations: [
    anim('ready', 1, B, []), go, holdOf('done', go, B, p),
    { name: 'idle', fps: 60, duration: 240, loop: 'loop', tracks: L.idle },
    { name: 'blink', fps: 60, duration: 330, loop: 'loop', tracks: L.blink },
  ], stateMachine: { name: 'Action', inputs: [{ name: 'go', type: 'trigger' }, { name: 'still', type: 'number', initial: 0 }], layers: [
    { name: 'idle', states: [{ name: 'idle', animation: 'idle' }], transitions: [{ from: 'entry', to: 'idle' }] },
    { name: 'blink', states: [{ name: 'blink', animation: 'blink' }], transitions: [{ from: 'entry', to: 'blink' }] },
    { name: 'act', states: [{ name: 'ready', animation: 'ready' }, { name: 'go', animation: 'go' }, { name: 'done', animation: 'done' }], transitions: [
      { from: 'entry', to: 'ready' },
      { from: 'ready', to: 'done', condition: { input: 'still', op: '==', value: 1 } },
      { from: 'ready', to: 'go', durationMs: 100, condition: { input: 'go' } },
      { from: 'go', to: 'done', durationMs: 200, exitTimeMs: msOf(110) },
    ] },
  ] } };
}

export const studioArtboard = studio();
export const actionArtboard = action();
