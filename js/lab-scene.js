import * as THREE from "../assets/vendor/three.module.min.js";

const ORBIT_SECONDS = 42;
const LATTE = 0xfff8e7;
const NEAR = 0x161718;
const HAIRLINE = 0x222426;
const GREY = 0x7e8285;

const canvas = document.getElementById("lab-canvas");

function enableFallback() {
  document.documentElement.classList.add("lab-fallback");
  if (canvas) canvas.style.display = "none";
  const shade = document.querySelector(".lab-shade");
  if (shade) shade.style.display = "none";
}

function hasWebGL() {
  try {
    const probe = document.createElement("canvas");
    return !!(probe.getContext("webgl2") || probe.getContext("webgl") || probe.getContext("experimental-webgl"));
  } catch (err) {
    return false;
  }
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isCompactScreen() {
  return window.innerWidth < 720 || window.innerHeight < 520 || Math.min(window.innerWidth, window.innerHeight) < 430;
}

function isLowPower() {
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  return cores <= 4 || memory <= 4 || isCompactScreen();
}

function qualityProfile() {
  const compact = isCompactScreen();
  const low = isLowPower();
  const dprCap = compact || low ? 1.25 : 1.5;
  return {
    compact,
    low,
    dpr: Math.min(window.devicePixelRatio || 1, dprCap),
    particles: compact ? 140 : low ? 220 : 480,
    stacks: compact ? 10 : 12,
    debris: compact ? 18 : 36,
    cables: compact ? 7 : 12,
    shadows: !compact && !low,
    texSize: compact ? 512 : 1024,
  };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
}

function canvasTexture(canvasEl, repeatX, repeatY) {
  const tex = new THREE.CanvasTexture(canvasEl);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX || 1, repeatY || 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function paintNoise(ctx, size, rand, alpha) {
  const img = ctx.getImageData(0, 0, size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * 28;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.globalAlpha = alpha || 1;
}

function makeConcreteTexture(size, rand) {
  const c = makeCanvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#141618";
  ctx.fillRect(0, 0, size, size);
  paintNoise(ctx, size, rand, 1);

  for (let i = 0; i < 18; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 20 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(28, 30, 31, 0.55)");
    g.addColorStop(1, "rgba(18, 19, 20, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(4, 4, 5, 0.95)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 22; i += 1) {
    let x = rand() * size;
    let y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 8 + Math.floor(rand() * 16);
    for (let s = 0; s < steps; s += 1) {
      x += (rand() - 0.5) * 46;
      y += (rand() - 0.5) * 46;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(126, 130, 133, 0.16)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i += 1) {
    ctx.beginPath();
    ctx.moveTo(rand() * size, rand() * size);
    ctx.lineTo(rand() * size, rand() * size);
    ctx.stroke();
  }

  return canvasTexture(c, 3.2, 3.2);
}

function makeSteelTexture(size, rand) {
  const c = makeCanvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4a4e52";
  ctx.fillRect(0, 0, size, size);
  paintNoise(ctx, size, rand, 1);

  ctx.strokeStyle = "rgba(255, 248, 231, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i += 1) {
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (rand() - 0.5) * 8);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
  for (let i = 0; i < 16; i += 1) {
    ctx.beginPath();
    ctx.moveTo(rand() * size, rand() * size);
    ctx.lineTo(rand() * size, rand() * size);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(18, 22, 16, 0.28)";
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.ellipse(rand() * size, rand() * size, 18 + rand() * 40, 8 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvasTexture(c, 1, 1);
}

function makeWallTexture(size, rand) {
  const c = makeCanvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0c0d0e";
  ctx.fillRect(0, 0, size, size);
  paintNoise(ctx, size, rand, 1);
  ctx.strokeStyle = "rgba(34, 36, 38, 0.9)";
  ctx.lineWidth = 3;
  const step = size / 6;
  for (let i = 0; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255, 248, 231, 0.035)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * step + 2, 0);
    ctx.lineTo(i * step + 2, size);
    ctx.stroke();
  }
  return canvasTexture(c, 2.4, 1.6);
}

function makeCabinetTexture(size, rand) {
  const c = makeCanvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#222426";
  ctx.fillRect(0, 0, size, size);
  paintNoise(ctx, size, rand, 1);
  ctx.strokeStyle = "rgba(255, 248, 231, 0.06)";
  ctx.strokeRect(8, 8, size - 16, size - 16);
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fillRect(0, size * 0.72, size, size * 0.28);
  return canvasTexture(c, 1, 1);
}

function makeConeTexture(size) {
  const c = makeCanvas(size);
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, "#1c1d1e");
  g.addColorStop(0.18, "#0a0b0c");
  g.addColorStop(0.42, "#2a2c2e");
  g.addColorStop(0.62, "#111213");
  g.addColorStop(0.82, "#3a3c3e");
  g.addColorStop(1, "#161718");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(255, 248, 231, 0.08)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
  ctx.stroke();
  return canvasTexture(c, 1, 1);
}

function makeMaterials(rand, texSize) {
  const concrete = makeConcreteTexture(texSize, rand);
  const steel = makeSteelTexture(Math.min(texSize, 512), rand);
  const wall = makeWallTexture(Math.min(texSize, 512), rand);
  const cabinet = makeCabinetTexture(256, rand);
  const cone = makeConeTexture(256);

  return {
    concrete: new THREE.MeshStandardMaterial({
      map: concrete,
      color: 0x1a1c1d,
      roughness: 0.94,
      metalness: 0.03,
    }),
    wall: new THREE.MeshStandardMaterial({
      map: wall,
      color: 0x141618,
      roughness: 0.9,
      metalness: 0.06,
    }),
    steel: new THREE.MeshStandardMaterial({
      map: steel,
      color: 0x6a6e72,
      roughness: 0.38,
      metalness: 0.78,
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: 0x3a3d40,
      roughness: 0.46,
      metalness: 0.7,
    }),
    cabinet: new THREE.MeshStandardMaterial({
      map: cabinet,
      color: 0x3a3d40,
      roughness: 0.7,
      metalness: 0.22,
    }),
    baffle: new THREE.MeshStandardMaterial({
      color: 0x222426,
      roughness: 0.64,
      metalness: 0.16,
    }),
    cone: new THREE.MeshStandardMaterial({
      map: cone,
      color: 0x6a6e70,
      roughness: 0.46,
      metalness: 0.3,
    }),
    coneRing: new THREE.MeshStandardMaterial({
      color: 0xb7b1a4,
      roughness: 0.32,
      metalness: 0.58,
    }),
    cable: new THREE.MeshStandardMaterial({
      color: 0x3a3c3e,
      roughness: 0.62,
      metalness: 0.28,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x8b9188,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    glassDark: new THREE.MeshStandardMaterial({
      color: 0x5c6458,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
    liquid: new THREE.MeshStandardMaterial({
      color: 0x2a3326,
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.55,
    }),
    spill: new THREE.MeshStandardMaterial({
      color: 0x1a2218,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.45,
    }),
    debris: new THREE.MeshStandardMaterial({
      color: 0x1e2021,
      roughness: 0.92,
      metalness: 0.05,
    }),
    panel: new THREE.MeshStandardMaterial({
      color: 0x242628,
      roughness: 0.84,
      metalness: 0.1,
    }),
    crack: new THREE.MeshBasicMaterial({
      color: 0x0a0b0c,
    }),
  };
}

function addRoom(scene, mats) {
  const room = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 16.6), mats.concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  room.add(floor);

  const wallH = 5.35;
  const wallMat = mats.wall;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(18.4, wallH), wallMat);
  back.position.set(0, wallH / 2, -8.3);
  room.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(18.4, wallH), wallMat);
  front.position.set(0, wallH / 2, 8.3);
  front.rotation.y = Math.PI;
  room.add(front);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(16.6, wallH), wallMat);
  left.position.set(-9.2, wallH / 2, 0);
  left.rotation.y = Math.PI / 2;
  room.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(16.6, wallH), wallMat);
  right.position.set(9.2, wallH / 2, 0);
  right.rotation.y = -Math.PI / 2;
  room.add(right);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 16.6), mats.panel);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = wallH;
  room.add(ceil);

  scene.add(room);
  return { wallH };
}

function addCeilingDamage(scene, mats, rand, wallH, cableCount) {
  const group = new THREE.Group();
  const panelGeo = new THREE.BoxGeometry(1.35, 0.05, 1.15);

  for (let ix = -5; ix <= 5; ix += 1) {
    for (let iz = -4; iz <= 4; iz += 1) {
      const missing = rand() < 0.22;
      const hanging = !missing && rand() < 0.24;
      if (missing) continue;
      const panel = new THREE.Mesh(panelGeo, mats.panel);
      panel.position.set(ix * 1.45, wallH - 0.08, iz * 1.28);
      if (hanging) {
        panel.position.y -= 0.28 + rand() * 0.7;
        panel.rotation.x = (rand() - 0.5) * 0.7;
        panel.rotation.z = (rand() - 0.5) * 0.55;
      }
      group.add(panel);
    }
  }

  for (let i = 0; i < cableCount; i += 1) {
    const x = (rand() - 0.5) * 12;
    const z = (rand() - 0.5) * 10;
    const drop = 0.8 + rand() * 2.1;
    const sway = 0.25 + rand() * 0.55;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, wallH - 0.02, z),
      new THREE.Vector3(x + (rand() - 0.5) * 0.3, wallH - drop * 0.35, z + (rand() - 0.5) * 0.3),
      new THREE.Vector3(x + (rand() - 0.5) * sway, wallH - drop * 0.7, z + (rand() - 0.5) * sway),
      new THREE.Vector3(x + (rand() - 0.5) * sway, wallH - drop, z + (rand() - 0.5) * sway),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.028 + rand() * 0.016, 5, false), mats.cable);
    group.add(tube);
  }

  scene.add(group);
}

function makeCone(radius, mats) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.08, 6, 18), mats.coneRing);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  const dish = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.92, 18), mats.cone);
  dish.position.z = 0.01;
  group.add(dish);
  const dust = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.18, 12), mats.baffle);
  dust.position.z = 0.03;
  group.add(dust);
  return group;
}

function makeCabinet(width, height, depth, cones, mats) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mats.cabinet);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const baffle = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, height * 0.9, 0.04), mats.baffle);
  baffle.position.z = depth / 2 + 0.01;
  group.add(baffle);

  cones.forEach(function (cone) {
    const mesh = makeCone(cone.r, mats);
    mesh.position.set(cone.x || 0, cone.y || 0, depth / 2 + 0.035);
    group.add(mesh);
  });

  const port = new THREE.Mesh(new THREE.BoxGeometry(width * 0.28, height * 0.08, 0.05), mats.baffle);
  port.position.set(0, -height * 0.38, depth / 2 + 0.03);
  group.add(port);

  return group;
}

function addSpeakers(scene, mats, stackCount) {
  const emitters = [];
  const group = new THREE.Group();
  const radiusX = 7.55;
  const radiusZ = 6.75;

  for (let i = 0; i < stackCount; i += 1) {
    const angle = (i / stackCount) * Math.PI * 2 + 0.12;
    const x = Math.sin(angle) * radiusX;
    const z = Math.cos(angle) * radiusZ;
    const stack = new THREE.Group();

    const bass = makeCabinet(1.42, 1.28, 0.86, [{ r: 0.46, y: 0.06 }], mats);
    bass.position.y = 0.64;
    stack.add(bass);

    const mid = makeCabinet(1.28, 1.02, 0.74, [
      { r: 0.24, y: 0.18 },
      { r: 0.14, y: -0.24 },
    ], mats);
    mid.position.y = 1.84;
    stack.add(mid);

    const top = makeCabinet(1.14, 0.82, 0.64, [
      { r: 0.18, y: 0.1 },
      { r: 0.1, y: -0.22 },
    ], mats);
    top.position.y = 2.8;
    stack.add(top);

    const crown = makeCabinet(1.02, 0.62, 0.54, [{ r: 0.14, y: 0.02 }], mats);
    crown.position.y = 3.56;
    stack.add(crown);

    stack.position.set(x, 0, z);
    stack.lookAt(0, 1.2, 0);
    group.add(stack);

    const outward = new THREE.Vector3(x, 0, z).normalize();
    const inward = outward.clone().multiplyScalar(-1);
    emitters.push({
      position: new THREE.Vector3(x, 0.72, z).add(inward.clone().multiplyScalar(0.42)),
      direction: inward.clone(),
    });
    emitters.push({
      position: new THREE.Vector3(x, 1.7, z).add(inward.clone().multiplyScalar(0.38)),
      direction: inward.clone(),
    });
    emitters.push({
      position: new THREE.Vector3(x, 0.28, z).add(inward.clone().multiplyScalar(0.46)),
      direction: inward.clone(),
    });
  }

  scene.add(group);
  return emitters;
}

function addTable(scene, mats) {
  const table = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, 1.28), mats.steel);
  top.position.y = 0.92;
  top.castShadow = true;
  top.receiveShadow = true;
  table.add(top);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.08, 1.16), mats.steelDark);
  apron.position.y = 0.84;
  table.add(apron);

  const legGeo = new THREE.BoxGeometry(0.08, 0.88, 0.08);
  const legs = [
    [-1.22, 0.44, -0.52],
    [1.22, 0.44, -0.52],
    [-1.22, 0.44, 0.52],
    [1.22, 0.44, 0.52],
  ];
  legs.forEach(function (p) {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(p[0], p[1], p[2]);
    leg.castShadow = true;
    table.add(leg);
  });

  const brace = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 0.04), mats.steelDark);
  brace.position.set(0, 0.18, 0);
  table.add(brace);
  const brace2 = brace.clone();
  brace2.rotation.y = Math.PI / 2;
  brace2.scale.set(0.48, 1, 1);
  table.add(brace2);

  const dent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.22), mats.steelDark);
  dent.position.set(-0.55, 0.965, 0.18);
  dent.rotation.y = 0.3;
  table.add(dent);

  scene.add(table);
  return table;
}

function makeCanister(mats, opts) {
  const group = new THREE.Group();
  const radius = opts.radius;
  const height = opts.height;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.96, height, 14, 1, true), opts.cracked ? mats.glassDark : mats.glass);
  group.add(glass);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.98, radius * 0.98, 0.03, 14), mats.steelDark);
  cap.position.y = height / 2;
  group.add(cap);
  const base = cap.clone();
  base.position.y = -height / 2;
  group.add(base);

  if (!opts.empty) {
    const fill = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.86, radius * 0.82, height * (opts.fill || 0.45), 12),
      mats.liquid
    );
    fill.position.y = -height / 2 + (height * (opts.fill || 0.45)) / 2 + 0.02;
    group.add(fill);
  }

  if (opts.cracked) {
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.012, height * 0.7, 0.012), mats.crack);
    crack.position.set(radius * 0.72, 0.04, radius * 0.55);
    crack.rotation.z = 0.35;
    group.add(crack);
    const crack2 = crack.clone();
    crack2.rotation.z = -0.5;
    crack2.position.set(radius * 0.4, -0.08, radius * 0.78);
    group.add(crack2);
  }

  return group;
}

function addCanisters(scene, mats) {
  const items = [
    { radius: 0.13, height: 0.42, fill: 0.5, cracked: true, pos: [-0.72, 1.17, 0.18], rot: [0, 0.4, 0] },
    { radius: 0.11, height: 0.36, fill: 0.2, cracked: false, pos: [-0.28, 1.14, -0.22], rot: [Math.PI / 2, 0.2, 0.4] },
    { radius: 0.15, height: 0.48, fill: 0.35, cracked: true, pos: [0.18, 1.12, 0.12], rot: [1.35, 0.6, 0.2] },
    { radius: 0.1, height: 0.32, fill: 0, cracked: true, empty: true, pos: [0.62, 1.13, -0.16], rot: [Math.PI / 2, -0.4, 0.8] },
    { radius: 0.12, height: 0.4, fill: 0.15, cracked: false, pos: [0.92, 0.12, 0.55], rot: [1.4, 0.3, 0.1] },
    { radius: 0.09, height: 0.28, fill: 0.4, cracked: true, pos: [-1.05, 0.1, -0.42], rot: [1.2, 0.8, 0] },
  ];

  items.forEach(function (item) {
    const mesh = makeCanister(mats, item);
    mesh.position.set(item.pos[0], item.pos[1], item.pos[2]);
    mesh.rotation.set(item.rot[0], item.rot[1], item.rot[2]);
    scene.add(mesh);
  });

  const spillA = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), mats.spill);
  spillA.rotation.x = -Math.PI / 2;
  spillA.position.set(0.22, 0.965, 0.2);
  spillA.scale.set(1.3, 0.8, 1);
  scene.add(spillA);

  const spillB = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), mats.spill);
  spillB.rotation.x = -Math.PI / 2;
  spillB.position.set(0.55, 0.012, 0.72);
  spillB.scale.set(1.4, 0.7, 1);
  scene.add(spillB);
}

function addDebris(scene, mats, rand, count) {
  const geo = new THREE.DodecahedronGeometry(0.07, 0);
  for (let i = 0; i < count; i += 1) {
    const mesh = new THREE.Mesh(geo, mats.debris);
    const angle = rand() * Math.PI * 2;
    const radius = 1.6 + rand() * 4.4;
    mesh.position.set(Math.sin(angle) * radius, 0.03 + rand() * 0.03, Math.cos(angle) * radius);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const s = 0.45 + rand() * 1.6;
    mesh.scale.set(s, s * (0.4 + rand() * 0.5), s);
    scene.add(mesh);
  }

  for (let i = 0; i < 8; i += 1) {
    const shard = new THREE.Mesh(new THREE.BoxGeometry(0.18 + rand() * 0.3, 0.02, 0.08 + rand() * 0.12), mats.debris);
    shard.position.set((rand() - 0.5) * 8, 0.015, (rand() - 0.5) * 7);
    shard.rotation.y = rand() * Math.PI;
    scene.add(shard);
  }
}

function addLights(scene, shadows) {
  scene.add(new THREE.AmbientLight(0x2a2c2e, 0.55));
  scene.add(new THREE.HemisphereLight(0x3a3c3e, 0x101112, 0.7));

  const key = new THREE.SpotLight(LATTE, 48, 16, Math.PI / 4.4, 0.48, 1.15);
  key.position.set(0.15, 4.85, 0.25);
  key.target.position.set(0, 0.9, 0);
  key.castShadow = shadows;
  if (shadows) {
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0008;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 12;
  }
  scene.add(key);
  scene.add(key.target);

  const rim = new THREE.DirectionalLight(LATTE, 0.42);
  rim.position.set(-4.5, 3.2, 3.8);
  scene.add(rim);

  const fill = new THREE.PointLight(0xb7b3a8, 6.5, 16, 1.4);
  fill.position.set(0, 2.6, 0);
  scene.add(fill);

  const wallWash = new THREE.PointLight(0x8d9092, 3.4, 18, 1.5);
  wallWash.position.set(0, 2.4, 0);
  scene.add(wallWash);

  const speakerWash = new THREE.PointLight(0xc8c2b4, 5.5, 14, 1.35);
  speakerWash.position.set(0, 2.8, 0);
  scene.add(speakerWash);

  const cool = new THREE.PointLight(0x3d4638, 1.1, 12, 1.6);
  cool.position.set(0, 1.1, 0);
  scene.add(cool);

  const ceiling = new THREE.PointLight(0x9a968c, 3.2, 12, 1.5);
  ceiling.position.set(0, 4.6, 0);
  scene.add(ceiling);
}

function createFogSystem(emitters, count) {
  const positions = new Float32Array(count * 3);
  const alphas = new Float32Array(count);
  const sizes = new Float32Array(count);
  const particles = [];

  function spawn(p, fresh) {
    const emitter = emitters[Math.floor(Math.random() * emitters.length)];
    p.x = emitter.position.x + (Math.random() - 0.5) * 0.18;
    p.y = emitter.position.y + (Math.random() - 0.5) * 0.12;
    p.z = emitter.position.z + (Math.random() - 0.5) * 0.18;
    const seep = 0.018 + Math.random() * 0.028;
    p.vx = emitter.direction.x * seep + (Math.random() - 0.5) * 0.012;
    p.vy = -0.008 - Math.random() * 0.012;
    p.vz = emitter.direction.z * seep + (Math.random() - 0.5) * 0.012;
    p.life = fresh ? 8 + Math.random() * 16 : 16 + Math.random() * 12;
    p.maxLife = p.life;
    p.size = 0.95 + Math.random() * 1.25;
    p.spin = (Math.random() - 0.5) * 0.035;
    p.phase = Math.random() * Math.PI * 2;
  }

  for (let i = 0; i < count; i += 1) {
    const p = {};
    spawn(p, true);
    particles.push(p);
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
    alphas[i] = 0;
    sizes[i] = p.size;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uPixelRatio: { value: 1 },
    },
    vertexShader: [
      "attribute float aAlpha;",
      "attribute float aSize;",
      "uniform float uPixelRatio;",
      "varying float vAlpha;",
      "void main() {",
      "  vAlpha = aAlpha;",
      "  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);",
      "  gl_PointSize = aSize * uPixelRatio * (220.0 / max(0.001, -mvPosition.z));",
      "  gl_Position = projectionMatrix * mvPosition;",
      "}",
    ].join("\n"),
    fragmentShader: [
      "varying float vAlpha;",
      "void main() {",
      "  vec2 uv = gl_PointCoord - vec2(0.5);",
      "  float d = length(uv);",
      "  float mask = smoothstep(0.5, 0.12, d);",
      "  float alpha = mask * vAlpha;",
      "  if (alpha < 0.01) discard;",
      "  gl_FragColor = vec4(0.22, 0.28, 0.17, alpha);",
      "}",
    ].join("\n"),
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 2;

  function update(dt, animate) {
    const pos = geometry.attributes.position.array;
    const alp = geometry.attributes.aAlpha.array;
    const siz = geometry.attributes.aSize.array;
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      if (animate) {
        p.life -= dt;
        if (p.life <= 0) spawn(p, false);
        p.phase += dt * 0.18;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vx += Math.sin(p.phase) * p.spin * dt * 0.04;
        p.vz += Math.cos(p.phase * 0.8) * p.spin * dt * 0.04;
        if (p.y < 0.1) {
          p.y = 0.1;
          p.vy = -0.001;
          p.vx *= 0.992;
          p.vz *= 0.992;
        }
      }
      const t = 1 - p.life / p.maxLife;
      const fade = t < 0.18 ? t / 0.18 : t > 0.78 ? (1 - t) / 0.22 : 1;
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
      alp[i] = 0.24 * Math.max(0, fade);
      siz[i] = p.size * (1 + t * 0.28);
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aAlpha.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
  }

  update(0, false);
  return { points, material, update };
}

function framingForViewport(width, height) {
  const portrait = height > width * 1.05;
  if (portrait) {
    return { fov: 58, radius: 5.25, camY: 2.05, lookY: 1.28 };
  }
  if (width < 900) {
    return { fov: 50, radius: 5.1, camY: 1.95, lookY: 1.22 };
  }
  return { fov: 46, radius: 4.95, camY: 1.82, lookY: 1.32 };
}

async function start() {
  if (!canvas || !hasWebGL()) {
    enableFallback();
    return;
  }

  const reduced = prefersReducedMotion();
  let profile = qualityProfile();
  const rand = mulberry32(0x4e52474c);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !profile.low,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: profile.low ? "low-power" : "high-performance",
    failIfMajorPerformanceCaveat: false,
  });
  renderer.setClearColor(0x070808, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = profile.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070808);
  scene.fog = new THREE.FogExp2(0x0a0c0b, 0.028);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  const mats = makeMaterials(rand, profile.texSize);
  const room = addRoom(scene, mats);
  addCeilingDamage(scene, mats, rand, room.wallH, profile.cables);
  const emitters = addSpeakers(scene, mats, profile.stacks);
  addTable(scene, mats);
  addCanisters(scene, mats);
  addDebris(scene, mats, rand, profile.debris);
  addLights(scene, profile.shadows);

  const fog = createFogSystem(emitters, profile.particles);
  fog.material.uniforms.uPixelRatio.value = profile.dpr;
  scene.add(fog.points);

  let running = false;
  let visible = true;
  let onscreen = true;
  let last = performance.now();
  let orbit = 0.35;
  let raf = 0;

  function resize() {
    profile = qualityProfile();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const frame = framingForViewport(width, height);
    camera.fov = frame.fov;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(profile.dpr);
    renderer.setSize(width, height, false);
    fog.material.uniforms.uPixelRatio.value = profile.dpr;
    canvas._labFrame = frame;
  }

  function placeCamera(frame) {
    camera.position.set(Math.sin(orbit) * frame.radius, frame.camY, Math.cos(orbit) * frame.radius);
    camera.lookAt(0, frame.lookY, 0);
  }

  function renderFrame(dt, animate) {
    const frame = canvas._labFrame || framingForViewport(window.innerWidth, window.innerHeight);
    if (animate) orbit += (Math.PI * 2 * dt) / ORBIT_SECONDS;
    placeCamera(frame);
    fog.update(dt, animate);
    renderer.render(scene, camera);
  }

  function loop(now) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    renderFrame(dt, true);
    raf = requestAnimationFrame(loop);
  }

  function setRunning(next) {
    const should = next && visible && onscreen && !reduced;
    if (should && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!should && running) {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  resize();
  renderFrame(0, false);
  document.documentElement.classList.add("lab-ready");

  if (reduced) {
    return;
  }

  setRunning(true);

  window.addEventListener("resize", function () {
    resize();
    if (!running) renderFrame(0, false);
  });

  document.addEventListener("visibilitychange", function () {
    visible = document.visibilityState !== "hidden";
    setRunning(true);
    if (!visible) renderFrame(0, false);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      onscreen = entries.some(function (entry) { return entry.isIntersecting; });
      setRunning(true);
    }, { threshold: 0.01 });
    observer.observe(canvas);
  }

  canvas.addEventListener("webglcontextlost", function (event) {
    event.preventDefault();
    setRunning(false);
    enableFallback();
  });
}

start().catch(function () {
  enableFallback();
});
