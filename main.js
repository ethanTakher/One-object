import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias:true });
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
camera.position.set(-2, 15, 40);
camera.lookAt(0, 9.5, 0);

/* ---------- Lighting: in front of the church, behind the camera, a bit to the left ---------- */
const sun = new THREE.DirectionalLight(0xffffff, 3.6);
sun.position.set(-16, 14, 34);
sun.target.position.set(0, 6, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
const sc = sun.shadow.camera;
sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
scene.add(new THREE.AmbientLight(0xffffff, 0.04));

/* ---------- Textures ---------- */
function stoneTexture() {
  const w = 512, h = 1024;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const v = 150 + Math.random() * 80;
    g.fillStyle = `rgba(${v},${v - 6},${v - 18},0.18)`;
    g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 6);
  }
  g.fillStyle = 'rgba(0,0,0,0.10)';
  for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 2);
  for (let r = 0; r < h / 64; r++) {
    for (let k = 0; k < 8; k++) {
      const x = k * 64 + (r % 2 ? 32 : 0) + 24, y = r * 64 + 10;
      g.fillStyle = '#17130f';
      g.beginPath(); g.roundRect(x, y, 10, 40, 5); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fillRect(x + 12, y + 4, 2, 32);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function plainStone(rx = 4, ry = 4) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d3cabb'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const v = 150 + Math.random() * 80;
    g.fillStyle = `rgba(${v},${v - 6},${v - 18},0.2)`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  g.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 256, 1);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function arcadeTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#d3cabb'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#15110d';
  for (let i = 0; i < 16; i++) {
    const x = i * 32 + 8;
    g.beginPath(); g.moveTo(x, 120); g.lineTo(x, 50); g.lineTo(x + 8, 34); g.lineTo(x + 16, 50); g.lineTo(x + 16, 120); g.fill();
    g.fillStyle = '#15110d';
    g.fillRect(x + 2, 10, 12, 14);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function roseTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d3cabb'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3; i++) {
    const cx = 85 + i * 170, cy = 200;
    g.fillStyle = '#14100c';
    g.beginPath(); g.arc(cx, cy, 62, 0, 7); g.fill();
    g.strokeStyle = '#d9d0c0'; g.lineWidth = 6;
    for (let k = 0; k < 8; k++) {
      g.beginPath(); g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(k * Math.PI / 4) * 62, cy + Math.sin(k * Math.PI / 4) * 62); g.stroke();
    }
    g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.stroke();
  }
  g.fillStyle = '#15110d';
  for (let i = 0; i < 12; i++) g.fillRect(20 + i * 40, 310, 14, 120);
  for (let i = 0; i < 12; i++) g.fillRect(20 + i * 40, 440, 14, 60);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const towerTex = stoneTexture();
const stoneMat = new THREE.MeshStandardMaterial({ map: plainStone(), roughness: 0.9 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x090806, roughness: 1 });

function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  scene.add(m);
  return m;
}

/* ---------- Base platform ---------- */
const base = mesh(new THREE.BoxGeometry(32, 0.8, 24), stoneMat, 0, -0.4, 2);
base.material = new THREE.MeshStandardMaterial({ map: plainStone(8, 6), roughness: 1 });
mesh(new THREE.BoxGeometry(20, 0.15, 8), stoneMat, -7, 0.05, 11);

/* ---------- Towers (hyperboloid-ish, tapering, windowed) ---------- */
function tower(x, z, h, r, opts = {}) {
  const pts = [];
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const rad = r * (1 - 0.62 * Math.pow(t, 1.25)) * (1 + 0.05 * Math.sin(t * 9));
    pts.push(new THREE.Vector2(rad, t * h));
  }
  const tex = towerTex.clone(); tex.needsUpdate = true;
  tex.repeat.set(Math.max(2, Math.round(r * 3.2)), Math.max(1, Math.round(h / 4.5)));
  const mat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.2, roughness: 0.92 });
  const geo = new THREE.LatheGeometry(pts, 20);
  const m = mesh(geo, mat, x, 0, z);
  const top = r * 0.38;
  if (opts.white) {
    mesh(new THREE.ConeGeometry(top * 1.05, h * 0.12, 16), whiteMat, x, h + h * 0.06 - 0.05, z);
  } else {
    mesh(new THREE.CylinderGeometry(top * 0.8, top, 0.5, 14), stoneMat, x, h + 0.2, z);
    mesh(new THREE.ConeGeometry(top * 0.8, 0.9, 12), whiteMat, x, h + 0.9, z);
    mesh(new THREE.SphereGeometry(0.17, 10, 8), whiteMat, x, h + 1.5, z);
  }
  return m;
}

// Central Tower of Jesus
tower(0.3, -1.5, 15.5, 1.55, { white: true });
mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.6, 8), whiteMat, 0.3, 17.6, -1.5);
mesh(new THREE.BoxGeometry(1.5, 0.28, 0.28), whiteMat, 0.3, 17.6, -1.5);
mesh(new THREE.BoxGeometry(0.28, 1.5, 0.28), whiteMat, 0.3, 18.0, -1.5);
mesh(new THREE.OctahedronGeometry(0.4), whiteMat, 0.3, 19.1, -1.5);

// Evangelist towers
tower(-2.6, -1.8, 12.2, 1.1);
tower(3.4, -1.9, 12.4, 1.1);
tower(-1.0, 1.2, 12.0, 1.15);
tower(1.8, 1.2, 11.6, 1.1);
// Tower of Mary with star
tower(-3.8, -3.2, 9.8, 1.2);
mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), stoneMat, -3.8, 10.8, -3.2);
{
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), whiteMat);
  star.scale.set(1, 1, 0.2); star.position.set(-3.8, 11.9, -3.2); star.castShadow = true;
  scene.add(star);
}
// Apostle towers
const left = [[-10.3, 1.5, 8.8], [-8.4, 1.6, 10.2], [-6.2, 2.4, 9.0], [-4.7, 3.2, 8.4]];
const right = [[4.3, -2.2, 9.4], [5.7, -1.6, 8.2], [7.2, -0.8, 9.6], [8.7, -0.5, 10.4], [10.0, -0.2, 11.2], [6.2, 1.2, 9.0]];
left.forEach(([x, z, h]) => tower(x, z, h, 1.05));
right.forEach(([x, z, h]) => tower(x, z, h, 1.0));
tower(-1.3, 5.2, 10.4, 1.25);

/* ---------- Nave / transept body ---------- */
const bodyMat = new THREE.MeshStandardMaterial({ map: plainStone(5, 3), roughness: 0.95 });
mesh(new THREE.BoxGeometry(12, 6.5, 9), bodyMat, 1, 3.25, -1.5);

const roseMat = new THREE.MeshStandardMaterial({ map: roseTexture(), roughness: 0.9 });
mesh(new THREE.BoxGeometry(5.8, 6.2, 1.2), roseMat, 2.6, 3.1, 4.2);
mesh(new THREE.BoxGeometry(6, 0.3, 1.4), stoneMat, 2.6, 6.3, 4.2);

const gableShape = new THREE.Shape();
gableShape.moveTo(-0.45, 0); gableShape.lineTo(-0.38, 0.9); gableShape.lineTo(0, 2.1);
gableShape.lineTo(0.38, 0.9); gableShape.lineTo(0.45, 0); gableShape.closePath();
const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.35, bevelEnabled: false });
for (let i = 0; i < 9; i++) {
  const g = new THREE.Mesh(gableGeo, whiteMat);
  g.position.set(-3.1 + i * 1.0, 6.5, 3.4 - (i % 2) * 0.15);
  g.castShadow = g.receiveShadow = true;
  scene.add(g);
  mesh(new THREE.ConeGeometry(0.07, 0.4, 5), whiteMat, -3.1 + i * 1.0, 8.7, 3.55);
}
for (let i = 0; i < 7; i++) {
  const g = new THREE.Mesh(gableGeo, whiteMat);
  g.scale.set(1.1, 1.3, 1);
  g.position.set(-2.4 + i * 1.3, 7.2, 0.8);
  g.castShadow = g.receiveShadow = true;
  scene.add(g);
}

const arcMat = new THREE.MeshStandardMaterial({ map: arcadeTexture(), roughness: 0.95 });
mesh(new THREE.BoxGeometry(11, 2.4, 2.2), arcMat, 2.2, 1.2, 7.2);
for (let i = 0; i < 22; i++) {
  mesh(new THREE.ConeGeometry(0.22, 0.9, 4), stoneMat, -3 + i * 0.5, 2.85, 8.2);
}
for (let i = 0; i < 4; i++) {
  mesh(new THREE.ConeGeometry(0.5, 4.2 - i * 0.5, 6), stoneMat, 5.2 + i * 0.5, 2.2 + (4.2 - i * 0.5) / 2 - 0.2, 6.2 - i * 0.2);
}

/* ---------- Left apse / chapel ---------- */
{
  const rosette = new THREE.MeshStandardMaterial({ map: arcadeTexture(), roughness: 0.95 });
  mesh(new THREE.BoxGeometry(5.6, 3.0, 4), rosette, -12.3, 1.5, 5.2);
  mesh(new THREE.ConeGeometry(2.4, 3.6, 10), bodyMat, -12.3, 4.7, 5.2);
  for (let i = 0; i < 6; i++) {
    mesh(new THREE.ConeGeometry(0.3, 1.6, 5), stoneMat, -14 + i * 0.7, 3.6, 7.0);
  }
}

/* ---------- Front-left white canopy ---------- */
{
  const g = new THREE.Group();
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-4.2, 0); roofShape.lineTo(0, 3.0); roofShape.lineTo(4.2, 0);
  roofShape.lineTo(3.8, -0.35); roofShape.lineTo(0, 2.5); roofShape.lineTo(-3.8, -0.35); roofShape.closePath();
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 5.5, bevelEnabled: false }), whiteMat);
  roof.castShadow = roof.receiveShadow = true;
  g.add(roof);
  for (let i = 0; i < 12; i++) {
    const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.35, 4, 8), darkMat);
    w.position.set(-3.1 + i * 0.5, 1.4, 5.52);
    g.add(w);
  }
  g.scale.set(0.85, 0.85, 0.85);
  g.position.set(-8.3, 3.5, 6.2);
  g.rotation.y = -0.55;
  scene.add(g);
  const colGeo = new THREE.CylinderGeometry(0.1, 0.2, 3.8, 8);
  const cols = [[-10.2, 6.8, 0.3], [-8.6, 8.8, 0.15], [-7.0, 9.6, -0.1], [-5.6, 9.4, -0.35], [-9.6, 4.8, -0.4]];
  cols.forEach(([x, z, tilt], i) => {
    const c = mesh(colGeo, stoneMat, x, 1.8, z);
    c.rotation.z = tilt; c.rotation.x = 0.1 * (i % 2 ? 1 : -1);
  });
  mesh(new THREE.BoxGeometry(5, 0.2, 3), stoneMat, -7.2, 0.15, 8.4).rotation.y = -0.45;
  mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), whiteMat, -8.4, 7.6, 6.2);
  mesh(new THREE.BoxGeometry(0.5, 0.12, 0.12), whiteMat, -8.4, 7.75, 6.2);
}

/* ---------- Passion facade ---------- */
{
  const leaf = new THREE.SphereGeometry(1, 16, 12);
  const data = [
    [8.3, 3.2, 0.3, 1.0, 5.6, 0.12], [9.1, 3.6, 1.2, 0.95, 6.2, -0.1], [10.0, 3.9, 2.0, 1.0, 6.6, 0.08],
    [10.9, 3.6, 3.0, 1.05, 6.2, -0.12], [11.7, 3.2, 4.0, 0.95, 5.6, 0.1], [9.6, 3.0, 3.4, 0.85, 5.2, 0.15], [8.6, 2.8, 2.4, 0.8, 4.8, -0.15]
  ];
  data.forEach(([x, y, z, rw, rh, tz]) => {
    const m = mesh(leaf, stoneMat, x, y, z);
    m.scale.set(rw * 0.55, rh * 0.5 + 0.6, 0.45);
    m.rotation.z = tz; m.rotation.y = 0.5;
  });
  for (let i = 0; i < 9; i++) {
    const p = mesh(new THREE.CylinderGeometry(0.06, 0.1, 6 + (i % 3), 6), stoneMat, 8 + i * 0.5, 3.5, 0.5 + i * 0.5);
    p.rotation.z = (i % 2 ? 0.18 : -0.12);
  }
  mesh(new THREE.BoxGeometry(5, 0.3, 6), stoneMat, 10, 0.1, 2.5);
}

/* ---------- Render ---------- */
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.9 ? 42 : 32;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.render(scene, camera);
}
addEventListener('resize', resize);
resize();