// 3 cảnh cho các section dưới hero. Lumi nhân bản từ khung hero (lumi-spec), đổi tiền tố id.
import { lumiArtboard } from './lumi-spec.mjs';

const W = 480, H = 360;
const a = (hex, alpha) => '#' + Math.round(alpha * 255).toString(16).padStart(2, '0') + hex.slice(1);
const lin = (stops, start, end) => ({ gradient: { type: 'linear', stops: stops.map(([color, position]) => ({ color, position })), start, end } });
const rad = (stops, start, end) => ({ gradient: { type: 'radial', stops: stops.map(([color, position]) => ({ color, position })), start, end } });
const stroke = (color, thickness, extra = {}) => ({ stroke: { color, thickness, cap: 'round', join: 'round', ...extra } });

// Path đơn giản (chỉ M/L/Q) → subpath cho writer, copy gọn từ lumi-spec
function sub(d) {
  const t = d.match(/[MLQZ]|-?\d*\.?\d+/gi); let i = 0, op = ''; const n = () => parseFloat(t[i++]);
  const pts = []; let closed = false; const deg = (x, y) => (Math.atan2(y, x) * 180) / Math.PI;
  while (i < t.length) {
    if (/[MLQZ]/i.test(t[i])) op = t[i++].toUpperCase();
    if (op === 'M' || op === 'L') { pts.push({ x: n(), y: n() }); op = 'L'; }
    else if (op === 'Q') { const p0 = pts[pts.length - 1]; const qx = n(), qy = n(), x = n(), y = n();
      p0.out = [p0.x + (2 / 3) * (qx - p0.x), p0.y + (2 / 3) * (qy - p0.y)]; pts.push({ x, y, in: [x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y)] }); }
    else if (op === 'Z') { closed = true; op = ''; }
  }
  if (closed && pts.length > 1) { const f = pts[0], l = pts[pts.length - 1]; if (Math.abs(f.x - l.x) < 1e-6 && Math.abs(f.y - l.y) < 1e-6) { f.in = l.in; pts.pop(); } }
  return { closed, points: pts.map((p) => {
    if (!p.in && !p.out) return { x: p.x, y: p.y };
    const o = p.out ? [p.out[0] - p.x, p.out[1] - p.y] : null, ii = p.in ? [p.in[0] - p.x, p.in[1] - p.y] : null;
    return { x: p.x, y: p.y, cubic: { rotation: o ? deg(...o) : deg(-ii[0], -ii[1]), outDistance: o ? Math.hypot(...o) : 0, inRotation: ii ? deg(...ii) : deg(-o[0], -o[1]), inDistance: ii ? Math.hypot(...ii) : 0 } };
  }) };
}
const path = (id, parent, d, paint, x = 0, y = 0) => ({ id, type: 'polygon', parent, x, y, subpaths: [].concat(d).map(sub), ...paint });

// Track kiểu [frame, value, interp-từ-key-này]
const EASE = { cubic: 'ease-in-out', linear: 'linear', hold: 'hold', out: 'emphasized-decel', in: 'emphasized-accel', back: 'ease-out-back' };
const tr = (target, property, frames) => ({ target, property, keyframes: frames.map(([frame, value], i) => {
  const prev = frames[i - 1]; const e = i === 0 ? undefined : EASE[prev[2] ?? 'cubic'] ?? prev[2];
  return e ? { frame, value, easing: e } : { frame, value };
}) });

// Nhân bản Lumi: đổi tiền tố, đặt gốc ở (x,y) với tỉ lệ s; bỏ sao (của hero) và tuỳ chọn bóng.
function lumi(p, parent, x, y, s, pose = {}) {
  const skip = (id) => id === 'sparkles' || id.startsWith('spark');
  const groups = lumiArtboard.groups.filter((g) => !skip(g.id)).map((g) => {
    const out = { ...g, id: p + g.id, parent: g.parent ? p + g.parent : parent };
    if (g.id === 'lumi') Object.assign(out, { x, y, scaleX: s, scaleY: s });
    if (pose[g.id] !== undefined) out.rotation = pose[g.id];
    return out;
  });
  const shapes = lumiArtboard.shapes.filter((sh) => !skip(sh.id)).map((sh) => ({ ...sh, id: p + sh.id, parent: p + sh.parent }));
  // idle + chớp mắt của hero, đổi target (bỏ track tay để cảnh tự điều khiển tay)
  const pick = (name, dropArms) => lumiArtboard.animations.find((an) => an.name === name).tracks
    .filter((t) => !(dropArms && /^(arm|fore)/.test(t.target)))
    .map((t) => ({ ...t, target: p + t.target }));
  return { groups, shapes, idle: pick('idle', true), blink: pick('blink') };
}
// Bật/tắt mặt cười trong khoảng [from, to]
const smile = (p, from, to) => [
  tr(p + 'eyesOpen', 'opacity', [[0, 1, 'hold'], [from, 0, 'hold'], [to, 1, 'hold']]),
  tr(p + 'eyesHappy', 'opacity', [[0, 0, 'hold'], [from, 1, 'hold'], [to, 0, 'hold']]),
  tr(p + 'mouth', 'opacity', [[0, 1, 'hold'], [from, 0, 'hold'], [to, 1, 'hold']]),
  tr(p + 'mouthOpen', 'opacity', [[0, 0, 'hold'], [from, 1, 'hold'], [to, 0, 'hold']]),
  tr(p + 'cheeks', 'opacity', [[0, 0.6], [from - 8, 0.6], [from, 0.9], [to - 8, 0.9], [to, 0.6]]),
];

// Nền sân khấu chung: xanh đêm chuyển sắc, bo 28
const stage = (id) => ({ id, type: 'rect', x: W / 2, y: H / 2, width: W, height: H, cornerRadius: 28, fill: lin([['#1b2f74', 0], ['#0f1d4f', 0.55], ['#0b1437', 1]], { x: 0, y: -H / 2 }, { x: 0, y: H / 2 }) });
const glowDot = (id, parent, x, y, r, color, alpha) => ({ id, type: 'ellipse', parent, x, y, width: r * 2, height: r * 2, fill: rad([[a(color, alpha), 0], [a(color, 0), 1]], { x: 0, y: 0 }, { x: r, y: 0 }) });
const Q = ['M-4.6 -4 Q-4.6 -9.5 0.4 -9.5 Q5.6 -9.5 5.6 -4.6 Q5.6 -0.8 0.4 1.2 L0.4 3.6'];
const CHECK = 'M-5.5 0.5 L-1.8 4.2 L5.8 -4.4';

// State machine chung của cảnh: Lumi thở + chớp mắt + vòng lặp của cảnh (lớp sau đè lớp trước)
const sceneSM = (name) => ({ name, layers: [
  { name: 'idle', states: [{ name: 'idle', animation: 'idle' }], transitions: [{ from: 'entry', to: 'idle' }] },
  { name: 'blink', states: [{ name: 'blink', animation: 'blink' }], transitions: [{ from: 'entry', to: 'blink' }] },
  { name: 'scene', states: [{ name: 'loop', animation: 'loop' }], transitions: [{ from: 'entry', to: 'loop' }] },
] });

const toRad = (d) => (d * Math.PI) / 180;
const rotv = (deg, [x, y]) => [x * Math.cos(toRad(deg)) - y * Math.sin(toRad(deg)), x * Math.sin(toRad(deg)) + y * Math.cos(toRad(deg))];
// Bật mặt cười trong các khoảng [from,to]; from<=0 nghĩa là cười ngay từ frame 0
function happy(p, spans, dur) {
  const state0 = spans.some(([f]) => f <= 0);
  const ev = [];
  for (const [f, t] of spans) { if (f > 0) ev.push([f, 1]); if (t < dur) ev.push([t, 0]); }
  ev.sort((x, y) => x[0] - y[0]);
  const last = ev.length ? ev[ev.length - 1][1] : state0 ? 1 : 0;
  const hold = (on, off) => [[0, state0 ? on : off, 'hold'], ...ev.map(([f, v]) => [f, v ? on : off, 'hold']), [dur, last ? on : off]];
  const cheeks = [[0, state0 ? 0.9 : 0.6]];
  for (const [f, v] of ev) cheeks.push([f - 8, v ? 0.6 : 0.9], [f, v ? 0.9 : 0.6]);
  cheeks.push([dur, last ? 0.9 : 0.6]);
  return [
    tr(p + 'eyesOpen', 'opacity', hold(0, 1)), tr(p + 'eyesHappy', 'opacity', hold(1, 0)),
    tr(p + 'mouth', 'opacity', hold(0, 1)), tr(p + 'mouthOpen', 'opacity', hold(1, 0)),
    tr(p + 'cheeks', 'opacity', cheeks),
  ];
}
const star4 = (id, parent, x, y, s, color) => ({ id, type: 'polygon', parent, x, y, closed: true, fill: { color },
  points: Array.from({ length: 8 }, (_, k) => { const r = k % 2 ? s * 0.2 : s / 2; const t = (k * Math.PI) / 4 - Math.PI / 2; return { x: r * Math.cos(t), y: r * Math.sin(t) }; }) });

// ─── 1. Study: Lumi chấm từng topic trên bảng, "?" thành thanh kỹ năng ───
function study() {
  const p = 'S_', s = 0.78, rootY = 312, M = 23, DUR = 600;
  const RB = 382, RREST = 388;
  const L = lumi(p, undefined, RREST, rootY, s, {});
  const ROWS = [195, 222, 249, 276];
  const TOPIC = [
    { c: '#f97316', g: '#ffffff', lv: 0.82, bar: '#22c55e' },
    { c: '#2563eb', g: '#ffffff', lv: 0.72, bar: '#22c55e' },
    { c: '#facc15', g: '#422006', lv: 0.64, bar: '#eab308' },
    { c: '#0f172a', g: '#38bdf8', lv: 0.35, bar: '#ef4444' },
  ];
  const TRACK = 56, XS = 262, CX = 195;
  const LEN = TOPIC.map((tp) => TRACK * tp.lv);
  const wipe = (i) => 70 + (3 - i) * 5;
  const T0 = (i) => 120 + i * 102, TL = (i) => T0(i) + 36, TE = (i) => TL(i) + 42;
  const smooth = (x) => x * x * (3 - 2 * x), eo = (x) => 1 - (1 - x) ** 3, ei = (x) => x ** 3;
  const lerp = (x, y, k) => x + (y - x) * k;
  // Nét bút hơi nhanh dần rồi chậm lại, không đứng hẳn ở hai đầu
  const pen = (u) => 0.85 * smooth(u) + 0.15 * u;

  // IK hai khớp cho tay trái (đối xứng với tay phải): đích là đầu bút, khuỷu luôn chúi xuống
  const l1 = 27, l2 = 27 + M;
  const armIK = (sh, tip) => {
    let vx = (sh[0] - tip[0]) / s, vy = (tip[1] - sh[1]) / s;
    const d = Math.hypot(vx, vy), dc = Math.min(Math.max(d, l2 - l1 + 1), l1 + l2 - 0.5);
    vx *= dc / d; vy *= dc / d;
    const r2 = -Math.acos((dc * dc - l1 * l1 - l2 * l2) / (2 * l1 * l2));
    const h1 = Math.atan2(vy, vx) - Math.atan2(l2 * Math.sin(r2), l1 + l2 * Math.cos(r2));
    return [-((h1 * 180) / Math.PI - 90), -((r2 * 180) / Math.PI)];
  };

  // Đường đi của đầu bút theo từng hàng: lơ lửng, hạ xuống chỗ "?", kéo thành thanh, nhấc lên theo cung
  const hoverPt = (i) => [XS + 4, ROWS[i] - 14];
  const endPt = (i) => [XS + LEN[i] + 14, ROWS[i] - 13];
  const evs = [];
  ROWS.forEach((y, i) => {
    const seg = (f0, f1, A, B, e, bulge) => evs.push({ f0, f1, at: (f) => { const k = e((f - f0) / (f1 - f0)); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - bulge * Math.sin(Math.PI * k)]; } });
    const from = i ? endPt(i - 1) : [XS + 34, ROWS[0] - 26];
    seg(T0(i) + 10, TL(i) - 6, from, hoverPt(i), eo, 8);
    seg(TL(i) - 6, TL(i), hoverPt(i), [XS, y], ei, 0);
    evs.push({ f0: TL(i), f1: TE(i), at: (f) => { const u = (f - TL(i)) / (TE(i) - TL(i)); return [XS + LEN[i] * pen(u), y + 0.9 * Math.sin(u * Math.PI * 2.2) * (1 - 0.3 * u)]; } });
    seg(TE(i), TE(i) + 8, [XS + LEN[i], y], [XS + LEN[i] + 7, y - 5], eo, 0);
    seg(TE(i) + 8, TE(i) + 22, [XS + LEN[i] + 7, y - 5], endPt(i), smooth, 4);
  });
  const tipAt = (f) => {
    const e = evs.find((v) => f >= v.f0 && f <= v.f1);
    if (e) return e.at(f);
    const done = evs.filter((v) => v.f1 < f);
    return done.length ? done[done.length - 1].at(done[done.length - 1].f1) : evs[0].at(evs[0].f0);
  };
  // Thân nghiêng vào bảng trước khi tay đi, trôi ra theo nét kéo, rồi ổn định lại
  const rk = [[0, RREST]];
  ROWS.forEach((_, i) => rk.push([T0(i), i ? RB : RREST], [T0(i) + 14, RB - 8], [TL(i), RB - 8], [TE(i), RB + 6], [TE(i) + 22, RB]));
  rk.push([TE(3) + 28, RB], [TE(3) + 58, RREST], [DUR, RREST]);
  const rootAt = (f) => { let i = 0; while (rk[i + 1][0] < f) i++; const [f0, v0] = rk[i], [f1, v1] = rk[i + 1]; return lerp(v0, v1, smooth((f - f0) / (f1 - f0))); };
  const wt = (f) => smooth(Math.min(1, Math.max(0, (f - 124) / 22))) * (1 - smooth(Math.min(1, Math.max(0, (f - TE(3) - 22) / 34))));
  const REST_L = [28, -16];

  const groups = [
    { id: 'win', x: 84, y: 86 }, { id: 'cloud', parent: 'win', x: 0, y: -14 },
    { id: 'minH', x: 182, y: 66 },
    ...ROWS.flatMap((y, i) => [
      { id: `chip${i}`, x: CX, y },
      { id: `gl${i}`, parent: `chip${i}`, x: -37, y: 0 },
      { id: `bar${i}`, x: XS, y },
      { id: `fill${i}`, parent: `bar${i}`, x: 0, y: 0 },
      { id: `q${i}`, x: XS + 9, y },
      { id: `hit${i}`, x: XS, y, scaleX: 0, scaleY: 0 },
    ]),
    ...L.groups,
    { id: 'mk', parent: p + 'handL', x: 0, y: 0 },
  ];
  const glyph = (i) => {
    const gp = `gl${i}`, col = TOPIC[i].g;
    if (i === 0) return [path('g0a', gp, ['M-3 -4 L-7 0 L-3 4', 'M3 -4 L7 0 L3 4', 'M1 -5 L-1 5'], stroke(col, 2.3))];
    if (i === 1) return [path('g1a', gp, ['M-2 -6 L-3.5 6', 'M3.5 -6 L2 6', 'M-6.5 -2 L6.5 -2', 'M-6.5 2.5 L6.5 2.5'], stroke(col, 2.3))];
    if (i === 2) return [path('g2a', gp, ['M-1.5 -6 Q-4.5 -6 -4.5 -3 L-4.5 -1.5 Q-4.5 0 -7 0 Q-4.5 0 -4.5 1.5 L-4.5 3 Q-4.5 6 -1.5 6', 'M1.5 -6 Q4.5 -6 4.5 -3 L4.5 -1.5 Q4.5 0 7 0 Q4.5 0 4.5 1.5 L4.5 3 Q4.5 6 1.5 6'], stroke(col, 2.3))];
    return [
      ...[0, 60, 120].map((r) => ({ id: `g3e${r}`, type: 'ellipse', parent: gp, x: 0, y: 0, width: 19, height: 7.5, rotation: r, stroke: { color: col, thickness: 1.7 } })),
      { id: 'g3n', type: 'ellipse', parent: gp, x: 0, y: 0, width: 4, height: 4, fill: { color: col } },
    ];
  };
  const shapes = [
    // Nền sáng để góc vuông: khung HTML bo 28px và cắt góc, nên không lộ màu nền khung ở góc khi canvas phóng to.
    { id: 'bg', type: 'rect', x: W / 2, y: H / 2, width: W, height: H, fill: lin([['#d6e4f7', 0], ['#c2d5ee', 1]], { x: 0, y: -H / 2 }, { x: 0, y: H / 2 }) },
    { id: 'floor', type: 'rect', x: W / 2, y: 330, width: W, height: 60, fill: lin([['#aec3e0', 0], ['#9bb3d7', 1]], { x: 0, y: -30 }, { x: 0, y: 30 }), clipBy: 'bg' },
    { id: 'base', type: 'rect', x: W / 2, y: 298, width: W, height: 6, fill: { color: '#8aa3c9' } },
    { id: 'winFrame', type: 'rect', parent: 'win', x: 0, y: 0, width: 100, height: 92, cornerRadius: 10, fill: lin([['#bfe0ff', 0], ['#eaf5ff', 1]], { x: 0, y: -46 }, { x: 0, y: 46 }), stroke: { color: '#1e293b', thickness: 2.6 } },
    glowDot('sunGlow', 'win', 26, -22, 26, '#fde68a', 0.6),
    { id: 'sun', type: 'ellipse', parent: 'win', x: 26, y: -22, width: 16, height: 16, fill: { color: '#fde68a' } },
    { id: 'cloudA', type: 'ellipse', parent: 'cloud', x: 0, y: 0, width: 34, height: 12, fill: { color: '#ffffff' }, clipBy: 'winFrame' },
    { id: 'cloudB', type: 'ellipse', parent: 'cloud', x: -8, y: -6, width: 18, height: 14, fill: { color: '#ffffff' }, clipBy: 'winFrame' },
    { id: 'winBarV', type: 'rect', parent: 'win', x: 0, y: 0, width: 4, height: 90, fill: { color: '#ffffff' }, stroke: { color: '#1e293b', thickness: 1.4 } },
    { id: 'winBarH', type: 'rect', parent: 'win', x: 0, y: 6, width: 98, height: 4, fill: { color: '#ffffff' }, stroke: { color: '#1e293b', thickness: 1.4 } },
    { id: 'sill', type: 'rect', x: 84, y: 136, width: 116, height: 7, cornerRadius: 3.5, fill: { color: '#ffffff' }, stroke: { color: '#1e293b', thickness: 2 } },
    { id: 'clock', type: 'ellipse', x: 182, y: 66, width: 44, height: 44, fill: { color: '#ffffff' }, stroke: { color: '#1e293b', thickness: 2.8 } },
    ...[[0, -16], [16, 0], [0, 16], [-16, 0]].map(([x, y], i) => ({ id: `tick${i}`, type: 'ellipse', x: 182 + x, y: 66 + y, width: 3.4, height: 3.4, fill: { color: '#334155' } })),
    path('hourH', undefined, 'M0 0 L6 -7', stroke('#1e293b', 3), 182, 66),
    path('minS', 'minH', 'M0 0 L0 -15', stroke('#2563eb', 2.4)),
    { id: 'clockPin', type: 'ellipse', x: 182, y: 66, width: 5, height: 5, fill: { color: '#1e293b' } },
    { id: 'note0', type: 'rect', x: 262, y: 82, width: 34, height: 34, rotation: -5, fill: { color: '#fcd34d' }, stroke: { color: '#92400e', thickness: 1.8 } },
    { id: 'note1', type: 'rect', x: 312, y: 70, width: 34, height: 34, rotation: 4, fill: { color: '#f9a8d4' }, stroke: { color: '#9d174d', thickness: 1.8 } },
    { id: 'note2', type: 'rect', x: 362, y: 88, width: 34, height: 34, rotation: -3, fill: { color: '#93c5fd' }, stroke: { color: '#1e40af', thickness: 1.8 } },
    ...[[262, 76, -5], [312, 64, 4], [362, 82, -3]].flatMap(([x, y, r], i) => [
      { id: `nl${i}a`, type: 'rect', x, y, width: 20, height: 3, rotation: r, cornerRadius: 1.5, fill: { color: a('#334155', 0.45) } },
      { id: `nl${i}b`, type: 'rect', x, y: y + 9, width: 14, height: 3, rotation: r, cornerRadius: 1.5, fill: { color: a('#334155', 0.3) } },
    ]),
    ...[[-34, -26, '#4ade80'], [-14, -34, '#22c55e'], [4, -38, '#16a34a'], [22, -32, '#4ade80'], [38, -22, '#22c55e']].map(([rz, h, c], i) => ({ id: `leaf${i}`, type: 'ellipse', x: 28 + rz * 0.9, y: 288 + h, width: 14, height: 46, rotation: rz, fill: { color: c }, stroke: { color: '#14532d', thickness: 1.8 } })),
    path('pot', undefined, 'M14 288 L42 288 L38 312 L18 312 Z', { fill: { color: '#fb923c' }, stroke: { color: '#9a3412', thickness: 2.2, cap: 'round', join: 'round' } }),
    { id: 'potSh', type: 'ellipse', x: 28, y: 313, width: 48, height: 9, fill: { color: a('#0f172a', 0.22) } },
    { id: 'boardSh', type: 'rect', x: 235, y: 227, width: 206, height: 146, cornerRadius: 12, fill: { color: a('#0f172a', 0.16) } },
    { id: 'board', type: 'rect', x: 229, y: 220, width: 206, height: 146, cornerRadius: 12, fill: { color: '#fafcff' }, stroke: { color: '#1e293b', thickness: 2.8 } },
    { id: 'bTitle', type: 'rect', x: 182, y: 166, width: 76, height: 8, cornerRadius: 4, fill: { color: '#1e293b' } },
    { id: 'bSub', type: 'rect', x: 198, y: 178, width: 108, height: 5, cornerRadius: 2.5, fill: { color: '#cbd5e1' } },
    { id: 'tray', type: 'rect', x: 229, y: 296, width: 170, height: 6, cornerRadius: 3, fill: { color: '#94a3b8' } },
    ...ROWS.flatMap((y, i) => [
      { id: `chipBg${i}`, type: 'rect', parent: `chip${i}`, x: 0, y: 0, width: 106, height: 22, cornerRadius: 8, fill: { color: '#ffffff' }, stroke: { color: '#334155', thickness: 2 } },
      { id: `badge${i}`, type: 'rect', parent: `gl${i}`, x: 0, y: 0, width: 26, height: 18, cornerRadius: 5, fill: { color: TOPIC[i].c }, stroke: { color: '#1e293b', thickness: 1.8 } },
      ...glyph(i),
      { id: `stubA${i}`, type: 'rect', parent: `chip${i}`, x: 12, y: -3.5, width: 44, height: 4, cornerRadius: 2, fill: { color: '#94a3b8' } },
      { id: `stubB${i}`, type: 'rect', parent: `chip${i}`, x: 4, y: 4, width: 28, height: 3, cornerRadius: 1.5, fill: { color: '#cbd5e1' } },
      { id: `trk${i}`, type: 'rect', parent: `bar${i}`, x: TRACK / 2, y: 0, width: TRACK + 4, height: 13, cornerRadius: 6.5, fill: { color: '#cbd5e1' }, stroke: { color: '#1e293b', thickness: 1.8 } },
      { id: `fl${i}`, type: 'rect', parent: `fill${i}`, x: LEN[i] / 2, y: 0, width: LEN[i], height: 9, cornerRadius: 4.5, fill: { color: TOPIC[i].bar } },
      path(`qS${i}`, `q${i}`, Q, stroke('#1d4ed8', 3.6)),
      { id: `qD${i}`, type: 'ellipse', parent: `q${i}`, x: 0.4, y: 8, width: 4.2, height: 4.2, fill: { color: '#1d4ed8' } },
    ]),
    { id: 'footSh', type: 'ellipse', x: 388, y: 316, width: 130, height: 12, fill: { color: a('#0f172a', 0.2) } },
    ...L.shapes,
    // Đầu bút nằm ở phía +y của nhóm bút (điểm chạm khi giải tay)
    { id: 'mkBody', type: 'rect', parent: 'mk', x: 0, y: 10, width: 7, height: 16, cornerRadius: 3, fill: { color: '#f97316' }, stroke: { color: '#7c2d12', thickness: 1.4 } },
    { id: 'mkCap', type: 'rect', parent: 'mk', x: 0, y: -1, width: 8, height: 10, cornerRadius: 3, fill: { color: '#2563eb' }, stroke: { color: '#172554', thickness: 1.4 } },
    { id: 'mkNib', type: 'rect', parent: 'mk', x: 0, y: 19, width: 4.4, height: 8, cornerRadius: 2, fill: { color: '#1e293b' } },
    ...ROWS.map((_, i) => ({ id: `hitR${i}`, type: 'ellipse', parent: `hit${i}`, x: 0, y: 0, width: 16, height: 16, stroke: { color: '#2563eb', thickness: 2 } })),
  ];

  const t = [];
  const rootK = [[0, RREST, 'cubic']], aK = [[0, REST_L[0], 'cubic']], fK = [[0, REST_L[1], 'cubic']];
  for (let f = 117; f <= 570; f += 3) {
    const w = wt(f), q = armIK([rootAt(f) - 74 * s, rootY - 100 * s], tipAt(f));
    rootK.push([f, rootAt(f), 'linear']); aK.push([f, lerp(REST_L[0], q[0], w), 'linear']); fK.push([f, lerp(REST_L[1], q[1], w), 'linear']);
  }
  rootK.push([DUR, RREST]); aK.push([DUR, REST_L[0]]); fK.push([DUR, REST_L[1]]);
  t.push(tr(p + 'lumi', 'x', rootK), tr(p + 'armL', 'rotation', aK), tr(p + 'foreL', 'rotation', fK));

  // Mắt đi trước, đầu theo sau, tay đi sau cùng
  const PY = [-4, -2, 1, 3], FY = [-3, -1.5, 0.5, 2];
  const px = [[0, 0], [T0(0) - 2, 0]], py = [[0, 0], [T0(0) - 2, 0]], fx = [[0, 0], [T0(0) + 2, 0]], fy = [[0, 0], [T0(0) + 2, 0]];
  ROWS.forEach((_, i) => {
    px.push([T0(i) + 2, -4], [TL(i) - 3, -4.5], [TE(i) - 3, -2], [TE(i) + 14, -4]);
    py.push([T0(i) + 2, PY[i]]);
    fx.push([T0(i) + 6, -3]);
    fy.push([T0(i) + 8, FY[i]]);
  });
  px.push([TE(3) + 30, -4], [TE(3) + 44, 0], [DUR, 0]); py.push([TE(3) + 30, PY[3]], [TE(3) + 44, 0], [DUR, 0]);
  fx.push([TE(3) + 36, -3], [TE(3) + 50, 0], [DUR, 0]); fy.push([TE(3) + 36, FY[3]], [TE(3) + 50, 0], [DUR, 0]);
  t.push(tr(p + 'pupils', 'x', px), tr(p + 'pupils', 'y', py), tr(p + 'faceLook', 'x', fx), tr(p + 'faceLook', 'y', fy));
  t.push(...happy(p, [[0, 70], [TE(3) + 50, DUR]], DUR));

  // Mỗi lần đổi hàng thân nhún xuống rồi bật nhẹ; chạm bút thì lún một chút
  const hy = [[0, 0]], hsy = [[0, 1]], hsx = [[0, 1]];
  ROWS.forEach((_, i) => {
    const a0 = T0(i);
    hy.push([a0, 0], [a0 + 7, -3, 'out'], [a0 + 15, 0, 'in']);
    hsy.push([a0, 1], [a0 + 4, 0.965], [a0 + 9, 1.03], [a0 + 17, 1], [TL(i), 1], [TL(i) + 3, 0.98], [TL(i) + 10, 1]);
    hsx.push([a0, 1], [a0 + 4, 1.03], [a0 + 9, 0.985], [a0 + 17, 1], [TL(i), 1], [TL(i) + 3, 1.015], [TL(i) + 10, 1]);
  });
  const bk = TE(3) + 30;
  hy.push([bk, 0], [bk + 8, -4, 'out'], [bk + 18, 0, 'in'], [DUR, 0]);
  hsy.push([bk, 1], [bk + 4, 0.97], [bk + 11, 1.03], [bk + 20, 1], [DUR, 1]);
  hsx.push([bk, 1], [bk + 4, 1.03], [bk + 11, 0.985], [bk + 20, 1], [DUR, 1]);
  t.push(tr(p + 'hop', 'y', hy), tr(p + 'hop', 'scaleY', hsy), tr(p + 'hop', 'scaleX', hsx));

  ROWS.forEach((_, i) => {
    const tl = TL(i), te = TE(i), wp = wipe(i), qa = 92 + i * 6;
    // Đầu phải của thanh luôn bằng x của đầu bút: cùng hàm pen() với tipAt
    const fill = [[0, 1], [wp, 1], [wp + 16, 0, 'in'], [tl, 0, 'linear']];
    for (let f = tl + 3; f < te; f += 3) fill.push([f, pen((f - tl) / (te - tl)), 'linear']);
    fill.push([te, 1, 'cubic'], [DUR, 1]);
    t.push(tr(`fill${i}`, 'scaleX', fill));
    t.push(tr(`trk${i}`, 'opacity', [[0, 1], [wp + 8, 1], [wp + 20, 0], [tl - 3, 0], [tl + 3, 1], [DUR, 1]]));
    t.push(tr(`q${i}`, 'scaleX', [[0, 0], [qa, 0], [qa + 14, 1, 'back'], [tl - 4, 1], [tl, 1.25, 'out'], [tl + 9, 0, 'in'], [DUR, 0]]));
    t.push(tr(`q${i}`, 'scaleY', [[0, 0], [qa, 0], [qa + 14, 1, 'back'], [tl - 4, 1], [tl, 0.7, 'out'], [tl + 9, 0, 'in'], [DUR, 0]]));
    t.push(tr(`hit${i}`, 'scaleX', [[0, 0], [tl, 0], [tl + 14, 1.4, 'out'], [DUR, 1.4]]), tr(`hit${i}`, 'scaleY', [[0, 0], [tl, 0], [tl + 14, 1.4, 'out'], [DUR, 1.4]]));
    t.push(tr(`hit${i}`, 'opacity', [[0, 0], [tl, 0], [tl + 1, 0.9, 'out'], [tl + 14, 0], [DUR, 0]]));
  });
  t.push(tr('minH', 'rotation', [[0, 0, 'linear'], [DUR, 360]]));
  t.push(tr('cloud', 'x', [[0, -22], [300, 22], [DUR, -22]]));
  t.push(tr('sunGlow', 'opacity', [[0, 0.8], [300, 1], [DUR, 0.8]]));
  return { name: 'Study', width: W, height: H, groups, shapes, animations: [
    { name: 'loop', fps: 60, duration: DUR, loop: 'loop', tracks: t },
    { name: 'idle', fps: 60, duration: 240, loop: 'loop', tracks: L.idle },
    { name: 'blink', fps: 60, duration: 330, loop: 'loop', tracks: L.blink },
  ], stateMachine: sceneSM('Study') };
}

// ─── 4. Start: Lumi chạm từng bước đăng ký trong cửa sổ app (tài khoản → đánh giá → gợi ý khoá) ───
function start() {
  const p = 'T_', s = 0.8, rootY = 312, M = 6, DUR = 600, RB = 362;
  const OL = '#1e293b';
  const lerp = (x, y, k) => x + (y - x) * k, smooth = (x) => x * x * (3 - 2 * x), eo = (x) => 1 - (1 - x) ** 3, ei = (x) => x ** 3;
  const cl = (x) => Math.min(1, Math.max(0, x));
  const NY = [112, 186, 260];
  const OPT_Y = [192, 216, 240, 264];
  const CARD = [207, 186];
  const CHEER_L = [150, -24], CHEER_L2 = [150, 22], REST_L = [28, -16];
  const CHEER_R = [-150, 24], CHEER_R2 = [-150, -22], REST_R = [-18, 28];

  // Mốc thời gian: chạm trước, hiệu ứng sau 3–4 frame
  const C1 = 110, CO = [182, 222, 262], C3 = 396;
  const TAPS = [{ c: C1, T: [260, 240], eye: -0.5 }, { c: CO[0], T: [262, OPT_Y[1]], eye: -1.5 }, { c: CO[1], T: [262, OPT_Y[3]], eye: 1.2 }, { c: CO[2], T: [262, OPT_Y[2]], eye: -0.5 }];
  const OK = [C1 + 14, CO[2] + 14, C3 + 14];
  const REL = C3 + 22;

  const L = lumi(p, undefined, RB, rootY, s, {});
  const l1 = 27, l2 = 27 + M;
  // IK cho tay trái (đối xứng tay phải): đích là tâm bàn tay
  const armIK = (rx, tip) => {
    let vx = (rx - 74 * s - tip[0]) / s, vy = (tip[1] - (rootY - 100 * s)) / s;
    const d = Math.hypot(vx, vy), dc = Math.min(Math.max(d, l2 - l1 + 1), l1 + l2 - 0.5);
    vx *= dc / d; vy *= dc / d;
    const r2 = -Math.acos((dc * dc - l1 * l1 - l2 * l2) / (2 * l1 * l2));
    const h1 = Math.atan2(vy, vx) - Math.atan2(l2 * Math.sin(r2), l1 + l2 * Math.cos(r2));
    return [-((h1 * 180) / Math.PI - 90), -((r2 * 180) / Math.PI)];
  };
  const handL = (rx, [r1, r2]) => {
    const h = toRad(90 - r1), k = toRad(-r2);
    return [rx - 74 * s - s * (l1 * Math.cos(h) + l2 * Math.cos(h + k)), rootY - 100 * s + s * (l1 * Math.sin(h) + l2 * Math.sin(h + k))];
  };

  const rk = [[0, RB], [C1 - 30, RB], [C1 - 10, RB - 10], [C3 + 34, RB - 10], [C3 + 58, RB], [DUR, RB]];
  const rootAt = (f) => { let i = 0; while (rk[i + 1][0] < f) i++; const [f0, v0] = rk[i], [f1, v1] = rk[i + 1]; return lerp(v0, v1, smooth((f - f0) / (f1 - f0))); };

  const groups = [
    { id: 'minH', x: 400, y: 70 },
    { id: 's1', x: 0, y: 0 }, { id: 's2', x: 0, y: 0 }, { id: 'prog', parent: 's2', x: 168, y: 92 },
    { id: 'qblk', parent: 's2', x: 0, y: 0 },
    { id: 'btn', parent: 's1', x: 235, y: 240 },
    { id: 'btnRing', parent: 's1', x: 260, y: 240, scaleX: 0, scaleY: 0 },
    ...OPT_Y.map((y, i) => ({ id: `ho${i}`, parent: 's2', x: 0, y: 0, opacity: 0 })),
    { id: 'card', x: CARD[0], y: CARD[1] },
    { id: 'rf', parent: 'card', x: -64, y: -54 },
    { id: 'rsn', parent: 'card', x: 0, y: 0 }, { id: 'crs', parent: 'card', x: 0, y: 0 },
    ...NY.flatMap((y, i) => [
      { id: `n${i}`, x: 74, y },
      { id: `ng${i}`, parent: `n${i}`, x: 0, y: 0 },
      { id: `nd${i}`, parent: `n${i}`, scaleX: 0, scaleY: 0 },
    ]),
    ...[0, 1].map((i) => ({ id: `cl${i}`, x: 74, y: NY[i] + 17 })),
    ...L.groups,
  ];
  // Tay trái vẽ sau thân để bàn tay nằm trên UI chứ không bị bụng Lumi che
  const armLs = L.shapes.filter((sh) => /(thumb|palm|lower|upper|elbow)L$/.test(sh.id));
  const restL = L.shapes.filter((sh) => !armLs.includes(sh));
  const ol = (color = OL, thickness = 2.2) => ({ stroke: { color, thickness } });
  const stub = (id, parent, x, y, w, h, color) => ({ id, type: 'rect', parent, x, y, width: w, height: h, cornerRadius: h / 2, fill: { color } });
  const shapes = [
    { id: 'bg', type: 'rect', x: W / 2, y: H / 2, width: W, height: H, fill: lin([['#d6e4f7', 0], ['#c2d5ee', 1]], { x: 0, y: -H / 2 }, { x: 0, y: H / 2 }) },
    { id: 'floor', type: 'rect', x: W / 2, y: 330, width: W, height: 60, fill: lin([['#aec3e0', 0], ['#9bb3d7', 1]], { x: 0, y: -30 }, { x: 0, y: 30 }), clipBy: 'bg' },
    { id: 'base', type: 'rect', x: W / 2, y: 298, width: W, height: 6, fill: { color: '#8aa3c9' } },
    // Kệ cúp và đồng hồ phía trên đầu Lumi
    { id: 'shelfSh', type: 'rect', x: 400, y: 156, width: 104, height: 6, cornerRadius: 3, fill: { color: a('#0f172a', 0.14) } },
    { id: 'shelf', type: 'rect', x: 400, y: 148, width: 104, height: 8, cornerRadius: 4, fill: { color: '#e9cf9c' }, ...ol() },
    { id: 'bk0', type: 'rect', x: 366, y: 128, width: 12, height: 32, cornerRadius: 2.5, fill: { color: '#2563eb' }, ...ol(OL, 2) },
    { id: 'bk1', type: 'rect', x: 380, y: 133, width: 11, height: 22, cornerRadius: 2.5, fill: { color: '#f97316' }, ...ol(OL, 2) },
    { id: 'tpStem', type: 'rect', x: 412, y: 138, width: 6, height: 12, fill: { color: '#b45309' }, ...ol('#78350f', 1.6) },
    { id: 'tpBase', type: 'rect', x: 412, y: 143, width: 22, height: 6, cornerRadius: 2, fill: { color: '#b45309' }, ...ol('#78350f', 1.6) },
    path('tpCup', undefined, 'M400 108 L424 108 Q424 132 412 134 Q400 132 400 108 Z', { fill: { color: '#fbbf24' }, stroke: { color: '#92400e', thickness: 2.2, cap: 'round', join: 'round' } }),
    path('tpHandle', undefined, ['M400 112 Q392 112 394 120 Q396 126 402 126', 'M424 112 Q432 112 430 120 Q428 126 422 126'], stroke('#92400e', 2.2)),
    { id: 'clock', type: 'ellipse', x: 400, y: 70, width: 44, height: 44, fill: { color: '#ffffff' }, ...ol(OL, 2.8) },
    ...[[0, -16], [16, 0], [0, 16], [-16, 0]].map(([x, y], i) => ({ id: `tick${i}`, type: 'ellipse', x: 400 + x, y: 70 + y, width: 3.4, height: 3.4, fill: { color: '#334155' } })),
    path('hourH', undefined, 'M0 0 L6 -7', stroke(OL, 3), 400, 70),
    path('minS', 'minH', 'M0 0 L0 -15', stroke('#2563eb', 2.4)),
    { id: 'clockPin', type: 'ellipse', x: 400, y: 70, width: 5, height: 5, fill: { color: OL } },
    // Cửa sổ app
    { id: 'winSh', type: 'rect', x: 184, y: 173, width: 284, height: 270, cornerRadius: 14, fill: { color: a('#0f172a', 0.2) } },
    { id: 'win', type: 'rect', x: 178, y: 165, width: 284, height: 270, cornerRadius: 14, fill: { color: '#ffffff' }, ...ol(OL, 2.8) },
    { id: 'hdr', type: 'rect', x: 178, y: 46, width: 280, height: 30, cornerRadius: 11, fill: { color: '#dbeafe' } },
    { id: 'hdrSq', type: 'rect', x: 178, y: 56, width: 280, height: 10, fill: { color: '#dbeafe' } },
    { id: 'hdrLn', type: 'rect', x: 178, y: 62, width: 284, height: 2.4, fill: { color: OL } },
    { id: 'hBowl', type: 'ellipse', x: 52, y: 47, width: 15, height: 15, fill: { color: '#1d4ed8' } },
    { id: 'hStem', type: 'rect', x: 60.5, y: 47, width: 5, height: 15, cornerRadius: 2.5, fill: { color: '#1d4ed8' } },
    { id: 'hEye', type: 'ellipse', x: 52, y: 47, width: 6.5, height: 6.5, fill: { color: '#ffffff' } },
    stub('hTitle', undefined, 96, 47, 56, 7, '#64748b'),
    { id: 'hAv', type: 'ellipse', x: 300, y: 47, width: 18, height: 18, fill: { color: '#60a5fa' }, ...ol(OL, 1.8) },
    { id: 'sideBg', type: 'rect', x: 74, y: 183, width: 76, height: 238, fill: { color: '#eef2f7' }, clipBy: 'win' },
    { id: 'sideLn', type: 'rect', x: 112, y: 183, width: 2.2, height: 238, fill: { color: '#94a3b8' } },
    ...[0, 1].flatMap((i) => [
      { id: `clb${i}`, type: 'rect', parent: `cl${i}`, x: 0, y: 21, width: 5, height: 42, fill: { color: '#cbd5e1' } },
      { id: `clg${i}`, type: 'rect', parent: `cl${i}`, x: 0, y: 21, width: 5, height: 42, fill: { color: '#16a34a' } },
    ]),
    ...NY.flatMap((_, i) => [
      { id: `nb${i}`, type: 'ellipse', parent: `n${i}`, x: 0, y: 0, width: 34, height: 34, fill: { color: '#94a3b8' }, ...ol(OL, 2.2) },
      { id: `na${i}`, type: 'ellipse', parent: `n${i}`, x: 0, y: 0, width: 34, height: 34, fill: { color: '#2563eb' }, ...ol(OL, 2.2) },
    ]),
    { id: 'gPh', type: 'ellipse', parent: 'ng0', x: 0, y: -5.5, width: 8.5, height: 8.5, fill: { color: '#ffffff' } },
    path('gPb', 'ng0', 'M-8.5 9 Q-8.5 1 0 1 Q8.5 1 8.5 9 Z', { fill: { color: '#ffffff' } }),
    path('gCb', 'ng1', 'M-7 -7 L7 -7 L7 9 L-7 9 Z', stroke('#ffffff', 2.4)),
    { id: 'gCc', type: 'rect', parent: 'ng1', x: 0, y: -8, width: 8, height: 4.5, cornerRadius: 1.5, fill: { color: '#ffffff' } },
    path('gCk', 'ng1', 'M-3.5 2 L-1 4.5 L3.8 -1.5', stroke('#ffffff', 2.2)),
    star4('gSs', 'ng2', 0, 0, 20, '#ffffff'),
    ...NY.flatMap((_, i) => [
      { id: `nd${i}C`, type: 'ellipse', parent: `nd${i}`, x: 0, y: 0, width: 34, height: 34, fill: { color: '#16a34a' }, ...ol(OL, 2.2) },
      path(`nd${i}K`, `nd${i}`, 'M-7 0.5 L-2.2 5.2 L7.5 -5.5', stroke('#ffffff', 3.4)),
    ]),
    // Bước 1: tạo tài khoản
    { id: 'avC', type: 'ellipse', parent: 's1', x: 207, y: 110, width: 46, height: 46, fill: { color: '#93c5fd' }, ...ol(OL, 2.2) },
    { id: 'avH', type: 'ellipse', parent: 's1', x: 207, y: 104, width: 15, height: 15, fill: { color: '#ffffff' } },
    path('avB', 's1', 'M193 128 Q193 115 207 115 Q221 115 221 128 Z', { fill: { color: '#ffffff' } }),
    { id: 'in0', type: 'rect', parent: 's1', x: 207, y: 164, width: 146, height: 24, cornerRadius: 9, fill: { color: '#ffffff' }, ...ol('#334155', 2) },
    stub('in0t', 's1', 181, 164, 70, 6, '#cbd5e1'),
    { id: 'in1', type: 'rect', parent: 's1', x: 207, y: 196, width: 146, height: 24, cornerRadius: 9, fill: { color: '#ffffff' }, ...ol('#334155', 2) },
    stub('in1t', 's1', 193, 196, 94, 6, '#cbd5e1'),
    { id: 'btnR', type: 'rect', parent: 'btn', x: 0, y: 0, width: 90, height: 32, cornerRadius: 11, fill: { color: '#2563eb' }, ...ol('#172554', 2.4) },
    stub('btnT', 'btn', 0, 0, 44, 6, '#ffffff'),
    { id: 'btnD', type: 'rect', parent: 'btn', x: 0, y: 0, width: 90, height: 32, cornerRadius: 11, fill: { color: '#0f172a' }, opacity: 0 },
    { id: 'btnRingS', type: 'ellipse', parent: 'btnRing', x: 0, y: 0, width: 30, height: 30, stroke: { color: '#2563eb', thickness: 2.4 } },
    // Bước 2: bài đánh giá
    stub('pLb', 's2', 146, 92, 24, 6, '#1e293b'),
    { id: 'pTrk', type: 'rect', parent: 's2', x: 224, y: 92, width: 112, height: 13, cornerRadius: 6.5, fill: { color: '#cbd5e1' }, ...ol(OL, 1.8) },
    { id: 'pFl', type: 'rect', parent: 'prog', x: 56, y: 0, width: 112, height: 9, cornerRadius: 4.5, fill: { color: '#2563eb' } },
    stub('qa', 'qblk', 190, 126, 112, 9, '#1e293b'),
    stub('qb', 'qblk', 200, 144, 132, 6, '#94a3b8'),
    ...OPT_Y.flatMap((y, i) => [
      { id: `op${i}`, type: 'rect', parent: 's2', x: 207, y, width: 146, height: 21, cornerRadius: 9, fill: { color: '#ffffff' }, ...ol('#334155', 2) },
      { id: `opR${i}`, type: 'ellipse', parent: 's2', x: 148, y, width: 10, height: 10, fill: { color: '#ffffff' }, ...ol('#334155', 1.8) },
      stub(`opT${i}`, 's2', 198, y, 76 - i * 8, 5, '#94a3b8'),
      { id: `hoB${i}`, type: 'rect', parent: `ho${i}`, x: 207, y, width: 146, height: 21, cornerRadius: 9, fill: { color: '#2563eb' }, ...ol('#172554', 2) },
      { id: `hoR${i}`, type: 'ellipse', parent: `ho${i}`, x: 148, y, width: 10, height: 10, fill: { color: '#ffffff' } },
      stub(`hoT${i}`, `ho${i}`, 198, y, 76 - i * 8, 5, '#ffffff'),
    ]),
    // Bước 3: thẻ gợi ý khoá học (toạ độ cục bộ quanh tâm thẻ)
    { id: 'cardSh', type: 'rect', parent: 'card', x: 4, y: 6, width: 146, height: 172, cornerRadius: 12, fill: { color: a('#0f172a', 0.16) } },
    { id: 'cardB', type: 'rect', parent: 'card', x: 0, y: 0, width: 146, height: 172, cornerRadius: 12, fill: { color: '#ffffff' }, ...ol(OL, 2.4) },
    stub('cLb', 'card', -44, -70, 50, 6, '#1e293b'),
    { id: 'rTrk', type: 'rect', parent: 'card', x: 0, y: -54, width: 128, height: 13, cornerRadius: 6.5, fill: { color: '#e2e8f0' }, ...ol(OL, 1.8) },
    { id: 'rFl', type: 'rect', parent: 'rf', x: 22.4, y: 0, width: 44.8, height: 9, cornerRadius: 4.5, fill: { color: '#dc2626' } },
    { id: 'rsnB', type: 'rect', parent: 'rsn', x: 0, y: -4, width: 128, height: 62, cornerRadius: 10, fill: { color: '#f1f5f9' }, ...ol('#94a3b8', 1.8) },
    { ...star4('rsnS', 'rsn', -48, -18, 18, '#f59e0b'), stroke: { color: '#b45309', thickness: 1.6, cap: 'round', join: 'round' } },
    stub('rsn0', 'rsn', 12, -20, 70, 5, '#94a3b8'),
    stub('rsn1', 'rsn', 8, -6, 78, 5, '#94a3b8'),
    stub('rsn2', 'rsn', 0, 8, 62, 5, '#94a3b8'),
    { id: 'crsB', type: 'rect', parent: 'crs', x: 0, y: 56, width: 128, height: 40, cornerRadius: 10, fill: { color: '#ffffff' }, ...ol(OL, 2) },
    { id: 'crsHi', type: 'rect', parent: 'crs', x: 0, y: 56, width: 128, height: 40, cornerRadius: 10, fill: { color: '#dbeafe' }, ...ol('#2563eb', 2.4) },
    { id: 'crsT', type: 'rect', parent: 'crs', x: -46, y: 56, width: 28, height: 28, cornerRadius: 7, fill: { color: '#2563eb' }, ...ol('#172554', 1.8) },
    stub('crs0', 'crs', 2, 50, 56, 6, '#1e293b'),
    stub('crs1', 'crs', -6, 63, 40, 5, '#94a3b8'),
    { id: 'footSh', type: 'ellipse', x: RB - 6, y: 316, width: 130, height: 12, fill: { color: a('#0f172a', 0.2) } },
    ...restL,
    ...armLs,
  ];

  const t = [];
  // Tay trái chốt theo tư thế (góc vai, khuỷu) để Rive nội suy góc: bàn tay đi theo cung, khuỷu xoay đều,
  // cẳng tay trễ vài frame sau bắp tay. Bàn tay luôn cách vai về phía cửa sổ, lại gần vai thì tay gập và quét ngang mặt Lumi.
  const aL = [[0, CHEER_L[0]], [14, CHEER_L[0]], [28, CHEER_L[0]], [48, REST_L[0]]];
  const fL = [[0, CHEER_L[1]], [14, CHEER_L2[1]], [28, CHEER_L[1]], [48, REST_L[1]]];
  const pose = (f, q, e = 'cubic', lag = 0) => { aL.push([f, q[0], e]); fL.push([f + lag, q[1], e]); };
  const reach = (f, tip, e, lag) => pose(f, armIK(rootAt(f), tip), e, lag);
  let last = 48, hover = null;
  const tap = (c, T) => {
    const V = [T[0] + 2, T[1] - 10], U = [V[0] + 1, V[1] - 4], P = [T[0] - 2, T[1] + 1];
    if (c - 26 > last) { if (hover) reach(c - 26, hover); else pose(c - 26, REST_L); }
    reach(c - 12, V, 'cubic', 3);
    reach(c - 5, U, 'in');
    reach(c, T, 'out');
    reach(c + 3, P);
    reach(c + 12, V, 'cubic', 2);
    last = c + 14; hover = V;
  };
  TAPS.forEach(({ c, T }) => tap(c, T));
  reach(CO[2] + 20, hover); pose(CO[2] + 44, REST_L, 'cubic', 3);
  last = CO[2] + 47; hover = null;
  tap(C3, [CARD[0] + 57, CARD[1] + 56]);
  pose(REL + 20, CHEER_L, 'cubic', 3);
  const rootK = rk.map(([f, v]) => [f, v]);
  const W0 = 460;
  for (let f = W0, k = 0; f <= DUR; f += 14, k++) { aL.push([f, CHEER_L[0], 'cubic']); fL.push([f, k % 2 ? CHEER_L2[1] : CHEER_L[1], 'cubic']); }
  const aR = [[0, CHEER_R[0], 'cubic'], [14, CHEER_R[0], 'cubic'], [28, CHEER_R[0], 'cubic'], [34, CHEER_R[0], 'cubic'], [56, REST_R[0], 'cubic'], [REL, REST_R[0], 'cubic']];
  const fR = [[0, CHEER_R[1], 'cubic'], [14, CHEER_R2[1], 'cubic'], [28, CHEER_R[1], 'cubic'], [34, CHEER_R[1], 'cubic'], [56, REST_R[1], 'cubic'], [REL, REST_R[1], 'cubic']];
  for (let f = W0, k = 0; f <= DUR; f += 14, k++) { aR.push([f, CHEER_R[0], 'cubic']); fR.push([f, k % 2 ? CHEER_R2[1] : CHEER_R[1], 'cubic']); }
  t.push(tr(p + 'armL', 'rotation', aL), tr(p + 'foreL', 'rotation', fL), tr(p + 'armR', 'rotation', aR), tr(p + 'foreR', 'rotation', fR), tr(p + 'lumi', 'x', rootK));
  // Mắt đi trước đầu, đầu trước tay
  const pxK = [[0, 0], [30, 0], [34, -4], [REL + 4, -4], [REL + 14, 0], [DUR, 0]];
  const pyK = [[0, -1], [30, -1], [34, 0]], fyK = [[0, 0], [36, 0], [44, 0]];
  const eyes = [...TAPS.map((x) => [x.c, x.eye]), [C3, 1]];
  eyes.forEach(([c, e], j) => { pyK.push([c - 24, j ? eyes[j - 1][1] : 0], [c - 18, e]); fyK.push([c - 18, j ? eyes[j - 1][1] * 0.7 : 0], [c - 10, e * 0.7]); });
  pyK.push([REL + 4, 1], [REL + 14, -1], [DUR, -1]); fyK.push([REL + 6, 0.7], [REL + 16, 0], [DUR, 0]);
  t.push(tr(p + 'pupils', 'x', pxK), tr(p + 'pupils', 'y', pyK), tr(p + 'faceLook', 'x', [[0, 0], [36, 0], [42, -3], [REL + 6, -3], [REL + 18, 0], [DUR, 0]]), tr(p + 'faceLook', 'y', fyK));
  t.push(...happy(p, [[0, 38], [OK[2] + 2, DUR]], DUR));
  const hs = [[0, 1]], hx = [[0, 1]];
  [...TAPS.map((x) => x.c), C3].forEach((c) => { hs.push([c, 1], [c + 3, 0.975], [c + 9, 1]); hx.push([c, 1], [c + 3, 1.015], [c + 9, 1]); });
  hs.push([DUR, 1]); hx.push([DUR, 1]);
  t.push(tr(p + 'hop', 'scaleY', hs), tr(p + 'hop', 'scaleX', hx));
  t.push(tr(p + 'hop', 'y', [[0, 0], [6, 0], [16, -10, 'out'], [28, 0, 'in'], [OK[2] + 10, 0], [OK[2] + 18, -14, 'out'], [OK[2] + 32, 0, 'in'], [OK[2] + 70, 0], [OK[2] + 78, -9, 'out'], [OK[2] + 90, 0, 'in'], [DUR, 0]]));

  // Stepper: đặt lại → bước 1 sáng → mỗi bước xong thì thành tròn xanh có dấu tích
  NY.forEach((_, i) => {
    const wp = 40 + (2 - i) * 6, ok = OK[i];
    t.push(tr(`nd${i}`, 'scaleX', [[0, 1], [wp, 1], [wp + 10, 0, 'in'], [ok, 0], [ok + 12, 1, 'back'], [DUR, 1]]), tr(`nd${i}`, 'scaleY', [[0, 1], [wp, 1], [wp + 10, 0, 'in'], [ok, 0], [ok + 12, 1, 'back'], [DUR, 1]]));
    const act = i === 0 ? 60 : [0, 136, 296][i];
    t.push(tr(`na${i}`, 'opacity', i === 0 ? [[0, 1, 'hold'], [36, 1, 'hold'], [37, 0, 'hold'], [60, 1, 'hold'], [DUR, 1]] : [[0, 1, 'hold'], [36, 1, 'hold'], [37, 0, 'hold'], [act, 1, 'hold'], [DUR, 1]]));
  });
  [0, 1].forEach((i) => t.push(tr(`cl${i}`, 'scaleY', [[0, 1], [44, 1], [52, 0, 'in'], [OK[i] + 2, 0], [OK[i] + 18, 1, 'out'], [DUR, 1]])));

  // Nội dung từng bước trượt vào/ra; thẻ gợi ý trượt lên
  t.push(tr('s1', 'opacity', [[0, 0, 'hold'], [52, 0], [70, 1, 'out'], [C1 + 28, 1], [C1 + 44, 0, 'in'], [DUR, 0]]));
  t.push(tr('s1', 'y', [[0, 18, 'hold'], [52, 18], [72, 0, 'out'], [C1 + 28, 0], [C1 + 44, 0], [DUR, 0]]));
  t.push(tr('s1', 'x', [[0, 0], [C1 + 28, 0], [C1 + 44, -26, 'hold'], [C1 + 45, 0], [DUR, 0]]));
  t.push(tr('s2', 'opacity', [[0, 0, 'hold'], [C1 + 36, 0], [C1 + 54, 1, 'out'], [OK[1] + 14, 1], [OK[1] + 30, 0, 'in'], [DUR, 0]]));
  t.push(tr('s2', 'x', [[0, 26, 'hold'], [C1 + 36, 26], [C1 + 56, 0, 'out'], [OK[1] + 14, 0], [OK[1] + 30, -26, 'hold'], [OK[1] + 31, 26], [DUR, 26]]));
  t.push(tr('btn', 'scaleX', [[0, 1], [C1 + 2, 1], [C1 + 6, 0.92, 'out'], [C1 + 16, 1, 'back'], [DUR, 1]]), tr('btn', 'scaleY', [[0, 1], [C1 + 2, 1], [C1 + 6, 0.92, 'out'], [C1 + 16, 1, 'back'], [DUR, 1]]));
  t.push(tr('btnD', 'opacity', [[0, 0], [C1 + 2, 0], [C1 + 6, 0.35], [C1 + 18, 0], [DUR, 0]]));
  t.push(tr('btnRing', 'scaleX', [[0, 0], [C1 + 2, 0], [C1 + 16, 1.4, 'out'], [DUR, 1.4]]), tr('btnRing', 'scaleY', [[0, 0], [C1 + 2, 0], [C1 + 16, 1.4, 'out'], [DUR, 1.4]]));
  t.push(tr('btnRing', 'opacity', [[0, 0], [C1 + 2, 0], [C1 + 3, 0.9, 'out'], [C1 + 16, 0], [DUR, 0]]));
  // Chọn đáp án: đáp án sáng xanh sau chạm 3 frame, thanh "câu" nhảy sau 6 frame; câu mới thì bỏ chọn
  const OPTS = [1, 3, 2];
  OPT_Y.forEach((_, i) => {
    const k = [[0, 0, 'hold']];
    OPTS.forEach((o, j) => { if (o !== i) return; const c = CO[j]; k.push([c + 2, 0, 'cubic'], [c + 7, 1, 'out']); if (j < 2) k.push([c + 32, 1, 'cubic'], [c + 37, 0, 'cubic']); else k.push([OK[1] + 14, 1, 'cubic'], [OK[1] + 20, 0, 'cubic']); });
    k.push([DUR, 0]);
    t.push(tr(`ho${i}`, 'opacity', k));
  });
  t.push(tr('prog', 'scaleX', [[0, 0], [CO[0] + 5, 0], [CO[0] + 14, 1 / 3, 'out'], [CO[1] + 5, 1 / 3], [CO[1] + 14, 2 / 3, 'out'], [CO[2] + 5, 2 / 3], [CO[2] + 14, 1, 'out'], [OK[1] + 30, 1, 'hold'], [OK[1] + 31, 0], [DUR, 0]]));
  t.push(tr('qblk', 'opacity', [[0, 1], [CO[0] + 30, 1], [CO[0] + 34, 0.2], [CO[0] + 40, 1], [CO[1] + 30, 1], [CO[1] + 34, 0.2], [CO[1] + 40, 1], [DUR, 1]]));
  // Thẻ gợi ý
  const IN3 = 296;
  t.push(tr('card', 'opacity', [[0, 1], [30, 1], [44, 0, 'in'], [IN3, 0], [IN3 + 18, 1, 'out'], [DUR, 1]]));
  t.push(tr('crsHi', 'opacity', [[0, 1, 'hold'], [44, 0, 'hold'], [C3 + 2, 0], [C3 + 7, 1, 'out'], [DUR, 1]]));
  t.push(tr('card', 'y', [[0, CARD[1], 'cubic'], [30, CARD[1], 'cubic'], [44, CARD[1] + 28, 'hold'], [IN3, CARD[1] + 54, 'cubic'], [IN3 + 34, CARD[1], 'cubic'], [DUR, CARD[1]]]));
  t.push(tr('rf', 'scaleX', [[0, 1], [30, 1], [44, 0, 'hold'], [IN3 + 40, 0, 'cubic'], [IN3 + 76, 1, 'out'], [DUR, 1]]));
  t.push(tr('rsn', 'opacity', [[0, 1], [30, 1], [44, 0, 'hold'], [IN3 + 50, 0], [IN3 + 66, 1, 'out'], [DUR, 1]]));
  t.push(tr('crs', 'opacity', [[0, 1], [30, 1], [44, 0, 'hold'], [IN3 + 60, 0], [IN3 + 76, 1, 'out'], [DUR, 1]]));
  t.push(tr('minH', 'rotation', [[0, 0, 'linear'], [DUR, 360]]));
  return { name: 'Start', width: W, height: H, groups, shapes, animations: [
    { name: 'loop', fps: 60, duration: DUR, loop: 'loop', tracks: t },
    { name: 'idle', fps: 60, duration: 240, loop: 'loop', tracks: L.idle },
    { name: 'blink', fps: 60, duration: 330, loop: 'loop', tracks: L.blink },
  ], stateMachine: sceneSM('Start') };
}

// ─── 2. Teach: giảng viên soạn khoá, khoá được duyệt ─────────────────────
function teach() {
  const p = 'T_';
  const L = lumi(p, undefined, 100, 300, 0.74, {}); // chân cao hơn mép dưới: 3 thẻ trạng thái HTML đè lên đáy cảnh
  const groups = [
    { id: 'board', x: 322, y: 158 },
    ...[0, 1, 2].map((i) => ({ id: `row${i}`, parent: 'board', x: 0, y: -28 + i * 42 })),
    ...[0, 1, 2].map((i) => ({ id: `ok${i}`, parent: `row${i}`, x: -100, y: 0 })),
    { id: 'wait2', parent: 'row2', x: -100, y: 0, scaleX: 0, scaleY: 0 },
    { id: 'burst', parent: 'board', x: -100, y: 56 },
    ...L.groups,
    { id: 'stick', parent: p + 'handR', x: 0, y: 6 },
  ];
  const ROW = [['#2563eb', 104], ['#7c3aed', 86], ['#f97316', 70]];
  const shapes = [
    stage('bg'),
    glowDot('boardGlow', 'board', 0, 0, 170, '#60a5fa', 0.16),
    { id: 'card', type: 'rect', parent: 'board', x: 0, y: 0, width: 272, height: 200, cornerRadius: 18, fill: { color: '#f8fafc' } },
    { id: 'title', type: 'rect', parent: 'board', x: -60, y: -74, width: 116, height: 11, cornerRadius: 5.5, fill: { color: '#1e293b' } },
    { id: 'subtitle', type: 'rect', parent: 'board', x: -32, y: -56, width: 172, height: 7, cornerRadius: 3.5, fill: { color: '#94a3b8' } },
    ...ROW.flatMap(([c, w], i) => [
      { id: `rowBg${i}`, type: 'rect', parent: `row${i}`, x: 0, y: 0, width: 240, height: 32, cornerRadius: 9, fill: { color: '#e9eef6' } },
      { id: `icon${i}`, type: 'rect', parent: `row${i}`, x: -72, y: 0, width: 18, height: 18, cornerRadius: 5, fill: { color: c } },
      { id: `txt${i}`, type: 'rect', parent: `row${i}`, x: -54 + w / 2, y: 0, width: w, height: 8, cornerRadius: 4, fill: { color: '#94a3b8' } },
      { id: `okC${i}`, type: 'ellipse', parent: `ok${i}`, x: 0, y: 0, width: 20, height: 20, fill: { color: '#16a34a' } },
      path(`okK${i}`, `ok${i}`, CHECK, stroke('#ffffff', 2.6, { trim: { start: 0, end: 1 } })),
    ]),
    { id: 'waitC', type: 'ellipse', parent: 'wait2', x: 0, y: 0, width: 20, height: 20, fill: { color: '#d97706' } },
    path('waitK', 'wait2', ['M-3.6 -5 L3.6 -5 L0 0 L3.6 5 L-3.6 5 L0 0 Z'], { fill: { color: '#ffffff' } }),
    ...[0, 1, 2, 3].map((i) => ({ id: `bst${i}`, type: 'polygon', parent: 'burst', x: [-18, 20, 26, -8][i], y: [-14, -12, 12, 18][i], closed: true, scaleX: 0, scaleY: 0, fill: { color: ['#fde68a', '#f97316', '#93c5fd', '#fde68a'][i] },
      points: Array.from({ length: 8 }, (_, k) => { const r = k % 2 ? 2 : 6; const tt = (k * Math.PI) / 4 - Math.PI / 2; return { x: r * Math.cos(tt), y: r * Math.sin(tt) }; }) })),
    ...L.shapes,
    { id: 'stickS', type: 'rect', parent: 'stick', x: 0, y: 40, width: 5, height: 78, cornerRadius: 2.5, fill: lin([['#fdba74', 0], ['#c2410c', 1]], { x: -2.5, y: 0 }, { x: 2.5, y: 0 }) },
    { id: 'stickTip', type: 'ellipse', parent: 'stick', x: 0, y: 80, width: 8, height: 8, fill: { color: '#fde68a' } },
  ];
  const t = [];
  // 0–60 trạng thái đủ; 60–80 xoá; dòng vào lần lượt, dấu tích, dòng 3 chờ duyệt → được duyệt
  [0, 1, 2].forEach((i) => {
    const f = 90 + i * 70;
    t.push(tr(`row${i}`, 'opacity', [[0, 1], [60, 1], [78, 0, 'hold'], [f, 0], [f + 18, 1, 'out']]));
    t.push(tr(`row${i}`, 'x', [[0, 0, 'hold'], [80, 24, 'hold'], [f, 24], [f + 22, 0, 'out']]));
  });
  [[0, 130], [1, 200]].forEach(([i, f]) => {
    t.push(tr(`ok${i}`, 'scaleX', [[0, 1, 'hold'], [80, 0, 'hold'], [f, 0], [f + 12, 1, 'back']]));
    t.push(tr(`ok${i}`, 'scaleY', [[0, 1, 'hold'], [80, 0, 'hold'], [f, 0], [f + 12, 1, 'back']]));
    t.push(tr(`okK${i}`, 'trimEnd', [[0, 1, 'hold'], [80, 0, 'hold'], [f + 8, 0], [f + 22, 1, 'out']]));
  });
  t.push(tr('wait2', 'scaleX', [[0, 0, 'hold'], [270, 0], [282, 1, 'back'], [300, 1], [312, 1.12], [324, 1], [340, 1], [350, 0, 'in']]));
  t.push(tr('wait2', 'scaleY', [[0, 0, 'hold'], [270, 0], [282, 1, 'back'], [300, 1], [312, 1.12], [324, 1], [340, 1], [350, 0, 'in']]));
  t.push(tr('ok2', 'scaleX', [[0, 1, 'hold'], [80, 0, 'hold'], [348, 0], [362, 1, 'back']]));
  t.push(tr('ok2', 'scaleY', [[0, 1, 'hold'], [80, 0, 'hold'], [348, 0], [362, 1, 'back']]));
  t.push(tr('okK2', 'trimEnd', [[0, 1, 'hold'], [80, 0, 'hold'], [356, 0], [372, 1, 'out']]));
  [0, 1, 2, 3].forEach((i) => {
    const f = 352 + i * 4;
    t.push(tr(`bst${i}`, 'scaleX', [[0, 0], [f, 0], [f + 10, 1.2, 'out'], [f + 30, 0]]));
    t.push(tr(`bst${i}`, 'scaleY', [[0, 0], [f, 0], [f + 10, 1.2, 'out'], [f + 30, 0]]));
  });
  // Que chỉ chạm dấu tích trước khi dấu tích hiện 4–6 frame: chạm dòng 1, 2, chạm chờ duyệt ở dòng 3, rồi chạm lại khi được duyệt
  const S = 0.74, SH_Y = 300 - 100 * S, SH_DX = 86 * S, l1 = 27, l2 = 27 + 86;
  const pointIK = (shx, tip) => {
    let vx = (tip[0] - shx) / S, vy = (tip[1] - SH_Y) / S;
    const d = Math.hypot(vx, vy), dc = Math.min(Math.max(d, l2 - l1 + 1), l1 + l2 - 0.5);
    vx *= dc / d; vy *= dc / d;
    const r2 = -Math.acos((dc * dc - l1 * l1 - l2 * l2) / (2 * l1 * l2));
    const h1 = Math.atan2(vy, vx) - Math.atan2(l2 * Math.sin(r2), l1 + l2 * Math.cos(r2));
    return [(h1 * 180) / Math.PI - 90, (r2 * 180) / Math.PI];
  };
  const lerp = (x, y, k) => x + (y - x) * k, smooth = (x) => x * x * (3 - 2 * x), eo = (x) => 1 - (1 - x) ** 3, ei = (x) => x ** 3;
  const HITS = [{ c: 126, y: 130, root: 116 }, { c: 195, y: 172, root: 86 }, { c: 276, y: 214, root: 76 }, { c: 342, y: 214, root: 76 }];
  const TX = 207;
  const evs = [];
  HITS.forEach((h, j) => {
    const T = [TX, h.y], H = [TX - 16, h.y - 6];
    const seg = (f0, f1, A, B, e, bulge) => evs.push({ f0, f1, at: (f) => { const k = e((f - f0) / (f1 - f0)); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - bulge * Math.sin(Math.PI * k)]; } });
    const from = j ? [TX - 18, HITS[j - 1].y - 12] : [TX - 40, h.y + 40];
    seg(h.c - 30, h.c - 14, from, H, eo, 10);
    seg(h.c - 14, h.c - 6, H, [H[0] - 8, H[1] + 2], smooth, 0);
    seg(h.c - 6, h.c, [H[0] - 8, H[1] + 2], T, ei, 0);
    seg(h.c, h.c + 4, T, [T[0] + 2.5, T[1]], eo, 0);
    seg(h.c + 4, h.c + 12, [T[0] + 2.5, T[1]], T, smooth, 0);
    seg(h.c + 20, h.c + 36, T, [TX - 18, h.y - 12], smooth, 6);
  });
  const tipAt = (f) => {
    const e = evs.find((v) => f >= v.f0 && f <= v.f1);
    if (e) return e.at(f);
    const done = evs.filter((v) => v.f1 < f);
    if (done.length) return done[done.length - 1].at(done[done.length - 1].f1);
    return evs[0].at(evs[0].f0);
  };
  const rk = [[0, 100], [62, 100]];
  HITS.forEach((h, j) => { if (j !== 3) rk.push([h.c - 30, j ? HITS[j - 1].root : 100], [h.c - 12, h.root]); });
  rk.push([HITS[3].c + 14, 76], [HITS[3].c + 44, 100], [480, 100]);
  const rootAt = (f) => { let i = 0; while (rk[i + 1][0] < f) i++; const [f0, v0] = rk[i], [f1, v1] = rk[i + 1]; return lerp(v0, v1, smooth((f - f0) / (f1 - f0))); };
  const wt = (f) => smooth(Math.min(1, Math.max(0, (f - 72) / 24))) * (1 - smooth(Math.min(1, Math.max(0, (f - 378) / 30))));
  const REST = [-24, 20];
  const rootK = [[0, 100, 'cubic']], aK = [[0, REST[0], 'cubic']], fK = [[0, REST[1], 'cubic']];
  for (let f = 63; f <= 408; f += 3) {
    const rx = rootAt(f), q = pointIK(rx + SH_DX, tipAt(f)), w = wt(f);
    rootK.push([f, rx, 'linear']); aK.push([f, lerp(REST[0], q[0], w), 'linear']); fK.push([f, lerp(REST[1], q[1], w), 'linear']);
  }
  rootK.push([480, 100]); aK.push([480, REST[0]]); fK.push([480, REST[1]]);
  t.push(tr(p + 'lumi', 'x', rootK), tr(p + 'armR', 'rotation', aK), tr(p + 'foreR', 'rotation', fK));
  t.push(tr(p + 'armL', 'rotation', [[0, 28], [240, 33], [480, 28]]));
  // Mắt đi trước đầu, đầu đi trước tay
  const PY = [-4, -3, -1, -1], FY = [-3, -2, -0.5, -0.5];
  const px = [[0, 2], [56, 2]], py = [[0, 1], [56, 1]], fx = [[0, 2], [60, 2]], fy = [[0, 1], [60, 1]];
  HITS.forEach((h, j) => {
    px.push([h.c - 34, 4]); py.push([h.c - 34, j ? PY[j - 1] : 1], [h.c - 26, PY[j]]);
    fx.push([h.c - 26, 4]); fy.push([h.c - 28, j ? FY[j - 1] : 1], [h.c - 18, FY[j]]);
  });
  px.push([390, 4], [420, 2], [480, 2]); py.push([390, PY[3]], [420, 1], [480, 1]); fx.push([400, 4], [430, 2], [480, 2]); fy.push([400, FY[3]], [430, 1], [480, 1]);
  t.push(tr(p + 'pupils', 'x', px), tr(p + 'pupils', 'y', py), tr(p + 'faceLook', 'x', fx), tr(p + 'faceLook', 'y', fy));
  // Nhún nhẹ mỗi lần đổi chỗ đứng
  const hy = [[0, 0]], hsy = [[0, 1]], hsx = [[0, 1]];
  HITS.forEach((h, j) => {
    if (j === 3) return;
    const a0 = h.c - 30;
    hy.push([a0, 0], [a0 + 7, -3, 'out'], [a0 + 15, 0, 'in']);
    hsy.push([a0, 1], [a0 + 4, 0.965], [a0 + 9, 1.03], [a0 + 17, 1]);
    hsx.push([a0, 1], [a0 + 4, 1.03], [a0 + 9, 0.985], [a0 + 17, 1]);
  });
  hy.push([356, 0], [368, -10, 'out'], [382, 0, 'in'], [480, 0]);
  hsy.push([480, 1]); hsx.push([480, 1]);
  t.push(tr(p + 'hop', 'y', hy), tr(p + 'hop', 'scaleY', hsy), tr(p + 'hop', 'scaleX', hsx));
  t.push(...smile(p, 352, 440));
  return { name: 'Teach', width: W, height: H, groups, shapes, animations: [
    { name: 'loop', fps: 60, duration: 480, loop: 'loop', tracks: t },
    { name: 'idle', fps: 60, duration: 240, loop: 'loop', tracks: L.idle },
    { name: 'blink', fps: 60, duration: 330, loop: 'loop', tracks: L.blink },
  ], stateMachine: { name: 'Teach', layers: [
    { name: 'idle', states: [{ name: 'idle', animation: 'idle' }], transitions: [{ from: 'entry', to: 'idle' }] },
    { name: 'blink', states: [{ name: 'blink', animation: 'blink' }], transitions: [{ from: 'entry', to: 'blink' }] },
    { name: 'scene', states: [{ name: 'loop', animation: 'loop' }], transitions: [{ from: 'entry', to: 'loop' }] },
  ] } };
}

// Động học thuận cho tay phải của Lumi (gốc root, tỉ lệ s): trả vị trí bàn tay và góc tổng
const rot = (deg, [x, y]) => { const r = (deg * Math.PI) / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
function fk(root, s, r1, r2) {
  const e = rot(r1, [0, 27]), h = rot(r1 + r2, [0, 27]);
  return { hand: [root[0] + s * (86 + e[0] + h[0]), root[1] + s * (-100 + e[1] + h[1])], elbow: [root[0] + s * (86 + e[0]), root[1] + s * (-100 + e[1])] };
}
// Tìm góc vai/khuỷu đưa bàn tay tới target, ưu tiên khuỷu chĩa xuống-ra ngoài (dáng tự nhiên)
function ik(root, s, target) {
  let best;
  for (let r1 = -180; r1 <= 180; r1 += 1) for (let r2 = -150; r2 <= 150; r2 += 1) {
    const { hand, elbow } = fk(root, s, r1, r2);
    const err = Math.hypot(hand[0] - target[0], hand[1] - target[1]);
    if (err > 0.8) continue;
    const score = elbow[1] + elbow[0] * 0.5;
    if (!best || score > best.score) best = { r1, r2, score };
  }
  if (!best) throw new Error('ik: không với tới ' + target);
  return best;
}

// ─── 3. Ask: kính lúp sát mắt kiểu thám tử ───────────────────────────────
function ask() {
  const p = 'A_';
  const ROOT = [128, 326], S = 0.82;
  const EYE = [ROOT[0] + S * (-8 + 14), ROOT[1] + S * (-112 - 5)]; // mắt phải (phía người xem)
  const HAND_B = [EYE[0] + 40, EYE[1] + 30]; // tay cầm cán, kính ở mắt
  const B = ik(ROOT, S, HAND_B);
  const A = { r1: -26, r2: 18 }; // hạ kính bên hông
  const LZ = Math.hypot(EYE[0] - HAND_B[0], EYE[1] - HAND_B[1]) / S - 4; // tâm kính trong toạ độ của nhóm mag
  const dir = [(EYE[0] - HAND_B[0]) / S, (EYE[1] - HAND_B[1]) / S];
  const thetaB = (Math.atan2(-dir[0], dir[1]) * 180) / Math.PI; // góc tổng để trục +y của kính chĩa vào mắt
  const r3B = thetaB - (B.r1 + B.r2);
  let r3A = 200 - (A.r1 + A.r2); // lúc hạ: kính dựng chếch lên-phải
  while (r3A - r3B > 180) r3A -= 360;
  while (r3B - r3A > 180) r3A += 360;
  const L = lumi(p, undefined, ROOT[0], ROOT[1], S, { armR: A.r1, foreR: A.r2 });
  const groups = [
    { id: 'bubble', x: 330, y: 150 },
    { id: 'bigQ', parent: 'bubble', x: 0, y: -6 },
    ...L.groups,
    { id: 'mag', parent: p + 'handR', x: 0, y: 4, rotation: r3A },
    { id: 'magEye', parent: 'mag', x: 0, y: LZ, rotation: -thetaB, opacity: 0 },
    { id: 'magIris', parent: 'magEye', x: 5, y: 1 },
  ];
  const armR = L.shapes.filter((sh) => /(thumb|palm|lower|upper|elbow)R$/.test(sh.id));
  const rest = L.shapes.filter((sh) => !armR.includes(sh));
  const shapes = [
    stage('bg'),
    glowDot('bubGlow', 'bubble', 0, 0, 150, '#60a5fa', 0.14),
    path('bubS', 'bubble', 'M-90 -62 L74 -62 Q94 -62 94 -42 L94 32 Q94 52 74 52 L-20 52 L-58 70 L-46 52 L-70 52 Q-90 52 -90 32 L-90 -42 Q-90 -62 -70 -62 Z', { fill: { color: '#f8fafc' } }),
    path('bigQS', 'bigQ', ['M-14 -14 Q-14 -32 1 -32 Q17 -32 17 -16 Q17 -4 1 3 L1 13'], stroke('#2563eb', 9)),
    { id: 'bigQD', type: 'ellipse', parent: 'bigQ', x: 1, y: 30, width: 11, height: 11, fill: { color: '#2563eb' } },
    path('bigCk', 'bubble', 'M-28 -4 L-8 16 L28 -24', stroke('#16a34a', 10, { trim: { start: 0, end: 0 } })),
    ...rest,
    // Cán kính (bàn tay vẽ đè lên cán)
    { id: 'magHandle', type: 'rect', parent: 'mag', x: 0, y: (LZ - 18) / 2, width: 8, height: LZ - 18, cornerRadius: 4, fill: lin([['#fdba74', 0], ['#c2410c', 1]], { x: -4, y: 0 }, { x: 4, y: 0 }) },
    ...armR,
    // Mắt phóng to trong tròng kính (cắt theo hình tròn của kính)
    { id: 'magClip', type: 'ellipse', parent: 'magEye', x: 0, y: 0, width: 38, height: 38, fill: { color: '#ffffff' } },
    { id: 'bigSclera', type: 'ellipse', parent: 'magEye', x: 0, y: 0, width: 40, height: 48, fill: { color: '#ffffff' }, stroke: { color: '#1e3a8a', thickness: 2.4 }, clipBy: 'magClip' },
    { id: 'bigIris', type: 'ellipse', parent: 'magIris', x: 0, y: 0, width: 27, height: 32, fill: rad([['#7cb4fb', 0], ['#2563eb', 0.5], ['#0b1437', 1]], { x: 0, y: 6 }, { x: 0, y: -16 }), clipBy: 'magClip' },
    { id: 'bigPupil', type: 'ellipse', parent: 'magIris', x: 0, y: 2, width: 11, height: 13, fill: { color: '#0b1437' }, clipBy: 'magClip' },
    { id: 'bigHl', type: 'ellipse', parent: 'magIris', x: -6, y: -7, width: 9, height: 9, fill: { color: '#ffffff' }, clipBy: 'magClip' },
    { id: 'bigHl2', type: 'ellipse', parent: 'magIris', x: 6, y: 9, width: 4, height: 4, fill: { color: '#ffffff' }, clipBy: 'magClip' },
    // Tròng kính + vành
    { id: 'magGlass', type: 'ellipse', parent: 'mag', x: 0, y: LZ, width: 44, height: 44, fill: rad([[a('#dbeafe', 0.35), 0], [a('#93c5fd', 0.25), 1]], { x: -8, y: -8 }, { x: 22, y: 0 }), stroke: { color: '#f97316', thickness: 6 } },
    path('magGlint', 'mag', `M-12 ${LZ - 6} Q-10 ${LZ - 14} -2 ${LZ - 16}`, stroke('#ffffff', 3)),
  ];
  const t = [];
  // 0–40 nghỉ; 40–80 đưa kính lên mắt; 80–150 soi; 150 tìm ra; 166–206 hạ kính; 280–320 "?" quay lại
  t.push(tr(p + 'armR', 'rotation', [[0, A.r1], [40, A.r1], [80, B.r1], [150, B.r1], [166, B.r1], [206, A.r1], [360, A.r1]]));
  t.push(tr(p + 'foreR', 'rotation', [[0, A.r2], [40, A.r2], [80, B.r2], [166, B.r2], [206, A.r2], [360, A.r2]]));
  t.push(tr('mag', 'rotation', [[0, r3A], [40, r3A], [80, r3B], [110, r3B + 3], [130, r3B - 2], [166, r3B], [206, r3A], [360, r3A]]));
  t.push(tr('magEye', 'opacity', [[0, 0], [72, 0], [82, 1], [158, 1], [166, 0], [360, 0]]));
  t.push(tr('magIris', 'x', [[0, 5], [96, 5], [112, 2], [128, 7], [150, 5], [360, 5]]));
  t.push(tr('magEye', 'scaleX', [[0, 1], [140, 1], [150, 1.15, 'out'], [160, 1], [360, 1]]));
  t.push(tr('magEye', 'scaleY', [[0, 1], [140, 1], [150, 1.15, 'out'], [160, 1], [360, 1]]));
  t.push(tr(p + 'pupils', 'x', [[0, 1], [40, 1], [60, 4], [240, 4], [290, 1], [360, 1]]));
  t.push(tr(p + 'pupils', 'y', [[0, 1], [40, 1], [60, -1], [240, -1], [290, 1], [360, 1]]));
  t.push(tr(p + 'faceLook', 'x', [[0, 0], [60, 4], [260, 4], [300, 0], [360, 0]]));
  t.push(tr('bigQ', 'rotation', [[0, 0], [30, -7], [60, 6], [90, -5], [120, 4], [150, 0], [300, 0], [330, -6], [360, 0]]));
  t.push(tr('bigQ', 'scaleX', [[0, 1], [150, 1], [162, 0, 'in'], [300, 0], [316, 1, 'back'], [360, 1]]));
  t.push(tr('bigQ', 'scaleY', [[0, 1], [150, 1], [162, 0, 'in'], [300, 0], [316, 1, 'back'], [360, 1]]));
  t.push(tr('bigCk', 'trimEnd', [[0, 0], [160, 0], [182, 1, 'out'], [280, 1], [298, 0]]));
  t.push(tr('bubble', 'y', [[0, 150], [90, 144], [180, 152], [270, 144], [360, 150]]));
  t.push(...smile(p, 172, 262));
  t.push(tr(p + 'hop', 'y', [[0, 0], [176, 0], [188, -10, 'out'], [202, 0, 'in'], [360, 0]]));
  return { name: 'Ask', width: W, height: H, groups, shapes, animations: [
    { name: 'loop', fps: 60, duration: 360, loop: 'loop', tracks: t },
    { name: 'idle', fps: 60, duration: 240, loop: 'loop', tracks: L.idle },
    { name: 'blink', fps: 60, duration: 330, loop: 'loop', tracks: L.blink },
  ], stateMachine: sceneSM('Ask') };
}

export const sceneArtboards = [study(), teach(), ask(), start()];
export { lumi, tr, path, a, lin, rad, stroke }; // cho graduate.mjs
