import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

function studio(canvas, clearColor) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setClearColor(clearColor, clearColor === null ? 0 : 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, .05).texture;
  room.dispose();
  pmrem.dispose();
  return { renderer, scene };
}

function roundedPlate(width, height, depth, radius, bevel) {
  const x = width / 2;
  const y = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  return new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 4, curveSegments: 12,
  }).translate(0, 0, -depth / 2);
}

function material(color, metalness, roughness) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

function addMesh(parent, geometry, surface, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function createPhone(viewer, getCue) {
  const canvas = viewer.querySelector('.product-stage');
  const { renderer, scene } = studio(canvas, null);
  const camera = new THREE.PerspectiveCamera(31, 1, .1, 100);
  camera.position.z = 8.7;
  const phone = new THREE.Group();
  scene.add(phone);

  const metal = material(0x777983, .88, .31);
  const rear = material(0xd4d4d7, .28, .41);
  const lens = new THREE.MeshPhysicalMaterial({ color: 0x111725, metalness: .27, roughness: .12, clearcoat: 1 });
  const screen = new THREE.MeshPhysicalMaterial({ color: 0x13151a, roughness: .23, clearcoat: 1 });
  addMesh(phone, roundedPlate(1.56, 3.22, .143, .24, .038), material(0xfafafa, .12, .36));
  addMesh(phone, roundedPlate(1.47, 3.12, .012, .23, .022), screen, 0, 0, .096);
  addMesh(phone, roundedPlate(1.47, 3.12, .012, .23, .022), rear, 0, 0, -.096);
  addMesh(phone, roundedPlate(.58, .59, .042, .12, .025), rear, .388, 1.19, -.137);
  for (const [x, y] of [[.52, 1.32], [.52, 1.06], [.28, 1.19]]) {
    addMesh(phone, new THREE.CylinderGeometry(.111, .119, .065, 40).rotateX(Math.PI / 2), metal, x, y, -.178);
    addMesh(phone, new THREE.SphereGeometry(.089, 32, 16).scale(1, 1, .24), lens, x, y, -.216);
  }
  addMesh(phone, new THREE.SphereGeometry(.041, 24, 12).scale(1, 1, .35), material(0xfff2d9, .04, .36), .255, 1.37, -.18);
  const sideButton = roundedPlate(.035, .29, .082, .016, .009);
  addMesh(phone, sideButton, metal, -.803, .59, 0);
  const volumeButton = material(0xffffff, .06, .38);
  addMesh(phone, sideButton, volumeButton, .803, .68, 0);
  addMesh(phone, sideButton, volumeButton, .803, .32, 0);

  const attachment = material(0xe1e0df, .23, .36);
  const base = roundedPlate(1.41, 1.38, .21, .21, .032);
  addMesh(phone, base, attachment, 0, -.26, -.24);
  addMesh(phone, roundedPlate(1.39, 1.36, .026, .21, .015), material(0xb5b7ba, .55, .38), 0, -.26, -.359);
  const pins = {};
  const pinSurface = material(0x3d555b, .61, .26);
  const pinGeometry = roundedPlate(.42, .063, .059, .022, .007);
  for (const [side, sign] of [['left', 1], ['right', -1]]) {
    const set = new THREE.Group();
    for (const y of [-.101, -.19, -.279]) addMesh(set, pinGeometry, pinSurface, 0, y, -.25);
    phone.add(set);
    pins[side] = { set, sign };
  }

  let width = 0;
  let height = 0;
  let tilt = 0;
  let turn = 0;
  let frame = 0;
  function draw() {
    frame = 0;
    phone.rotation.set(THREE.MathUtils.degToRad(tilt), THREE.MathUtils.degToRad(turn), -.12, 'XYZ');
    const cue = getCue();
    let moving = false;
    for (const [side, { set, sign }] of Object.entries(pins)) {
      const target = sign * (cue === side ? .95 : .57);
      const delta = target - set.position.x;
      const animate = Math.abs(delta) > .004 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      set.position.x = animate ? set.position.x + delta * .25 : target;
      moving ||= animate;
    }
    renderer.render(scene, camera);
    if (moving) frame = requestAnimationFrame(draw);
  }

  viewer.classList.add('has-product-stage');
  return (nextTilt, nextTurn) => {
    tilt = nextTilt;
    turn = nextTurn;
    if (width !== viewer.clientWidth || height !== viewer.clientHeight) {
      width = viewer.clientWidth;
      height = viewer.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    if (!frame) frame = requestAnimationFrame(draw);
  };
}
