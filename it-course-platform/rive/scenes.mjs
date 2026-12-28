import { lumiArtboard } from './lumi-spec.mjs';

const a = (hex, alpha) => '#' + Math.round(alpha * 255).toString(16).padStart(2, '0') + hex.slice(1);
const lin = (stops, start, end) => ({ gradient: { type: 'linear', stops: stops.map(([color, position]) => ({ color, position })), start, end } });
const rad = (stops, start, end) => ({ gradient: { type: 'radial', stops: stops.map(([color, position]) => ({ color, position })), start, end } });
const stroke = (color, thickness, extra = {}) => ({ stroke: { color, thickness, cap: 'round', join: 'round', ...extra } });

// Chỉ hỗ trợ path M/L/Q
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

function lumi(p, parent, x, y, s, pose = {}) {
  const skip = (id) => id === 'sparkles' || id.startsWith('spark');
  const groups = lumiArtboard.groups.filter((g) => !skip(g.id)).map((g) => {
    const out = { ...g, id: p + g.id, parent: g.parent ? p + g.parent : parent };
    if (g.id === 'lumi') Object.assign(out, { x, y, scaleX: s, scaleY: s });
    if (pose[g.id] !== undefined) out.rotation = pose[g.id];
    return out;
  });
  const shapes = lumiArtboard.shapes.filter((sh) => !skip(sh.id)).map((sh) => ({ ...sh, id: p + sh.id, parent: p + sh.parent }));
  // Bỏ track tay để từng cảnh tự điều khiển tay
  const pick = (name, dropArms) => lumiArtboard.animations.find((an) => an.name === name).tracks
    .filter((t) => !(dropArms && /^(arm|fore)/.test(t.target)))
    .map((t) => ({ ...t, target: p + t.target }));
  return { groups, shapes, idle: pick('idle', true), blink: pick('blink') };
}

export { lumi, tr, path, a, lin, rad, stroke };
