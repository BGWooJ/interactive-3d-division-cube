import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * POC: Interactive 3D infographic with 8 tiles and floating icons.
 * - Hover: soft glow & tilt
 * - Click: open caption overlay (HTML) that can remain open until closed
 * - Layout: 2 x 4 grid (wide) or auto-fit on resize
 */

// ---- Basic scene setup ----
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xEAF6FF, 1);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 6, 15);

// Lights
const ambient = new THREE.AmbientLight(0xffffff, 0.9);
scene.add(ambient);

const dir = new THREE.DirectionalLight(0xffffff, 0.8);
dir.position.set(5, 10, 4);
dir.castShadow = false;
scene.add(dir);

// Controls (optional orbit for slight rotation)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI * 0.56;

// ---- Data model for divisions ----
const divisions = [
  {
    id: 'infosec',
    name: 'Information Security',
    color: '#f7b731',
    glow: '#ffd166',
    description: 'Protects systems and data via prevention, detection, and incident response. Sets policy, conducts assessments, and drives security awareness.',
    icon: 'exclamation'
  },
  {
    id: 'appdev',
    name: 'Application Development',
    color: '#27ae60',
    glow: '#2ecc71',
    description: 'Builds and maintains enterprise applications, services, and APIs. Implements CI/CD and modern engineering practices.',
    icon: 'terminal'
  },
  {
    id: 'adoption',
    name: 'Digital Adoption & Training',
    color: '#3498db',
    glow: '#74b9ff',
    description: 'Enables employees to leverage technology with training, guides, and in-product support for better productivity.',
    icon: 'laptop'
  },
  {
    id: 'fpa',
    name: 'Financial Planning & Analysis',
    color: '#1abc9c',
    glow: '#55efc4',
    description: 'Forecasts, budgets, and analyzes financial performance to inform strategy and investment decisions.',
    icon: 'chart'
  },
  {
    id: 'infra',
    name: 'Infrastructure / Networking',
    color: '#00bcd4',
    glow: '#33d9ff',
    description: 'Runs core platforms, networks, and cloud foundations for reliability, scalability, and performance.',
    icon: 'network'
  },
  {
    id: 'data',
    name: 'Data Management & Governance',
    color: '#f1c40f',
    glow: '#ffe082',
    description: 'Defines data standards, quality, lineage, and access controls to ensure trustworthy, compliant analytics.',
    icon: 'database'
  },
  {
    id: 'risk',
    name: 'Risk & Compliance',
    color: '#6c5ce7',
    glow: '#a29bfe',
    description: 'Manages operational and regulatory risk, compliance obligations, and internal control frameworks.',
    icon: 'shield'
  },
  {
    id: 'rdi',
    name: 'Innovation / Research',
    color: '#e84393',
    glow: '#fd79a8',
    description: 'Explores emerging tech, runs POCs and pilots, and partners with the business to de-risk innovation.',
    icon: 'atom'
  }
];

// ---- Helpers: create tiles and icons ----
const tileSize = 2.6;
const tileGap = 0.5;

// Layout as 2 rows x 4 columns (wide)
const rows = 2;
const cols = 4;

const group = new THREE.Group();
scene.add(group);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;

const pickables = []; // meshes we can raycast against
const iconAnchors = {}; // mapping id -> 3D position for caption anchoring

function makeTile(colorHex) {
  const geo = new THREE.BoxGeometry(tileSize, 0.2, tileSize);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.45,
    metalness: 0.1
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.baseColor = new THREE.Color(colorHex);
  return mesh;
}

function makeGlowSprite(hex) {
  const size = 1.8;
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grd = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, hex + '88'); // center
  grd.addColorStop(1, hex + '00'); // edge fade
  ctx.fillStyle = grd;
  ctx.fillRect(0,0,256,256);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(size, size, size);
  spr.visible = false;
  return spr;
}

function makeIcon(type, baseColor) {
  const col = new THREE.Color(baseColor);
  const dark = col.clone().multiplyScalar(0.75);
  const mat = new THREE.MeshStandardMaterial({ color: dark, metalness: 0.2, roughness: 0.4 });
  const group = new THREE.Group();

  if (type === 'exclamation') {
    const stem = new THREE.CylinderGeometry(0.15, 0.15, 0.9, 24);
    const tip = new THREE.SphereGeometry(0.15, 24, 16);
    const m1 = new THREE.Mesh(stem, mat); m1.position.y = 0.45;
    const m2 = new THREE.Mesh(tip, mat); m2.position.y = -0.55;
    group.add(m1, m2);
  } else if (type === 'terminal') {
    const body = new THREE.BoxGeometry(1.0, 0.6, 0.05);
    const screen = new THREE.PlaneGeometry(0.8, 0.4);
    const mb = new THREE.Mesh(body, mat);
    const ms = new THREE.Mesh(screen, new THREE.MeshStandardMaterial({ color: 0x0b1a2d, emissive: 0x112a45, roughness: 1 }));
    ms.position.set(0,0,0.03);
    group.add(mb, ms);
  } else if (type === 'laptop') {
    const base = new THREE.BoxGeometry(1.0, 0.05, 0.6);
    const lid = new THREE.BoxGeometry(1.0, 0.6, 0.05);
    const mb = new THREE.Mesh(base, mat);
    const ml = new THREE.Mesh(lid, mat);
    ml.position.set(0, 0.33, -0.28);
    ml.rotation.x = Math.PI * -0.8;
    group.add(mb, ml);
  } else if (type === 'chart') {
    const g1 = new THREE.BoxGeometry(0.2, 0.6, 0.2);
    const g2 = new THREE.BoxGeometry(0.2, 0.9, 0.2);
    const g3 = new THREE.BoxGeometry(0.2, 0.4, 0.2);
    const m1 = new THREE.Mesh(g1, mat); m1.position.x = -0.3; m1.position.y = 0.3;
    const m2 = new THREE.Mesh(g2, mat); m2.position.y = 0.45;
    const m3 = new THREE.Mesh(g3, mat); m3.position.x = 0.3; m3.position.y = 0.2;
    group.add(m1, m2, m3);
  } else if (type === 'network') {
    const nodes = [];
    const sphere = new THREE.SphereGeometry(0.12, 20, 16);
    for (let i=0; i<5; i++) {
      const m = new THREE.Mesh(sphere, mat);
      const a = (i/5) * Math.PI*2;
      m.position.set(Math.cos(a)*0.6, Math.sin(a*1.3)*0.2+0.2, Math.sin(a)*0.6);
      nodes.push(m); group.add(m);
    }
    // connect some
    const lineMat = new THREE.LineBasicMaterial({ color: dark });
    const lineGeo = new THREE.BufferGeometry();
    const pts = [];
    for (let i=0; i<nodes.length; i++) {
      for (let j=i+1; j<nodes.length; j++) {
        if (Math.random() > 0.5) {
          pts.push(nodes[i].position.clone(), nodes[j].position.clone());
        }
      }
    }
    if (pts.length) {
      lineGeo.setFromPoints(pts);
      const lines = new THREE.LineSegments(lineGeo, lineMat);
      group.add(lines);
    }
  } else if (type === 'database') {
    const top = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32);
    const mid = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32);
    const bot = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32);
    const mt = new THREE.Mesh(top, mat); mt.position.y = 0.45;
    const mm = new THREE.Mesh(mid, mat);
    const mb = new THREE.Mesh(bot, mat); mb.position.y = -0.45;
    group.add(mt, mm, mb);
  } else if (type === 'shield') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.8);
    shape.quadraticCurveTo(0.6, 0.5, 0.5, 0);
    shape.quadraticCurveTo(0, -0.8, 0, -0.9);
    shape.quadraticCurveTo(0, -0.8, -0.5, 0);
    shape.quadraticCurveTo(-0.6, 0.5, 0, 0.8);
    const extrude = new THREE.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.04 });
    const ms = new THREE.Mesh(extrude, mat);
    ms.rotation.y = Math.PI/2;
    group.add(ms);
  } else if (type === 'atom') {
    const nuc = new THREE.SphereGeometry(0.2, 24, 18);
    const core = new THREE.Mesh(nuc, mat);
    group.add(core);
    const torusMat = new THREE.MeshStandardMaterial({ color: dark, metalness: 0.1, roughness: 0.6 });
    for (let i=0; i<3; i++) {
      const t = new THREE.TorusGeometry(0.6, 0.03, 8, 64);
      const mt = new THREE.Mesh(t, torusMat);
      mt.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
      group.add(mt);
    }
  }

  return group;
}

// Create grid
const startX = - ((cols-1) * (tileSize + tileGap)) / 2;
const startZ = - ((rows-1) * (tileSize + tileGap)) / 2;

divisions.forEach((d, i) => {
  const r = Math.floor(i / cols);
  const c = i % cols;

  const tile = makeTile(d.color);
  tile.position.set(startX + c * (tileSize + tileGap), 0, startZ + r * (tileSize + tileGap));
  tile.userData.divisionId = d.id;
  group.add(tile);
  pickables.push(tile);

  // subtle gloss plane
  const gloss = new THREE.Mesh(
    new THREE.PlaneGeometry(tileSize * 0.9, tileSize * 0.9),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, metalness: 0.0, roughness: 1 })
  );
  gloss.rotation.x = -Math.PI/2;
  gloss.position.set(tile.position.x, tile.position.y + 0.11, tile.position.z);
  group.add(gloss);

  // icon + glow sprite
  const icon = makeIcon(d.icon, d.color);
  icon.position.copy(tile.position);
  icon.position.y += 1.0;
  icon.userData.divisionId = d.id;
  group.add(icon);
  pickables.push(icon);

  const glow = makeGlowSprite(d.glow.replace('#','%23')); // for canvas color stops, we used hex strings above
  glow.position.copy(icon.position);
  glow.position.y -= 0.2;
  group.add(glow);
  icon.userData.glow = glow;

  // idle animation offset
  icon.userData.wobbleOffset = Math.random() * Math.PI * 2;

  // save anchor
  iconAnchors[d.id] = icon.position.clone();
});

// Floor (subtle)
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 60),
  new THREE.MeshStandardMaterial({ color: 0xdfefff, roughness: 1, metalness: 0 })
);
floor.rotation.x = -Math.PI/2;
floor.position.y = -0.11;
scene.add(floor);

// ---- Captions (HTML) ----
const captionContainer = document.getElementById('caption-container');
const captions = new Map();

function createCaption(div) {
  const el = document.createElement('div');
  el.className = 'caption';
  el.id = `cap-${div.id}`;
  el.innerHTML = `
    <div class="hdr">
      <span class="dot" style="background:${div.color}"></span>
      <span>${div.name}</span>
      <button class="close" aria-label="Close">✕ Close</button>
    </div>
    <p>${div.description}</p>
  `;
  captionContainer.appendChild(el);
  el.querySelector('button.close').addEventListener('click', () => hideCaption(div.id));
  captions.set(div.id, el);
}

divisions.forEach(createCaption);

function projectToScreen(pos3D) {
  const v = pos3D.clone().project(camera);
  const x = (v.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
  return { x, y };
}

function showCaption(id) {
  const el = captions.get(id);
  if (!el) return;
  const anchor = iconAnchors[id];
  const { x, y } = projectToScreen(anchor.clone().add(new THREE.Vector3(0.2, 0.3, 0)));
  el.style.left = Math.round(x + 12) + 'px';
  el.style.top = Math.round(y + 12) + 'px';
  el.classList.add('visible');
}

function hideCaption(id) {
  const el = captions.get(id);
  if (!el) return;
  el.classList.remove('visible');
}

function repositionCaptions() {
  captions.forEach((el, id) => {
    if (!el.classList.contains('visible')) return;
    const anchor = iconAnchors[id];
    const { x, y } = projectToScreen(anchor.clone().add(new THREE.Vector3(0.2, 0.3, 0)));
    el.style.left = Math.round(x + 12) + 'px';
    el.style.top = Math.round(y + 12) + 'px';
  });
}

// Desktop hint
const hint = document.createElement('div');
hint.className = 'hint';
hint.textContent = 'Hover tiles for glow, click icons for details. Drag to orbit.';
document.body.appendChild(hint);

// ---- Interaction ----
function onPointerMove(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function onClick(e) {
  if (!hovered) return;
  const id = hovered.userData.divisionId;
  if (id) {
    showCaption(id);
  }
}

window.addEventListener('pointermove', onPointerMove);
window.addEventListener('click', onClick);

// ---- Animation loop ----
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  // Hover detection
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, true);
  let top = null;
  for (const h of hits) {
    const obj = h.object;
    if (obj.userData.divisionId) { top = obj; break; }
    if (obj.parent && obj.parent.userData && obj.parent.userData.divisionId) {
      top = obj.parent;
      break;
    }
  }

  if (hovered && hovered !== top) {
    // reset previous
    if (hovered.userData.glow) hovered.userData.glow.visible = false;
    hovered.rotation.x = 0;
    hovered.rotation.z = 0;
    document.body.style.cursor = 'default';
  }
  hovered = top || null;
  if (hovered) {
    if (hovered.userData.glow) hovered.userData.glow.visible = true;
    hovered.rotation.x = THREE.MathUtils.degToRad(6);
    hovered.rotation.z = THREE.MathUtils.degToRad(-3);
    document.body.style.cursor = 'pointer';
  }

  // idle wobble for icons
  const t = clock.getElapsedTime();
  group.children.forEach(child => {
    if (child.userData && child.userData.wobbleOffset !== undefined) {
      child.position.y += Math.sin(t * 1.6 + child.userData.wobbleOffset) * 0.003;
      child.rotation.y += 0.004;
    }
  });

  controls.update();
  renderer.render(scene, camera);
  repositionCaptions();
}

animate();

// ---- Resize ----
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  repositionCaptions();
});
