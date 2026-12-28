import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createStage, lumiFactory, matte, mix, NAVY, WHITE, type Look, type Vec3 } from './lumi-3d';

export type Classroom = {
  ready: Promise<void>;
  teach: (field: number) => void;
  dispose: () => void;
};

const BLUE = '#2563eb';
const ORANGE = '#ff6b2c';
const YELLOW = '#ffd23f';

const SCREEN_W = 1280;
const SCREEN_H = 640;
const LESSON_BG = ['#ffc933', '#0f9f8f', '#5b3fd6', ORANGE, NAVY, '#e0527a'];

const CAST: (Look & { seat: [number, number] })[] = [
  { body: '#5b92ff', bar: '#1741c4', shoe: '#ff6120', accessory: 'headphones', seat: [-4.8, 1.75] },
  { body: '#19c2ae', bar: '#0b7d70', shoe: WHITE, accessory: 'glasses', seat: [-2.7, 1.75] },
  { body: '#a78bfa', bar: '#6d3fe0', shoe: '#ff6120', accessory: 'beanie', seat: [-0.9, 0.75] },
  { body: '#ff8a3d', bar: '#d9480f', shoe: BLUE, seat: [0.9, 1.75] },
  { body: YELLOW, bar: '#e0a000', shoe: '#e23b1b', accessory: 'headband', seat: [2.8, 0.75] },
  { body: '#ff9db8', bar: '#e0527a', shoe: WHITE, accessory: 'cap', seat: [4.7, 1.75] },
];

// Mỗi phím là [chữ, bề rộng]; hàng cuối để trống chữ, sáu phím ở đó mang tên lĩnh vực.
const KEY_ROWS: [string, number][][] = [
  [...'QWERTYUIOP', ''].map((k) => [k, 1]),
  [['', 1.5], ...[...'ASDFGHJK'].map((k): [string, number] => [k, 1]), ['', 1.5]],
  [['', 2], ...[...'ZXCVBNM'].map((k): [string, number] => [k, 1]), ['', 2]],
  CAST.map(() => ['', 11 / 6]),
];
const FIELD_ROW = KEY_ROWS.length - 1;

const TEACHER_SPOT = new THREE.Vector3(-3.95, 0.02, -1.35);
const SEATED_SCALE = 0.66;
const TEACHER_SCALE = 1.12;
const SWAP_AFTER = 4.6; // giây
const NARROW = 1000; // px: dưới mức này chữ nằm trên, laptop nằm dưới

function keycapGeometry(w: number) {
  const rings = [
    [0.03, 0.1, 0],
    [0.1, 0.13, 0.4],
    [0.11, 0.13, 0.44],
    [0.135, 0.13, 0.475],
    [0.17, 0.12, 0.49],
  ].map(([inset, r, y]) => [w / 2 - inset, 0.5 - inset, r, y]);
  for (const f of [0.86, 0.62, 0.34, 0.02]) {
    rings.push([(w / 2 - 0.17) * f, 0.33 * f, 0.12 * f, 0.49 - 0.035 * (1 - f * f)]);
  }
  const corners = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]];
  const n = 32;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (const [hw, hd, r, y] of rings) {
    for (const [sx, sz, quarter] of corners) {
      for (let i = 0; i < 8; i++) {
        const a = ((quarter + i / 7) * Math.PI) / 2;
        const x = sx * (hw - r) + Math.cos(a) * r;
        const z = sz * (hd - r) + Math.sin(a) * r;
        position.push(x, y, z);
        uv.push(x / (w - 0.34) + 0.5, 0.5 - z / 0.66);
      }
    }
  }
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const a = k * n + i;
      const b = k * n + ((i + 1) % n);
      index.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const cap = new THREE.BufferGeometry();
  cap.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  cap.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  cap.setIndex(index);
  cap.computeVertexNormals();
  const top = cap.clone();
  top.setIndex(index.slice(4 * n * 6));
  top.translate(0, 0.004, 0);
  return { cap, top };
}

function keyLabel(text: string, color: string, w: number, size: number, font: string) {
  const canvas = document.createElement('canvas');
  canvas.height = 192;
  canvas.width = Math.round((canvas.height * (w - 0.34)) / 0.66);
  const g = canvas.getContext('2d')!;
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let s = size;
  do {
    g.font = `800 ${s}px ${font}`;
    s -= 2;
  } while (g.measureText(text).width > canvas.width * 0.95);
  g.fillText(text, canvas.width / 2, canvas.height / 2 + s * 0.04);
  return screenTexture(canvas);
}

function screenTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const INVADER = ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'];

function drawLesson(g: CanvasRenderingContext2D, field: number, title: string, t: number, font: string) {
  const rect = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  const dot = (x: number, y: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  g.fillStyle = WHITE;
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);
  rect(26, 26, 900, 588, 18, LESSON_BG[field]);

  const sway = Math.sin(t * 2);
  g.save();
  g.translate(300, 60);
  if (field === 0) {
    rect(60, 70, 470, 330, 16, WHITE);
    rect(60, 70, 470, 44, 16, '#c3d4ff');
    dot(86, 92, 8, BLUE);
    dot(112, 92, 8, BLUE);
    rect(88, 140, 190 + sway * 20, 110, 10, ORANGE);
    rect(300 + sway * 20, 140, 200 - sway * 20, 22, 8, '#c3d4ff');
    rect(300 + sway * 20, 178, 150, 22, 8, '#dbe5ff');
    rect(88, 274, 412, 22, 8, '#dbe5ff');
    rect(88, 312, 300, 22, 8, '#dbe5ff');
    rect(88, 350, 120, 34, 8, BLUE);
  } else if (field === 1) {
    [120, 210, 160, 280, 340].forEach((h, k) => {
      const v = h * (0.88 + 0.12 * Math.sin(t * 2 + k));
      rect(70 + k * 94, 420 - v, 66, v, 10, k === 4 ? YELLOW : WHITE);
    });
    rect(50, 428, 490, 8, 4, '#a5eee4');
  } else if (field === 2) {
    const nodes = [[90, 130], [90, 250], [90, 370], [300, 90], [300, 200], [300, 310], [300, 410], [510, 250]];
    const lit = 3 + (Math.floor(t * 3) % 4);
    const wire = (a: number, b: number, on: boolean) => {
      g.strokeStyle = on ? YELLOW : 'rgba(255,255,255,.35)';
      g.beginPath();
      g.moveTo(nodes[a][0], nodes[a][1]);
      g.lineTo(nodes[b][0], nodes[b][1]);
      g.stroke();
    };
    g.lineWidth = 6;
    for (let hidden = 3; hidden < 7; hidden++) {
      for (let input = 0; input < 3; input++) wire(input, hidden, hidden === lit);
      wire(hidden, 7, hidden === lit);
    }
    nodes.forEach(([x, y], k) => dot(x, y, 30, k === 7 || k === lit ? YELLOW : WHITE));
  } else if (field === 3) {
    rect(190, 40, 220, 400, 34, NAVY);
    rect(204, 54, 192, 372, 24, WHITE);
    rect(222, 80, 156, 90, 12, '#ffd9c7');
    for (let k = 0; k < 4; k++) rect(222, 190 + k * 50, 156, 36, 10, k === Math.floor(t * 1.5) % 4 ? ORANGE : '#e6ebf7');
    rect(480, 150 + sway * 14, 110, 70, 16, WHITE);
    dot(510, 185 + sway * 14, 10, ORANGE);
    dot(540, 185 + sway * 14, 10, ORANGE);
  } else if (field === 4) {
    const step = (Math.floor(t * 2) % 2) * 18;
    INVADER.forEach((row, y) => [...row].forEach((v, x) => v === '1' && rect(70 + x * 40 + step, 70 + y * 40, 38, 38, 4, YELLOW)));
    rect(250, 420, 90, 24, 6, WHITE);
  } else {
    rect(80, 90, 210, 210, 20, WHITE);
    g.fillStyle = YELLOW;
    g.beginPath();
    g.moveTo(420, 90);
    g.lineTo(530, 290);
    g.lineTo(310, 290);
    g.fill();
    dot(190, 380, 60, BLUE);
    g.strokeStyle = NAVY;
    g.lineWidth = 5;
    g.setLineDash([14, 10]);
    g.strokeRect(66 + sway * 5, 76 + sway * 5, 238 - sway * 10, 238 - sway * 10);
    g.setLineDash([]);
    rect(320, 330, 210, 26, 8, WHITE);
    rect(320, 372, 150, 26, 8, WHITE);
  }
  g.restore();

  const played = (t * 0.055 + field * 0.13) % 1;
  rect(56, 580, 700, 12, 6, 'rgba(255,255,255,.4)');
  rect(56, 580, 700 * played, 12, 6, WHITE);
  dot(56 + 700 * played, 586, 13, WHITE);

  g.textBaseline = 'alphabetic';
  g.fillStyle = NAVY;
  g.font = `800 58px ${font}`;
  g.fillText(title, 954, 92);
  g.fillStyle = '#4a5878';
  g.font = `600 26px ${font}`;
  g.fillText('Nội dung khoá học', 954, 136);
  const current = 2 + (field % 3);
  [190, 150, 210, 170, 200, 140, 180].forEach((w, k) => {
    const y = 176 + k * 63;
    rect(954, y, 300, 50, 10, k === current ? '#e3ebff' : '#f3f5fb');
    dot(984, y + 25, 13, k < current ? BLUE : k === current ? ORANGE : '#c9d2e6');
    rect(1010, y + 19, w, 12, 6, k <= current ? '#5b6b8f' : '#c9d2e6');
    if (k >= current) return;
    g.strokeStyle = WHITE;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(978, y + 25);
    g.lineTo(983, y + 30);
    g.lineTo(991, y + 20);
    g.stroke();
  });
}

// Lớp học trên laptop: một Lumi đứng dạy, năm Lumi ngồi trên phím. Bấm Lumi hoặc phím lĩnh vực thì Lumi đó lên dạy.
// Ném lỗi khi máy không có WebGL.
export function createClassroom(host: HTMLElement, fields: string[], onTeach: (field: number) => void): Classroom {
  const font = getComputedStyle(host).fontFamily;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);
  const { canvas, scene, still, render, ready, dispose } = createStage(host, camera, { ambient: 0.42, draw, fit });
  const sun = new THREE.DirectionalLight(WHITE, 2.5);
  sun.position.set(-5, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -7, near: 1, far: 34 });
  scene.add(sun, new THREE.HemisphereLight('#dfe8ff', '#1b46c2', 0.55));

  const laptop = new THREE.Group();
  const lid = new THREE.Group();
  lid.position.set(0, 0.05, -2.72);
  lid.rotation.x = -0.13;
  laptop.add(lid);
  scene.add(laptop);
  const shell = matte('#eaf0ff', { roughness: 0.34 });
  const box = (size: Vec3, radius: number, mat: THREE.Material, at: Vec3, parent = laptop) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 6, radius), mat);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  };
  box([12.1, 0.62, 6.7], 0.28, shell, [0, -0.32, 0.45]);
  box([11.3, 0.1, 4.3], 0.05, matte('#0b2a86', { roughness: 0.7 }), [0, 0, 1.25]);
  box([12.1, 6.9, 0.34], 0.17, shell, [0, 3.5, 0], lid);
  box([11.66, 6.2, 0.06], 0.03, matte(NAVY, { roughness: 0.5 }), [0, 3.55, 0.16], lid);

  const lessonCanvas = document.createElement('canvas');
  lessonCanvas.width = SCREEN_W;
  lessonCanvas.height = SCREEN_H;
  // Vẽ lại liên tục: canvas nằm ở RAM và không dựng mipmap thì mỗi lần chép lên GPU không làm khựng khung hình.
  const lesson = lessonCanvas.getContext('2d', { willReadFrequently: true })!;
  const lessonTexture = screenTexture(lessonCanvas);
  lessonTexture.generateMipmaps = false;
  lessonTexture.minFilter = THREE.LinearFilter;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(11.36, 5.68), new THREE.MeshBasicMaterial({ map: lessonTexture, toneMapped: false }));
  screen.position.set(0, 3.55, 0.2);
  lid.add(screen);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ color: '#0a2470', opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.64;
  floor.receiveShadow = true;
  scene.add(floor);

  const targets: THREE.Object3D[] = [];
  const caps = new Map<number, ReturnType<typeof keycapGeometry>>();
  const blueKey = matte('#2f6cf6');
  const whiteKey = matte(WHITE, { roughness: 0.36 });
  const keys = KEY_ROWS.flatMap((row, z) => {
    let left = -5.5;
    return row.map(([letter, w], i) => {
      const field = z === FIELD_ROW ? i : -1;
      if (!caps.has(w)) caps.set(w, keycapGeometry(w));
      const { cap, top } = caps.get(w)!;
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(cap, field >= 0 ? whiteKey : blueKey);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.field = field;
      targets.push(mesh);
      group.add(mesh);
      const text = field >= 0 ? fields[field] : letter;
      if (text) {
        const map = field >= 0 ? keyLabel(text, NAVY, w, 92, font) : keyLabel(text, '#bcd0ff', w, 64, font);
        group.add(new THREE.Mesh(top, new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })));
      }
      const key = { group, x: left + w / 2, z: z - 0.25, y: 0, v: 0, field };
      group.position.set(key.x, 0.04, key.z);
      laptop.add(group);
      left += w;
      return key;
    });
  });
  const fieldKeys = keys.filter((k) => k.field >= 0);
  const nearestKey = ([x, z]: [number, number]) =>
    keys.reduce((a, k) => (Math.hypot(k.x - x, k.z - z) < Math.hypot(a.x - x, a.z - z) ? k : a));

  const makeLumi = lumiFactory();
  const lumis = CAST.map((look, i) => {
    const model = makeLumi(look);
    model.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.userData.field = i;
      targets.push(o);
    });
    laptop.add(model.root);
    return {
      ...model,
      i,
      key: nearestKey(look.seat),
      facingRight: look.seat[0] < -1,
      phase: i * 1.9,
      from: new THREE.Vector3(),
      hop: 1, // 0 → 1 trong lúc nhảy, 1 là đã đứng hoặc ngồi yên
      height: 0,
      squash: 0,
      cheer: 0,
      wave: 0,
    };
  });
  type Lumi = (typeof lumis)[number];

  let teacher = 0;
  let hovered = -1;
  let taken = false; // người xem đã tự chọn thì thôi tự đổi
  let sinceSwap = 0;
  let sinceDraw = 1;
  let pointerMoved = false;
  let facing = 0;
  const pointer = new THREE.Vector2(9, 9);
  const gaze = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();

  const home = (l: Lumi) => (l.i === teacher ? TEACHER_SPOT.clone() : new THREE.Vector3(l.key.x, 0.5 + l.key.y, l.key.z));
  for (const l of lumis) l.root.position.copy(home(l));

  function teach(field: number) {
    if (field === teacher) {
      lumis[field].cheer = 1;
      return;
    }
    const moving = [lumis[teacher], lumis[field]];
    teacher = field;
    sinceSwap = 0;
    sinceDraw = 1;
    onTeach(field);
    for (const l of moving) {
      l.from.copy(l.root.position);
      l.hop = still() ? 1 : 0;
      l.height = l.i === field ? 2.1 : 1.3;
    }
    fieldKeys[field].v -= 5;
    if (still()) render();
  }

  function stepKeys(dt: number, animate: boolean) {
    for (const k of keys) {
      const lit = k.field >= 0 && (k.field === teacher || k.field === hovered);
      const seated = lumis.some((l) => l.key === k && l.i !== teacher && l.hop >= 1);
      const rest = (lit ? -0.1 : 0) + (seated ? -0.1 : 0);
      k.v += ((rest - k.y) * 420 - k.v * 26) * dt;
      k.y = animate ? Math.max(-0.25, Math.min(0.1, k.y + k.v * dt)) : rest;
      k.group.position.y = 0.04 + k.y;
    }
  }

  function land(l: Lumi) {
    l.squash = 1;
    if (l.i === teacher) return;
    l.key.v -= 7;
    for (const k of keys) if (k !== l.key && Math.hypot(k.x - l.key.x, k.z - l.key.z) < 1.6) k.v -= 2.4;
  }

  function stepLumi(l: Lumi, t: number, dt: number, animate: boolean) {
    const m = animate ? 1 : 0;
    const ease = animate ? 1 - Math.exp(-dt * 9) : 1;
    const teaching = l.i === teacher;
    const to = home(l);
    const p = l.root.position;
    if (l.hop < 1) {
      l.hop = Math.min(1, l.hop + dt / 0.85);
      const arc = Math.sin(Math.PI * l.hop);
      p.lerpVectors(l.from, to, l.hop * l.hop * (3 - 2 * l.hop));
      p.y += arc * l.height;
      if (!teaching) p.z += arc * 1.5;
      if (l.hop === 1) land(l);
    } else {
      p.copy(to);
    }
    const flying = l.hop < 1;
    const seated = !teaching && !flying;
    const arc = flying ? Math.sin(Math.PI * l.hop) : 0;
    l.squash *= Math.exp(-dt * 7);
    l.cheer *= Math.exp(-dt * 1.6);

    const grown = teaching ? (flying ? l.hop : 1) : flying ? 1 - l.hop : 0;
    l.root.scale.setScalar(mix(SEATED_SCALE, TEACHER_SCALE, grown));
    const breath = Math.sin(t * 2.4 + l.phase);
    const stretch = 1 + breath * 0.012 * m + (flying ? 0.05 : 0) - l.squash * 0.16;
    const invited = hovered === l.i && seated;
    const bounce = invited || l.cheer > 0.1 ? Math.abs(Math.sin(t * 9)) * 0.16 * m : 0;
    l.torso.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    l.torso.position.y = (seated ? 0.8 : 1.27) * stretch + bounce;
    const turn = teaching ? 0.3 : seated ? (l.facingRight ? 0.42 : -0.3) : 0;
    l.root.rotation.y = mix(l.root.rotation.y, turn, ease);
    l.torso.rotation.x = seated ? -0.2 : -0.08;
    l.torso.rotation.z = flying ? arc * (l.from.x < to.x ? -0.2 : 0.2) : breath * 0.025 * m;

    const swing = (offset: number) => (seated ? Math.sin(t * 3 + l.phase + offset) * 0.1 * m : 0);
    const bend = seated ? -1.42 : -0.6 * arc;
    l.legL.rotation.x = bend + swing(0);
    l.legR.rotation.x = (flying ? -bend : bend) + swing(2);
    l.legL.position.z = l.legR.position.z = seated ? 0.12 : 0;

    const waving = seated && (invited || Math.sin(t * 0.55 + l.phase * 2.3) > 0.82);
    l.wave = mix(l.wave, waving ? 1 : 0, ease);
    l.armR.rotation.z = teaching
      ? -0.75 + Math.sin(t * 3.1) * 0.22 * m
      : flying
        ? 0.3
        : mix(-2.35, 0.25 + Math.sin(t * 8) * 0.12, l.wave);
    l.armR.rotation.y = teaching ? -0.3 : 0;
    l.armL.rotation.z = flying ? -1.5 * arc : teaching ? Math.sin(t * 2.2) * 0.22 * m - 0.1 : 0.1;
    l.armL.rotation.x = seated ? -0.5 : 0;

    const talking = 0.45 + (animate ? Math.abs(Math.sin(t * 7.3)) * 0.75 : 0.4);
    l.mouth.scale.y = teaching ? talking : l.wave > 0.5 ? 1.1 : 0.5;
    const lookX = teaching ? 0.02 + gaze.x * 0.03 : seated ? (l.facingRight ? 0.03 : -0.05) : 0;
    l.face.position.x = mix(l.face.position.x, lookX, ease);
    l.face.position.y = mix(l.face.position.y, seated ? 0.05 : 0.01, ease);
    const blink = animate && (t + l.phase) % 3.9 < 0.13 ? 0.12 : 1;
    for (const eye of l.eyes) eye.scale.y = blink;
  }

  function draw(t: number, dt: number, animate: boolean) {
    if (pointerMoved) {
      pointerMoved = false;
      hovered = pick();
      canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
    }
    sinceSwap += dt;
    sinceDraw += dt;
    if (animate && !taken && sinceSwap > SWAP_AFTER) teach((teacher + 1) % CAST.length);
    if (sinceDraw > 0.09) {
      sinceDraw = 0;
      drawLesson(lesson, teacher, fields[teacher], animate ? t : 3, font);
      lessonTexture.needsUpdate = true;
    }
    laptop.rotation.y = facing + (animate ? Math.min(1, window.scrollY / host.clientHeight) * 0.7 : 0);
    stepKeys(dt, animate);
    for (const l of lumis) stepLumi(l, t, dt, animate);
  }

  function fit(width: number, height: number) {
    camera.aspect = width / height;
    // Giữ laptop lọt khung ở màn hẹp hơn tỉ lệ gốc bằng cách lùi máy quay.
    if (width < NARROW) {
      const back = Math.max(1, 0.51 / camera.aspect);
      facing = -0.14;
      camera.position.set(0, 24 * back, 54.5 * back);
      camera.setViewOffset(width, height, width * 0.012, height * -0.288, width, height);
    } else {
      const back = Math.max(1, 2.04 / camera.aspect);
      facing = -0.36;
      camera.position.set(0, 13 * back, 27.5 * back);
      camera.setViewOffset(width, height, width * -0.2, height * -0.07, width, height);
    }
    camera.lookAt(0, 2, 0);
  }

  function pick() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(targets, false)[0];
    return hit ? (hit.object.userData.field as number) : -1;
  }
  function aim(e: PointerEvent | MouseEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  }
  function choose(field: number) {
    taken = true;
    teach(field);
  }
  canvas.addEventListener('pointermove', (e) => {
    aim(e);
    gaze.copy(pointer);
    pointerMoved = true;
  });
  canvas.addEventListener('pointerleave', () => {
    pointerMoved = false;
    hovered = -1;
  });
  canvas.addEventListener('click', (e) => {
    aim(e);
    const field = pick();
    if (field >= 0) choose(field);
  });

  return { ready, teach: choose, dispose };
}
