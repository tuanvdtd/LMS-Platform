import * as THREE from 'three';
import { createStage, lumiFactory, matte, mix, NAVY, WHITE, type Vec3 } from './lumi-3d';

export type Megaphone = { ready: Promise<void>; dispose: () => void };

// Khung của guest-megaphone.webp trong hình chụp 1240×1040; canvas rộng hơn ảnh về bên trái và lên trên để chừa chỗ cho sóng âm.
const SHOT = { width: 1240, height: 1040, imageTop: 180 };
const FRAME = { left: -236, top: -160, width: 1476, height: 925 };

const CYCLE = 5; // giây: hít hơi, hô ba nhịp, nghỉ
const SHOUT_AT = 0.6;
const BEAT = 0.5;
const BEATS = 3;
const WAVE_LIFE = 1.1;
const ARC_RADIUS = 0.62;

export function createMegaphone(host: HTMLElement): Megaphone {
  const camera = new THREE.PerspectiveCamera(22, SHOT.width / SHOT.height, 0.1, 60);
  camera.position.set(-0.5, 2.1, 8.7);
  camera.lookAt(-0.44, 1.12, 0);
  camera.setViewOffset(SHOT.width, SHOT.height, FRAME.left, SHOT.imageTop + FRAME.top, FRAME.width, FRAME.height);
  const { canvas, scene, still, ready, dispose } = createStage(host, camera, { ambient: 0.5, draw, fit: () => {} });

  const sun = new THREE.DirectionalLight(WHITE, 2.5);
  sun.position.set(-1.2, 9, 3.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight(WHITE, '#8fb0ff', 0.7));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: NAVY, opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const lumi = lumiFactory()({ body: '#4f88ff', bar: '#1741c4', shoe: '#ff6120', accessory: 'headphones' });
  lumi.root.rotation.y = -0.16;
  lumi.armL.visible = false;
  scene.add(lumi.root);

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, at: Vec3, parent: THREE.Object3D) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const ink = matte(NAVY);
  const orange = matte('#ff6120', { side: THREE.DoubleSide, roughness: 0.4 });
  const white = matte(WHITE, { side: THREE.DoubleSide });
  const arm = [new THREE.Vector3(-0.7, -0.1, 0.05), new THREE.Vector3(-0.98, -0.3, 0.34), new THREE.Vector3(-1.08, -0.16, 0.66)];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arm), 24, 0.055, 12), ink, [0, 0, 0], lumi.torso);

  const horn = new THREE.Group();
  horn.position.set(-1.12, 0.02, 0.7);
  lumi.torso.add(horn);
  const cone = (near: number, far: number, length: number, x: number, mat: THREE.Material) => {
    add(new THREE.CylinderGeometry(far, near, length, 64, 1, true), mat, [x, 0, 0], horn).rotation.z = Math.PI / 2;
  };
  cone(0.15, 0.2, 0.3, 0.28, white);
  cone(0.2, 0.3, 0.26, 0, orange);
  cone(0.3, 0.4, 0.22, -0.24, white);
  cone(0.4, 0.66, 0.42, -0.56, orange);
  add(new THREE.TorusGeometry(0.66, 0.045, 14, 60), white, [-0.77, 0, 0], horn).rotation.y = Math.PI / 2;
  add(new THREE.CircleGeometry(0.4, 40), matte('#7a2a08', { side: THREE.DoubleSide }), [-0.35, 0, 0], horn).rotation.y = Math.PI / 2;
  add(new THREE.CapsuleGeometry(0.12, 0.02, 6, 20), ink, [0.45, 0, 0], horn).rotation.z = Math.PI / 2;
  add(new THREE.CapsuleGeometry(0.06, 0.24, 6, 16), ink, [0.06, -0.36, 0], horn);
  add(new THREE.SphereGeometry(1, 30, 20), white, [0.06, -0.36, 0.06], horn).scale.set(0.16, 0.16, 0.15);

  const arc = 1.5;
  const arcGeo = new THREE.TorusGeometry(ARC_RADIUS, 0.055, 10, 40, arc).rotateZ(Math.PI - arc / 2);
  const waves = Array.from({ length: BEATS }, () => {
    const mesh = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: '#ff6120', transparent: true }));
    mesh.visible = false;
    horn.add(mesh);
    return mesh;
  });

  let clock = 0;
  let lean = 0.05;
  let cheer = 0;
  const gaze = new THREE.Vector2();

  function draw(t: number, dt: number, animate: boolean) {
    clock = (clock + dt) % CYCLE;
    cheer *= Math.exp(-dt * 2);
    const m = animate ? 1 : 0;
    const ease = 1 - Math.exp(-dt * 11);
    const beat = (clock - SHOUT_AT) / BEAT;
    const shouting = animate && beat >= 0 && beat < BEATS;
    const inhaling = animate && clock < SHOUT_AT;
    const punch = shouting ? Math.sin(Math.PI * (beat % 1)) : 0;

    lean = mix(lean, inhaling ? -0.17 : shouting ? 0.12 + punch * 0.1 : 0.05, animate ? ease : 1);
    lumi.torso.rotation.z = lean + Math.sin(t * 2.1) * 0.012 * m;
    lumi.torso.rotation.y = Math.sin(t * 0.9) * 0.05 * m;
    const stretch = 1 + Math.sin(t * 2.4) * 0.012 * m + (inhaling ? 0.08 * Math.sin((Math.PI * clock) / SHOUT_AT) : 0) - punch * 0.05;
    lumi.torso.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    lumi.torso.position.y = 1.27 * stretch + (cheer > 0.1 ? Math.abs(Math.sin(t * 9)) * 0.16 * cheer * m : 0);
    horn.rotation.set(0, 0.5, -0.16 - punch * 0.08);
    horn.scale.setScalar(1 + punch * 0.13);

    lumi.mouth.scale.set(1.35, animate ? (shouting ? 0.7 + punch * 1.2 : inhaling ? 0.5 : 0.95) : 1.35, 1);
    lumi.armR.rotation.z = 0.1 + (shouting ? punch * 0.6 : Math.sin(t * 6) * 0.25 * m);
    lumi.face.position.x = mix(lumi.face.position.x, -0.05 + gaze.x * 0.04, animate ? ease : 1);
    lumi.face.position.y = mix(lumi.face.position.y, 0.02 + gaze.y * 0.03, animate ? ease : 1);
    const blink = animate && !shouting && t % 3.3 < 0.13 ? 0.12 : 1;
    for (const eye of lumi.eyes) eye.scale.y = blink;

    waves.forEach((wave, i) => {
      const age = (clock - SHOUT_AT - (i + 0.25) * BEAT) / WAVE_LIFE;
      wave.visible = animate && age > 0 && age < 1;
      if (!wave.visible) return;
      const size = 0.5 + age * 0.55;
      wave.scale.setScalar(size);
      wave.position.x = -0.86 - age * 0.72 + ARC_RADIUS * size;
      wave.material.opacity = Math.min(1, age * 6) * (1 - age ** 2);
    });
  }

  canvas.addEventListener('click', () => {
    if (still()) return;
    clock = SHOUT_AT * 0.4;
    cheer = 1;
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    gaze.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  });
  canvas.addEventListener('pointerleave', () => gaze.set(0, 0));

  return { ready, dispose };
}
