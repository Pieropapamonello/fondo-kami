import * as THREE from 'three';

const DEFAULT_MEMORIALS = [
  {
    name: 'Kami',
    owner: 'Il tuo umano',
    photo: 'assets/kami-1.jpg',
    story: 'Sorella di Nello, dolcezza infinita. Se n’è andata per un tumore, ma da lei nasce questo giardino per tutti i cani che meritano un posto dove essere ricordati.'
  }
];

function loadMemorials() {
  try {
    const raw = localStorage.getItem('kami_3d_memorials');
    return raw ? JSON.parse(raw) : DEFAULT_MEMORIALS;
  } catch {
    return DEFAULT_MEMORIALS;
  }
}

function saveMemorials(list) {
  localStorage.setItem('kami_3d_memorials', JSON.stringify(list));
}

function resizeImage(file, maxWidth = 600) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Scene setup
const canvas = document.getElementById('world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1526);
scene.fog = new THREE.FogExp2(0x0d1526, 0.022);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 1.7, 8);

// Lights
const ambient = new THREE.AmbientLight(0x8fa8d6, 0.65);
scene.add(ambient);

const moonLight = new THREE.DirectionalLight(0xdbeafe, 1.0);
moonLight.position.set(15, 30, 10);
moonLight.castShadow = true;
scene.add(moonLight);

// Ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(160, 160),
  new THREE.MeshStandardMaterial({ color: 0x1a2e22, roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Stone path
const path = new THREE.Mesh(
  new THREE.PlaneGeometry(3.6, 120),
  new THREE.MeshStandardMaterial({ color: 0x3b3a36, roughness: 0.9 })
);
path.rotation.x = -Math.PI / 2;
path.position.y = 0.01;
scene.add(path);

// Central Plaza & Tree of Memory (at z = -14)
const plaza = new THREE.Mesh(
  new THREE.CircleGeometry(7.5, 32),
  new THREE.MeshStandardMaterial({ color: 0x45433e, roughness: 0.9 })
);
plaza.rotation.x = -Math.PI / 2;
plaza.position.set(0, 0.02, -14);
scene.add(plaza);

// Tree of Memory
const memTree = new THREE.Group();
const memTrunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.45, 0.7, 4.2, 10),
  new THREE.MeshStandardMaterial({ color: 0x3d2b1f })
);
memTrunk.position.y = 2.1;
memTree.add(memTrunk);

const memCanopy = new THREE.Mesh(
  new THREE.DodecahedronGeometry(3.2, 1),
  new THREE.MeshStandardMaterial({ color: 0x1e4d38, roughness: 0.85 })
);
memCanopy.position.y = 5.4;
memTree.add(memCanopy);

const treeGlow = new THREE.PointLight(0xffcf70, 2.2, 18);
treeGlow.position.set(0, 4.5, 0);
memTree.add(treeGlow);
memTree.position.set(0, 0, -14);
scene.add(memTree);

// Wooden benches around the plaza
function addBench(x, z, rotY) {
  const bench = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.6), woodMat);
  seat.position.y = 0.45;
  bench.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 0.1), woodMat);
  back.position.set(0, 0.75, -0.25);
  bench.add(back);
  bench.position.set(x, 0, z);
  bench.rotation.y = rotY;
  scene.add(bench);
}
addBench(-4.8, -14, Math.PI / 2);
addBench(4.8, -14, -Math.PI / 2);

// Small Pond
const pond = new THREE.Mesh(
  new THREE.CircleGeometry(5.5, 28),
  new THREE.MeshStandardMaterial({ color: 0x1a3a52, roughness: 0.2, metalness: 0.35 })
);
pond.rotation.x = -Math.PI / 2;
pond.position.set(12, 0.015, -14);
scene.add(pond);

// Starry Sky & Moon
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(600 * 3);
for (let i = 0; i < 600; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 180;
  starPos[i * 3 + 1] = 18 + Math.random() * 60;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 180;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25 })));

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.6, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
);
moon.position.set(-25, 38, -45);
scene.add(moon);

// Trees
function addTree(x, z) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.32, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x3d2b1f })
  );
  trunk.position.y = 1.1;
  group.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x163828, roughness: 0.9 })
  );
  leaves.position.y = 3.4;
  group.add(leaves);

  group.position.set(x, 0, z);
  scene.add(group);
}

for (let i = -40; i <= 20; i += 8) {
  addTree(-9 - Math.random() * 6, i);
  addTree(9 + Math.random() * 6, i - 3);
}

// Fireflies
const fireflyCount = 120;
const fireflyGeo = new THREE.BufferGeometry();
const fireflyPos = new Float32Array(fireflyCount * 3);
for (let i = 0; i < fireflyCount; i++) {
  fireflyPos[i * 3] = (Math.random() - 0.5) * 50;
  fireflyPos[i * 3 + 1] = 0.6 + Math.random() * 3.5;
  fireflyPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
}
fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
const fireflies = new THREE.Points(
  fireflyGeo,
  new THREE.PointsMaterial({ color: 0xffcf70, size: 0.14, transparent: true, opacity: 0.85 })
);
scene.add(fireflies);

// Memorials
let memorials = loadMemorials();
const monumentMeshes = [];

function createNameLabel(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(13, 19, 33, 0.78)';
  ctx.fillRect(0, 16, 512, 96);
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillStyle = '#fbf8f3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(2.2, 0.55, 1);
  sprite.position.y = 2.05;
  return sprite;
}

function buildMonuments() {
  monumentMeshes.forEach((m) => scene.remove(m.group));
  monumentMeshes.length = 0;

  memorials.forEach((mem, index) => {
    const group = new THREE.Group();
    const side = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    const x = side * 3.6;
    const z = 2 - row * 5.5;

    // Base
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.35, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 })
    );
    base.position.y = 0.175;
    group.add(base);

    // Stone
    const stone = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.25, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 })
    );
    stone.position.y = 0.95;
    group.add(stone);

    // Candle
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff7ed })
    );
    candle.position.set(0, 0.46, 0.32);
    group.add(candle);

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffb74d })
    );
    flame.position.set(0, 0.62, 0.32);
    group.add(flame);

    const candleLight = new THREE.PointLight(0xffa726, 1.4, 6);
    candleLight.position.set(0, 0.8, 0.4);
    group.add(candleLight);

    group.add(createNameLabel(mem.name));
    group.position.set(x, 0, z);
    group.lookAt(0, 0, z);

    scene.add(group);
    monumentMeshes.push({ group, memorial: mem });
  });

  document.getElementById('memorial-count').textContent = `${memorials.length} ricordi nel giardino`;
}

buildMonuments();

// 3D Kami Companion Dog
function createKamiCompanion() {
  const dog = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.75 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7e7ce, roughness: 0.75 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f1a17, roughness: 0.5 });

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.78), furMat);
  body.position.y = 0.44;
  dog.add(body);

  // Chest
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.22), creamMat);
  chest.position.set(0, 0.42, 0.34);
  dog.add(chest);

  // Heart tag
  const tag = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  tag.position.set(0, 0.34, 0.48);
  dog.add(tag);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.38), furMat);
  head.position.set(0, 0.76, 0.42);
  dog.add(head);

  // Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.22), creamMat);
  snout.position.set(0, 0.7, 0.66);
  dog.add(snout);

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), darkMat);
  nose.position.set(0, 0.75, 0.77);
  dog.add(nose);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  eyeL.position.set(-0.1, 0.82, 0.61);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  eyeR.position.set(0.1, 0.82, 0.61);
  dog.add(eyeL, eyeR);

  // Floppy Ears
  const earGeo = new THREE.BoxGeometry(0.1, 0.24, 0.16);
  const earL = new THREE.Mesh(earGeo, furMat);
  earL.position.set(-0.22, 0.74, 0.4);
  earL.rotation.z = 0.25;
  const earR = new THREE.Mesh(earGeo, furMat);
  earR.position.set(0.22, 0.74, 0.4);
  earR.rotation.z = -0.25;
  dog.add(earL, earR);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.12, 0.28, 0.12);
  const legs = [
    [-0.14, 0.14, 0.26],
    [0.14, 0.14, 0.26],
    [-0.14, 0.14, -0.26],
    [0.14, 0.14, -0.26]
  ];
  legs.forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, creamMat);
    leg.position.set(lx, ly, lz);
    dog.add(leg);
  });

  // Wagging Tail
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.36), furMat);
  tail.position.set(0, 0.56, -0.5);
  tail.rotation.x = 0.5;
  dog.add(tail);

  // Soft warm aura
  const aura = new THREE.PointLight(0xffd28a, 1.1, 5);
  aura.position.set(0, 1.0, 0);
  dog.add(aura);

  dog.position.set(1.2, 0, 5.5);
  scene.add(dog);
  return { dog, tail };
}

const kamiCompanion = createKamiCompanion();

// Controls
let yaw = 0;
let pitch = 0;
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
const keys = {};

canvas.addEventListener('mousedown', (e) => {
  if (document.querySelector('.modal:not(.hidden)')) return;
  isDragging = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

window.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === canvas) {
    yaw -= e.movementX * 0.0025;
    pitch = Math.max(-1.1, Math.min(1.1, pitch - e.movementY * 0.0025));
  } else if (isDragging) {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    yaw -= dx * 0.004;
    pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * 0.004));
  }
});

// Touch look 360
let lastTouchX = 0;
let lastTouchY = 0;
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    lastTouchX = e.touches[0].clientX;
    lastTouchY = e.touches[0].clientY;
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (e.touches.length === 1) {
    const dx = e.touches[0].clientX - lastTouchX;
    const dy = e.touches[0].clientY - lastTouchY;
    lastTouchX = e.touches[0].clientX;
    lastTouchY = e.touches[0].clientY;
    yaw -= dx * 0.005;
    pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * 0.005));
  }
}, { passive: true });

canvas.addEventListener('click', () => {
  if (document.querySelector('.modal:not(.hidden)')) return;
  if (nearbyMemorial) {
    openReadModal(nearbyMemorial);
  }
});

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE' && nearbyMemorial && !document.querySelector('.modal:not(.hidden)')) {
    document.exitPointerLock?.();
    openReadModal(nearbyMemorial);
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Mobile buttons
document.querySelectorAll('.mobile-controls button').forEach((btn) => {
  const dir = btn.dataset.dir;
  const map = { forward: 'KeyW', backward: 'KeyS', left: 'KeyA', right: 'KeyD' };
  btn.addEventListener('touchstart', (e) => { e.preventDefault(); keys[map[dir]] = true; });
  btn.addEventListener('touchend', () => { keys[map[dir]] = false; });
});

// Modals
function openModal(id) {
  document.exitPointerLock?.();
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

document.querySelectorAll('.modal-close').forEach((btn) => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});

document.getElementById('open-add-modal').addEventListener('click', () => openModal('add-modal'));
document.getElementById('open-fund-modal').addEventListener('click', () => openModal('fund-modal'));

function openReadModal(mem) {
  document.getElementById('read-name').textContent = mem.name;
  document.getElementById('read-story').textContent = mem.story;
  document.getElementById('read-owner').textContent = mem.owner;
  const img = document.getElementById('read-photo');
  if (mem.photo) {
    img.src = mem.photo;
    img.classList.remove('hidden');
  } else {
    img.classList.add('hidden');
  }
  openModal('read-modal');
}

document.getElementById('memorial-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('dog-name').value.trim();
  const owner = document.getElementById('owner-name').value.trim();
  const story = document.getElementById('dog-story').value.trim();
  const photoInput = document.getElementById('dog-photo');

  if (!name || !owner || !story) return;

  let photo = '';
  if (photoInput.files && photoInput.files[0]) {
    photo = await resizeImage(photoInput.files[0]);
  }

  memorials.push({ name, owner, photo, story });
  saveMemorials(memorials);
  buildMonuments();

// 3D Kami Companion Dog
function createKamiCompanion() {
  const dog = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.75 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7e7ce, roughness: 0.75 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f1a17, roughness: 0.5 });

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.78), furMat);
  body.position.y = 0.44;
  dog.add(body);

  // Chest
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.22), creamMat);
  chest.position.set(0, 0.42, 0.34);
  dog.add(chest);

  // Heart tag
  const tag = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  tag.position.set(0, 0.34, 0.48);
  dog.add(tag);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.38), furMat);
  head.position.set(0, 0.76, 0.42);
  dog.add(head);

  // Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.22), creamMat);
  snout.position.set(0, 0.7, 0.66);
  dog.add(snout);

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), darkMat);
  nose.position.set(0, 0.75, 0.77);
  dog.add(nose);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  eyeL.position.set(-0.1, 0.82, 0.61);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  eyeR.position.set(0.1, 0.82, 0.61);
  dog.add(eyeL, eyeR);

  // Floppy Ears
  const earGeo = new THREE.BoxGeometry(0.1, 0.24, 0.16);
  const earL = new THREE.Mesh(earGeo, furMat);
  earL.position.set(-0.22, 0.74, 0.4);
  earL.rotation.z = 0.25;
  const earR = new THREE.Mesh(earGeo, furMat);
  earR.position.set(0.22, 0.74, 0.4);
  earR.rotation.z = -0.25;
  dog.add(earL, earR);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.12, 0.28, 0.12);
  const legs = [
    [-0.14, 0.14, 0.26],
    [0.14, 0.14, 0.26],
    [-0.14, 0.14, -0.26],
    [0.14, 0.14, -0.26]
  ];
  legs.forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, creamMat);
    leg.position.set(lx, ly, lz);
    dog.add(leg);
  });

  // Wagging Tail
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.36), furMat);
  tail.position.set(0, 0.56, -0.5);
  tail.rotation.x = 0.5;
  dog.add(tail);

  // Soft warm aura
  const aura = new THREE.PointLight(0xffd28a, 1.1, 5);
  aura.position.set(0, 1.0, 0);
  dog.add(aura);

  dog.position.set(1.2, 0, 5.5);
  scene.add(dog);
  return { dog, tail };
}

const kamiCompanion = createKamiCompanion();
  e.target.reset();
  closeModal('add-modal');
});

// Animation loop
let nearbyMemorial = null;
const promptEl = document.getElementById('interact-prompt');
const promptNameEl = document.getElementById('prompt-dog-name');

function animate(time) {
  requestAnimationFrame(animate);

  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  const speed = 0.08;
  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

  if (keys['KeyW'] || keys['ArrowUp']) camera.position.addScaledVector(forward, speed);
  if (keys['KeyS'] || keys['ArrowDown']) camera.position.addScaledVector(forward, -speed);
  if (keys['KeyA'] || keys['ArrowLeft']) camera.position.addScaledVector(right, -speed);
  if (keys['KeyD'] || keys['ArrowRight']) camera.position.addScaledVector(right, speed);

  // Subtle firefly float
  fireflies.position.y = Math.sin(time * 0.001) * 0.15;

  // Kami companion follows & guides
  const targetPos = new THREE.Vector3(
    camera.position.x + forward.x * 2.6 + right.x * 1.1,
    0,
    camera.position.z + forward.z * 2.6 + right.z * 1.1
  );
  const distToTarget = kamiCompanion.dog.position.distanceTo(targetPos);
  if (distToTarget > 0.15) {
    kamiCompanion.dog.position.lerp(targetPos, 0.035);
    kamiCompanion.dog.lookAt(targetPos.x, 0, targetPos.z);
    kamiCompanion.dog.position.y = Math.abs(Math.sin(time * 0.01)) * 0.08;
  } else {
    kamiCompanion.dog.position.y = 0;
  }
  kamiCompanion.tail.rotation.y = Math.sin(time * 0.012) * 0.45;

  // Check proximity to monuments
  nearbyMemorial = null;
  let minDist = 4.2;
  for (const m of monumentMeshes) {
    const d = camera.position.distanceTo(m.group.position);
    if (d < minDist) {
      minDist = d;
      nearbyMemorial = m.memorial;
    }
  }

  if (nearbyMemorial) {
    promptNameEl.textContent = nearbyMemorial.name;
    promptEl.classList.remove('hidden');
  } else {
    promptEl.classList.add('hidden');
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate(0);
