import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 300);
camera.position.set(-1, 6.5, 14);
camera.lookAt(0, 1.2, 0);

/* Light: in front of the object, behind the camera, a bit to the left */
const sun = new THREE.DirectionalLight(0xffffff, 3.6);
sun.position.set(-9, 8, 16);
sun.target.position.set(0, 1.2, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
const sc = sun.shadow.camera;
sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 60;
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
scene.add(new THREE.AmbientLight(0xffffff, 0.04));

/* Gömböc-style surface: r^4 = 1 + 4*beta*sin(theta)*cos(phi - P(theta)) */
const BETA = 0.17;
const P = (theta) => 3.0 * theta;

function radius(theta, phi) {
  const r4 = 1 + 4 * BETA * Math.sin(theta) * Math.cos(phi - P(theta));
  return Math.pow(r4, 0.25);
}

/* Lower half only: theta from PI/2 (equator) to PI (bottom pole) */
let geo = new THREE.SphereGeometry(1, 320, 100, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
geo.deleteAttribute('normal');
geo.deleteAttribute('uv');
const pos = geo.attributes.position;
const v = new THREE.Vector3();
for (let i = 0; i < pos.count; i++) {
  v.fromBufferAttribute(pos, i);
  const theta = Math.acos(THREE.MathUtils.clamp(v.y, -1, 1));
  const phi = Math.atan2(v.z, v.x);
  const r = radius(theta, phi);
  pos.setXYZ(i, v.x * r, v.y * r, v.z * r);
}
geo = mergeVertices(geo, 1e-5);
geo.computeVertexNormals();

/* Flat cap closing the cut at the equator */
const SEG = 320;
const capPos = [0, 0, 0];
const capNrm = [0, 1, 0];
for (let i = 0; i <= SEG; i++) {
  const phi = (i / SEG) * Math.PI * 2;
  const r = radius(Math.PI / 2, phi);
  capPos.push(r * Math.cos(phi), 0, r * Math.sin(phi));
  capNrm.push(0, 1, 0);
}
const capIdx = [];
for (let i = 1; i <= SEG; i++) capIdx.push(0, i + 1, i);
const capGeo = new THREE.BufferGeometry();
capGeo.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
capGeo.setAttribute('normal', new THREE.Float32BufferAttribute(capNrm, 3));
capGeo.setIndex(capIdx);

const material = new THREE.MeshPhysicalMaterial({
  color: 0xdedede,
  roughness: 0.32,
  metalness: 0.25,
  clearcoat: 0.6,
  clearcoatRoughness: 0.25,
  side: THREE.DoubleSide
});

const gomboc = new THREE.Group();
const body = new THREE.Mesh(geo, material);
const cap = new THREE.Mesh(capGeo, material);
[body, cap].forEach(m => { m.castShadow = true; m.receiveShadow = true; gomboc.add(m); });
gomboc.scale.setScalar(2.4);
gomboc.rotation.y = 0.5;
scene.add(gomboc);

gomboc.updateMatrixWorld(true);
const box = new THREE.Box3().setFromObject(gomboc);
gomboc.position.y -= box.min.y;

/* Floor that fades into the black background */
function fadeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(0.35, '#999');
  grad.addColorStop(1, '#000');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(14, 96),
  new THREE.MeshStandardMaterial({
    color: 0x6a6a6a, roughness: 0.85,
    transparent: true, alphaMap: fadeTexture()
  })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

/* Render */
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.9 ? 44 : 32;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.render(scene, camera);
}
addEventListener('resize', resize);
resize();