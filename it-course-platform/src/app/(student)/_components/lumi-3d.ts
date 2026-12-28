import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export type Vec3 = [number, number, number];
type Accessory = 'headphones' | 'glasses' | 'beanie' | 'headband' | 'cap';
export type Look = { body: string; bar: string; shoe: string; accessory?: Accessory };

export const NAVY = '#0b1437';
export const WHITE = '#ffffff';

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const matte = (color: string, options: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.42, ...options });
const glossy = (color: string) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2 });

type StageOptions = {
  ambient: number;
  draw: (t: number, dt: number, animate: boolean) => void;
  fit: (width: number, height: number) => void;
};

// Sân khấu WebGL trong host: chỉ vẽ khi đang trong màn hình, đứng yên khi máy giảm chuyển động.
// Ném lỗi khi máy không có WebGL.
export function createStage(host: HTMLElement, camera: THREE.PerspectiveCamera, { ambient, draw, fit }: StageOptions) {
  const canvas = document.createElement('canvas');
  canvas.className = 'block size-full';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  host.append(canvas);
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = ambient;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;
  let frame = 0;
  let visible = false;
  let compiled = false;
  let gone = false;
  const still = () => reduced.matches;

  function render(now = performance.now()) {
    if (!compiled) return;
    // Mốc của requestAnimationFrame có thể sớm hơn performance.now() của lần vẽ trước.
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = Math.max(now, last);
    draw(now / 1000, dt, !still());
    renderer.render(scene, camera);
  }
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    render(now);
  }
  function updateLoop() {
    cancelAnimationFrame(frame);
    if (visible && compiled && !still()) frame = requestAnimationFrame(loop);
  }

  const inView = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    updateLoop();
  });
  inView.observe(host);
  const sizes = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    fit(clientWidth, clientHeight);
    render();
  });
  sizes.observe(host);
  reduced.addEventListener('change', updateLoop);

  // Dịch shader song song rồi mới vẽ, nếu không khung đầu chặn trang vài trăm ms.
  // Chờ một microtask để nơi gọi kịp thêm vật thể vào scene.
  const ready = Promise.resolve()
    .then(() => renderer.compileAsync(scene, camera))
    .then(() => {
      if (gone) return;
      compiled = true;
      render();
      updateLoop();
    });

  function free() {
    scene.traverse((o) => {
      if (o instanceof THREE.DirectionalLight) o.dispose();
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat()) {
        m.map?.dispose();
        m.dispose();
      }
    });
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return {
    ready,
    canvas,
    scene,
    still,
    render,
    dispose() {
      gone = true;
      cancelAnimationFrame(frame);
      inView.disconnect();
      sizes.disconnect();
      reduced.removeEventListener('change', updateLoop);
      canvas.remove();
      ready.finally(free);
    },
  };
}

export function lumiFactory() {
  const R = 0.6;
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, -R);
  bodyShape.absarc(0, 0, R, -Math.PI / 2, Math.PI * 1.25, false);
  bodyShape.lineTo(-R, -R);
  const bodyGeo = toCreasedNormals(
    new THREE.ExtrudeGeometry(bodyShape, { depth: 0.24, bevelSize: 0.2, bevelThickness: 0.24, bevelSegments: 12, curveSegments: 56 }),
    0.7,
  );
  bodyGeo.translate(0, 0, -0.12);
  const mouthShape = new THREE.Shape();
  mouthShape.moveTo(-0.105, 0);
  mouthShape.quadraticCurveTo(0, 0.03, 0.105, 0);
  mouthShape.bezierCurveTo(0.1, -0.18, -0.1, -0.18, -0.105, 0);
  const mouthGeo = new THREE.ShapeGeometry(mouthShape, 14);
  const ball = new THREE.SphereGeometry(1, 36, 24);
  const dome = new THREE.SphereGeometry(0.6, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const barGeo = new THREE.CapsuleGeometry(0.215, 1.16, 8, 24);
  const soleGeo = new THREE.CapsuleGeometry(0.15, 0.2, 5, 16).rotateX(Math.PI / 2);

  const ink = matte(NAVY, { roughness: 0.5 });
  const white = matte(WHITE, { roughness: 0.38 });
  const blush = new THREE.MeshBasicMaterial({ color: '#ffa37a' });
  const glint = new THREE.MeshBasicMaterial({ color: WHITE });
  const mouthMat = new THREE.MeshBasicMaterial({ color: '#7d1230' });

  return ({ body, bar, shoe, accessory }: Look) => {
    const root = new THREE.Group();
    const torso = new THREE.Group();
    root.add(torso);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, at?: Vec3, scale?: Vec3, parent: THREE.Object3D = torso) => {
      const mesh = new THREE.Mesh(geo, mat);
      if (at) mesh.position.set(...at);
      if (scale) mesh.scale.set(...scale);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    add(bodyGeo, glossy(body));
    add(barGeo, glossy(bar), [0.8, 0, -0.1]);

    const head = new THREE.Group();
    head.position.set(0.02, 0.04, 0.35);
    torso.add(head);
    add(ball, white, undefined, [0.45, 0.45, 0.075], head).castShadow = false;
    const face = new THREE.Group();
    face.position.z = 0.07;
    head.add(face);
    const eyes = [-1, 1].map((side) => {
      const eye = new THREE.Group();
      eye.position.set(side * 0.16, 0.05, 0.012);
      add(ball, ink, undefined, [0.078, 0.12, 0.03], eye);
      add(ball, glint, [0.024, 0.048, 0.028], [0.03, 0.03, 0.012], eye);
      face.add(eye);
      add(ball, blush, [side * 0.29, -0.1, -0.012], [0.075, 0.05, 0.012], face);
      return eye;
    });
    const mouth = add(mouthGeo, mouthMat, [0, -0.13, 0.022], undefined, face);

    if (accessory === 'headphones') {
      const mat = matte('#ff6120');
      add(new THREE.TorusGeometry(0.8, 0.06, 12, 50, Math.PI * 0.92), mat, [0, 0.06, 0]).rotation.z = Math.PI * 0.04;
      const cup = new THREE.CapsuleGeometry(0.17, 0.12, 6, 16);
      for (const side of [-1, 1]) add(cup, mat, [side * 0.81, 0.02, 0.02], [0.72, 1, 1.15]);
    }
    if (accessory === 'glasses') {
      const rim = new THREE.TorusGeometry(0.145, 0.026, 10, 30);
      for (const side of [-1, 1]) add(rim, ink, [side * 0.16, 0.05, 0.035], undefined, face);
    }
    if (accessory === 'cap') {
      const mat = matte('#ff6120');
      add(dome, mat, [0, 0.46, 0], [1, 0.82, 0.8]);
      add(ball, mat, [0.05, 0.5, 0.42], [0.42, 0.05, 0.36]);
    }
    if (accessory === 'headband') {
      add(new THREE.TorusGeometry(0.7, 0.075, 10, 50), matte('#e23b1b'), [0, 0.46, 0], [0.93, 0.8, 1.5]).rotation.x = Math.PI / 2;
    }
    if (accessory === 'beanie') {
      const wool = matte(WHITE, { roughness: 0.8 });
      add(dome, wool, [0, 0.42, 0], [1.033, 0.98, 0.827]);
      add(new THREE.TorusGeometry(0.61, 0.085, 10, 40), wool, [0, 0.43, 0], [1, 0.8, 1]).rotation.x = Math.PI / 2;
      add(ball, matte('#ff6120', { roughness: 0.9 }), [0, 1.06, 0], [0.14, 0.14, 0.14]);
    }

    const limb = (at: Vec3, path: Vec3[], radius: number, tip: (g: THREE.Group, end: Vec3) => void) => {
      const g = new THREE.Group();
      g.position.set(...at);
      torso.add(g);
      const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
      add(new THREE.TubeGeometry(curve, 16, radius, 10), ink, undefined, undefined, g);
      tip(g, path[path.length - 1]);
      return g;
    };
    const hand = (g: THREE.Group, [x, y, z]: Vec3) => {
      add(ball, white, [x, y, z], [0.15, 0.15, 0.14], g);
      add(ball, white, [x + 0.06, y + 0.13, z + 0.04], [0.055, 0.09, 0.055], g);
    };
    const shoeMat = matte(shoe, { roughness: 0.38 });
    const foot = (g: THREE.Group, [x, y, z]: Vec3) => {
      add(ball, shoeMat, [x, y + 0.02, z + 0.09], [0.16, 0.13, 0.25], g);
      add(soleGeo, white, [x, y - 0.06, z + 0.09], [1.08, 0.34, 1.02], g);
    };
    const leg: Vec3[] = [[0, 0, 0], [0.02, -0.22, 0.03], [0, -0.46, 0]];
    return {
      root,
      torso,
      face,
      eyes,
      mouth,
      armL: limb([-0.72, -0.1, 0], [[0, 0, 0], [-0.2, -0.14, 0.04], [-0.3, -0.38, 0.08]], 0.055, hand),
      armR: limb([0.98, 0.02, 0], [[0, 0, 0], [0.2, 0.1, 0.02], [0.26, 0.42, 0.04]], 0.055, hand),
      legL: limb([-0.26, -0.72, 0], leg, 0.065, foot),
      legR: limb([0.26, -0.72, 0], leg, 0.065, foot),
    };
  };
}
